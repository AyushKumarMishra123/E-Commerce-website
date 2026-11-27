import { Router } from 'express';
import mongoose from 'mongoose';
import { Product } from '../models/Product.js';

const router = Router();

const SORT_MAP = {
  featured: { featured: -1, rating: -1, reviewCount: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  rating: { rating: -1, reviewCount: -1 },
  newest: { createdAt: -1 },
};

router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
      { $sort: { name: 1 } },
    ]);
    return res.json({ categories });
  } catch (err) {
    return next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      sort = 'featured',
      minPrice,
      maxPrice,
      inStock,
      featured,
      page = '1',
      limit = '24',
    } = req.query;

    const filter = {};

    if (category && category.toLowerCase() !== 'all') {
      filter.category = category;
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (inStock === 'true') {
      filter.stock = { $gt: 0 };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
        filter.price.$lte = Number(maxPrice);
      }
      if (Object.keys(filter.price).length === 0) {
        delete filter.price;
      }
    }

    if (search && typeof search === 'string' && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { title: regex },
        { brand: regex },
        { category: regex },
        { shortDescription: regex },
      ];
    }

    const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
    const limitNum = Math.min(48, Math.max(1, Number.parseInt(limit, 10) || 24));
    const skip = (pageNum - 1) * limitNum;
    const sortSpec = SORT_MAP[sort] || SORT_MAP.featured;

    const [products, total, categoryRows] = await Promise.all([
      Product.find(filter).sort(sortSpec).skip(skip).limit(limitNum).lean(),
      Product.countDocuments(filter),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
        { $sort: { name: 1 } },
      ]),
    ]);

    return res.json({
      products,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
      categories: categoryRows,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/:slugOrId', async (req, res, next) => {
  try {
    const { slugOrId } = req.params;
    const query = mongoose.isValidObjectId(slugOrId)
      ? { $or: [{ _id: slugOrId }, { slug: slugOrId.toLowerCase() }] }
      : { slug: slugOrId.toLowerCase() };

    const product = await Product.findOne(query).lean();
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    })
      .sort({ featured: -1, rating: -1 })
      .limit(4)
      .lean();

    return res.json({ product, related });
  } catch (err) {
    return next(err);
  }
});

export default router;
