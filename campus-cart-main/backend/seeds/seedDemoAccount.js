import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Listing from '../models/Listing.js';
import Wishlist from '../models/Wishlist.js';

// Dedicated low-privilege reviewer account. These credentials are intentionally
// public demo credentials; never reuse them for a personal account.
const DEMO_EMAIL = process.env.DEMO_ACCOUNT_EMAIL || 'campuscart.demo@gmail.com';
const DEMO_PASSWORD = process.env.DEMO_ACCOUNT_PASSWORD || 'CampusCart@Demo2026';

const demoListings = [
  {
    seedKey: 'campus-cart-demo-calculator',
    title: 'Casio Scientific Calculator',
    description: 'Working scientific calculator for engineering mathematics and semester exams. Demo listing owned by the reviewer account.',
    category: 'Calculators',
    price: 450,
    originalPrice: 999,
    condition: 'Like New',
    location: 'Central Library Steps',
    image: '/images/products/seed-casio-fx991ex.jpg',
  },
  {
    seedKey: 'campus-cart-demo-dsa-book',
    title: 'Data Structures and Algorithms Book',
    description: 'A clean DSA textbook with examples and practice problems. Demo listing owned by the reviewer account.',
    category: 'Books and Study Materials',
    price: 250,
    originalPrice: 590,
    condition: 'Good',
    location: 'Computer Engineering Block',
    image: '/images/products/seed-dsa-textbook.jpg',
  },
  {
    seedKey: 'campus-cart-demo-backpack',
    title: 'Everyday College Backpack',
    description: 'Spacious backpack suitable for carrying a laptop, notebooks and daily college essentials. Demo listing owned by the reviewer account.',
    category: 'College Accessories',
    price: 380,
    originalPrice: 799,
    condition: 'Good',
    location: 'Student Activity Centre',
    image: '/images/products/seed-backpack.jpg',
  },
];

async function seedDemoAccount() {
  const connected = await connectDB();
  if (!connected) {
    throw new Error('MongoDB is not connected. Configure MONGODB_URI before seeding the demo account.');
  }

  let user = await User.findOne({ email: DEMO_EMAIL.toLowerCase() }).select('+password');
  if (!user) {
    user = new User({
      name: 'Campus Cart Demo Student',
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      studentId: 'DEMO-2026',
      department: 'Computer Engineering',
      year: '3rd Year',
      hostel: 'Main Campus',
      campusName: 'Campus Cart Demo Campus',
      bio: 'A sample student account for reviewing Campus Cart features.',
      role: 'student',
      verified: true,
    });
  } else {
    user.name = 'Campus Cart Demo Student';
    user.password = DEMO_PASSWORD;
    user.studentId = user.studentId || 'DEMO-2026';
    user.department = 'Computer Engineering';
    user.year = '3rd Year';
    user.hostel = 'Main Campus';
    user.campusName = 'Campus Cart Demo Campus';
    user.bio = 'A sample student account for reviewing Campus Cart features.';
    user.role = 'student';
    user.verified = true;
  }
  await user.save();

  const createdListings = [];
  for (const item of demoListings) {
    let listing = await Listing.findOne({ seedKey: item.seedKey });
    if (!listing) {
      listing = await Listing.create({
        seedKey: item.seedKey,
        title: item.title,
        description: item.description,
        category: item.category,
        price: item.price,
        originalPrice: item.originalPrice,
        condition: item.condition,
        location: item.location,
        images: [{ url: item.image, publicId: '' }],
        seller: user._id,
        isSeeded: false,
        listingType: 'user-created',
        collegeName: user.campusName,
        status: 'Available',
        negotiable: true,
      });
    } else {
      listing.seller = user._id;
      listing.title = item.title;
      listing.description = item.description;
      listing.category = item.category;
      listing.price = item.price;
      listing.originalPrice = item.originalPrice;
      listing.condition = item.condition;
      listing.location = item.location;
      listing.images = [{ url: item.image, publicId: '' }];
      listing.isSeeded = false;
      listing.listingType = 'user-created';
      listing.collegeName = user.campusName;
      listing.status = 'Available';
      await listing.save();
    }
    createdListings.push(listing);
  }

  for (const listing of createdListings.slice(0, 2)) {
    await Wishlist.updateOne(
      { user: user._id, listing: listing._id },
      { $setOnInsert: { user: user._id, listing: listing._id } },
      { upsert: true }
    );
  }

  console.log('[Demo Seed] Reviewer account and sample data are ready.');
  console.log(`[Demo Seed] Email: ${DEMO_EMAIL}`);
  console.log(`[Demo Seed] Password: ${DEMO_PASSWORD}`);
  console.log(`[Demo Seed] Owned listings: ${createdListings.length}; wishlist items: 2`);
  await mongoose.disconnect();
}

seedDemoAccount().catch(async (error) => {
  console.error(`[Demo Seed] Failed: ${error.message}`);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
