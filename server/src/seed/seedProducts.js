import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { Product } from '../models/Product.js';
import { SAMPLE_PRODUCTS } from './productsData.js';

export async function ensureSeededProducts({ force = false } = {}) {
  const existingCount = await Product.countDocuments();
  if (existingCount > 0 && !force) {
    return { seeded: false, count: existingCount };
  }

  for (const product of SAMPLE_PRODUCTS) {
    await Product.findOneAndUpdate(
      { slug: product.slug },
      { $set: product },
      { upsert: true, new: true, runValidators: true }
    );
  }

  const finalCount = await Product.countDocuments();
  return { seeded: true, count: finalCount };
}

// Allow running directly via `npm run seed`
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seedProducts.js');
if (isDirectRun) {
  connectDatabase()
    .then(async () => {
      const result = await ensureSeededProducts({ force: true });
      console.log(`Catalog seeded successfully (${result.count} products in MongoDB).`);
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Failed to seed catalog:', err);
      process.exit(1);
    });
}
