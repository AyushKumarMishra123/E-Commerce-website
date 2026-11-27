import { Router } from 'express';
import mongoose from 'mongoose';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
}

async function serializeCart(cartDoc) {
  await cartDoc.populate('items.product');

  const validItems = [];
  let modified = false;

  for (const item of cartDoc.items) {
    if (!item.product) {
      modified = true;
      continue;
    }
    const maxQty = Math.min(99, Math.max(1, item.product.stock));
    const quantity = item.product.stock > 0 ? Math.min(item.quantity, maxQty) : item.quantity;
    if (quantity !== item.quantity) {
      item.quantity = quantity;
      modified = true;
    }
    validItems.push({
      product: item.product,
      quantity,
      lineTotal: Number((item.product.price * quantity).toFixed(2)),
    });
  }

  if (modified) {
    cartDoc.items = validItems.map((i) => ({ product: i.product._id, quantity: i.quantity }));
    await cartDoc.save();
  }

  const itemCount = validItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(validItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));

  return {
    items: validItems,
    itemCount,
    subtotal,
  };
}

router.get('/', async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    const payload = await serializeCart(cart);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

router.post('/items', async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body || {};

    if (!productId || !mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: 'Valid productId is required.' });
    }

    const qty = Number.parseInt(quantity, 10);
    if (!Number.isFinite(qty) || qty < 1 || qty > 99) {
      return res.status(400).json({ error: 'Quantity must be between 1 and 99.' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    if (product.stock < 1) {
      return res.status(400).json({ error: 'This product is currently out of stock.' });
    }

    const cart = await getOrCreateCart(req.user._id);
    const existingIndex = cart.items.findIndex((i) => i.product.toString() === product._id.toString());
    const maxAllowed = Math.min(99, product.stock);

    if (existingIndex >= 0) {
      cart.items[existingIndex].quantity = Math.min(maxAllowed, cart.items[existingIndex].quantity + qty);
    } else {
      cart.items.push({ product: product._id, quantity: Math.min(maxAllowed, qty) });
    }

    await cart.save();
    const payload = await serializeCart(cart);
    return res.status(200).json(payload);
  } catch (err) {
    return next(err);
  }
});

router.patch('/items/:productId', async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body || {};

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: 'Invalid product identifier.' });
    }

    const qty = Number.parseInt(quantity, 10);
    if (!Number.isFinite(qty)) {
      return res.status(400).json({ error: 'Quantity must be a valid integer.' });
    }

    const cart = await getOrCreateCart(req.user._id);

    if (qty <= 0) {
      cart.items = cart.items.filter((i) => i.product.toString() !== productId);
      await cart.save();
      const payload = await serializeCart(cart);
      return res.json(payload);
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const maxAllowed = Math.min(99, Math.max(1, product.stock));
    const clampedQty = Math.min(maxAllowed, qty);

    const existingIndex = cart.items.findIndex((i) => i.product.toString() === productId);
    if (existingIndex >= 0) {
      cart.items[existingIndex].quantity = clampedQty;
    } else if (product.stock > 0) {
      cart.items.push({ product: product._id, quantity: clampedQty });
    }

    await cart.save();
    const payload = await serializeCart(cart);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

router.delete('/items/:productId', async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: 'Invalid product identifier.' });
    }

    const cart = await getOrCreateCart(req.user._id);
    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    await cart.save();

    const payload = await serializeCart(cart);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

router.delete('/', async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = [];
    await cart.save();
    const payload = await serializeCart(cart);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

router.post('/merge', async (req, res, next) => {
  try {
    const incoming = Array.isArray(req.body?.items) ? req.body.items : [];
    const cart = await getOrCreateCart(req.user._id);

    for (const entry of incoming) {
      if (!entry?.productId || !mongoose.isValidObjectId(entry.productId)) continue;
      const qty = Number.parseInt(entry.quantity, 10);
      if (!Number.isFinite(qty) || qty < 1) continue;

      const product = await Product.findById(entry.productId);
      if (!product || product.stock < 1) continue;

      const maxAllowed = Math.min(99, product.stock);
      const existingIndex = cart.items.findIndex((i) => i.product.toString() === product._id.toString());
      if (existingIndex >= 0) {
        cart.items[existingIndex].quantity = Math.min(maxAllowed, cart.items[existingIndex].quantity + qty);
      } else {
        cart.items.push({ product: product._id, quantity: Math.min(maxAllowed, qty) });
      }
    }

    await cart.save();
    const payload = await serializeCart(cart);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

export default router;
