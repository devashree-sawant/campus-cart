import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Listing from '../models/Listing.js';
import { SEED_PRODUCTS } from './seedData.js';

async function seedProducts() {
  const connected = await connectDB();
  if (!connected) {
    console.error(
      '[Seed] Cannot seed products because MongoDB is not connected. Check MONGODB_URI in backend/.env.'
    );
    process.exit(1);
  }

  let inserted = 0;
  let updated = 0;
  let skipped = 0;

  for (const item of SEED_PRODUCTS) {
    const existing = await Listing.findOne({ seedKey: item.seedKey }).select(
      '_id isSeeded images'
    );

    if (!existing) {
      await Listing.create({
        ...item,
        seller: null,
        isSeeded: true,
        listingType: 'seeded',
        negotiable: true,
        status: 'Available',
        demoSeller: {
          name: 'Campus Cart Demo Catalog',
          label: 'Demo Listing · Sample Seller',
        },
      });
      inserted += 1;
      continue;
    }

    if (
      existing.isSeeded &&
      existing.images?.[0]?.url !== item.images?.[0]?.url
    ) {
      existing.images = item.images;
      await existing.save();
      updated += 1;
      continue;
    }

    skipped += 1;
  }

  console.log(
    `[Seed] Complete -> Inserted: ${inserted} | Updated: ${updated} | Skipped (already up to date): ${skipped} | Total predefined dataset: ${SEED_PRODUCTS.length}`
  );

  await mongoose.disconnect();
}

seedProducts().catch(async (err) => {
  console.error('[Seed] Failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
