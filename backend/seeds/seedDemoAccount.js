import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Conversation from '../models/Conversation.js';
import Listing from '../models/Listing.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import WantedPost from '../models/WantedPost.js';
import Wishlist from '../models/Wishlist.js';

const DEMO_EMAIL = process.env.DEMO_USER_EMAIL || 'campuscart.demo@gmail.com';
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'CampusCart@Demo2026';
const PEER_EMAIL = 'campuscart.peer@gmail.com';
const PEER_PASSWORD = process.env.PEER_USER_PASSWORD || 'CampusCart@Peer2026';

const DEMO_USER_PROFILE = {
  name: 'Devashree Sawant',
  email: DEMO_EMAIL,
  password: DEMO_PASSWORD,
  role: 'student', // Explicitly non-admin student account
  studentId: 'CC2026DEMO',
  department: 'Computer Science & Engg.',
  year: '3rd Year',
  hostel: 'Aryabhatta Hostel · Block B',
  campusName: 'Campus Cart University',
  bio: '3rd-year CS student sharing semester books, electronics, and hostel essentials. Open for campus meetups near Central Library.',
  verified: true,
};

const PEER_USER_PROFILE = {
  name: 'Diya Nair',
  email: PEER_EMAIL,
  password: PEER_PASSWORD,
  role: 'student',
  studentId: 'CC2026PEER',
  department: 'Electronics & Comm.',
  year: '2nd Year',
  hostel: 'Sarojini Hostel · Block A',
  campusName: 'Campus Cart University',
  bio: '2nd-year ECE student looking for reference books and selling extra lab & hostel items on campus.',
  verified: true,
};

const PEER_LISTINGS = [
  {
    seedKey: 'peer-student-listing-1',
    title: 'Arduino Uno & Breadboard Starter Kit',
    description:
      'Complete ECE mini-project starter kit with Arduino Uno clone, USB cable, 830-point breadboard, and jumper wires.',
    category: 'Electronics',
    price: 480,
    originalPrice: 950,
    condition: 'Like New',
    location: 'ECE Block · Ground Floor',
    status: 'Available',
    negotiable: true,
    images: [{ url: '/images/products/seed-usb-c-hub.jpg', publicId: '' }],
  },
  {
    seedKey: 'peer-student-listing-2',
    title: 'A4 Spiral Engineering Notebooks (Pack of 3)',
    description:
      'Unused ruled A4 spiral notebooks left over from previous semester. Great quality paper.',
    category: 'Stationery',
    price: 160,
    originalPrice: 300,
    condition: 'Like New',
    location: 'Sarojini Hostel · Block A',
    status: 'Available',
    negotiable: false,
    images: [{ url: '/images/products/seed-spiral-notebooks-pack.jpg', publicId: '' }],
  },
];

async function upsertStudentAccount(profile, plainPassword) {
  let user = await User.findOne({ email: profile.email.toLowerCase() }).select(
    '+password'
  );

  if (!user) {
    user = await User.create(profile);
    console.log(`[Demo Seed] Created student account: ${user.email}`);
    return user;
  }

  user.name = profile.name;
  user.role = 'student';
  user.studentId = profile.studentId;
  user.department = profile.department;
  user.year = profile.year;
  user.hostel = profile.hostel;
  user.campusName = profile.campusName;
  user.bio = profile.bio;
  user.verified = true;
  user.isSuspended = false;
  user.password = plainPassword;
  await user.save();
  console.log(`[Demo Seed] Updated student account: ${user.email}`);
  return user;
}

const DEMO_LISTINGS = [
  {
    seedKey: 'demo-account-listing-1',
    title: 'Python & Data Structures Study Bundle',
    description:
      'Clean textbook + handwritten semester revision notes for Data Structures and Python. Great condition with zero torn pages.',
    category: 'Books and Study Materials',
    price: 290,
    originalPrice: 650,
    condition: 'Like New',
    location: 'Central Library Steps',
    status: 'Available',
    negotiable: true,
    images: [{ url: '/images/products/seed-dsa-textbook.jpg', publicId: '' }],
  },
  {
    seedKey: 'demo-account-listing-2',
    title: 'Logitech Wireless Optical Mouse (Demo Seller)',
    description:
      'Smooth wireless mouse with USB nano receiver and fresh battery included. Used lightly for one semester.',
    category: 'Electronics',
    price: 420,
    originalPrice: 895,
    condition: 'Like New',
    location: 'Aryabhatta Hostel · Block B',
    status: 'Available',
    negotiable: true,
    images: [{ url: '/images/products/seed-wireless-mouse.jpg', publicId: '' }],
  },
  {
    seedKey: 'demo-account-listing-3',
    title: 'Casio fx-991ES Plus Scientific Calculator',
    description:
      'Exam-approved scientific calculator with protective hard slide cover. All buttons and solar panel working smoothly.',
    category: 'Calculators',
    price: 550,
    originalPrice: 1195,
    condition: 'Like New',
    location: 'Lecture Hall Complex',
    status: 'Available',
    negotiable: false,
    images: [{ url: '/images/products/seed-ti-ba-calculator.jpg', publicId: '' }],
  },
  {
    seedKey: 'demo-account-listing-4',
    title: 'Warm Desk Study Lamp (Sold Example)',
    description:
      'Compact reading lamp used during end-semester exams. Marked as Sold to demonstrate seller dashboard controls.',
    category: 'Hostel Essentials',
    price: 210,
    originalPrice: 499,
    condition: 'Good',
    location: 'Aryabhatta Hostel · Block B',
    status: 'Sold',
    negotiable: false,
    images: [{ url: '/images/products/seed-study-lamp.jpg', publicId: '' }],
  },
];

async function seedDemoAccount() {
  const connected = await connectDB();
  if (!connected) {
    console.error('[Demo Seed] MongoDB is not connected. Check MONGODB_URI.');
    process.exit(1);
  }

  const demoUser = await upsertStudentAccount(DEMO_USER_PROFILE, DEMO_PASSWORD);
  const peerUser = await upsertStudentAccount(PEER_USER_PROFILE, PEER_PASSWORD);

  let listingsCreated = 0;
  let listingsExisting = 0;

  for (const item of DEMO_LISTINGS) {
    const existing = await Listing.findOne({ seedKey: item.seedKey }).select(
      '_id'
    );
    if (existing) {
      listingsExisting += 1;
      continue;
    }

    await Listing.create({
      ...item,
      seller: demoUser._id,
      isSeeded: false,
      listingType: 'user-created',
      collegeName: demoUser.campusName,
    });
    listingsCreated += 1;
  }

  let peerListingsCreated = 0;
  let firstPeerListing = null;
  for (const item of PEER_LISTINGS) {
    let doc = await Listing.findOne({ seedKey: item.seedKey });
    if (!doc) {
      doc = await Listing.create({
        ...item,
        seller: peerUser._id,
        isSeeded: false,
        listingType: 'user-created',
        collegeName: peerUser.campusName,
      });
      peerListingsCreated += 1;
    } else if (doc.images?.[0]?.url !== item.images[0].url) {
      doc.images = item.images;
      await doc.save();
    }
    if (!firstPeerListing) firstPeerListing = doc;
  }

  // Add sample wishlist items pointing to predefined seeded products
  const wishlistSeedKeys = [
    'seed-eng-math-textbook',
    'seed-backpack',
    'seed-badminton-racket',
  ];
  const seededTargets = await Listing.find({
    seedKey: { $in: wishlistSeedKeys },
  }).select('_id');

  let wishlistAdded = 0;
  for (const target of seededTargets) {
    const res = await Wishlist.updateOne(
      { user: demoUser._id, listing: target._id },
      { $setOnInsert: { user: demoUser._id, listing: target._id } },
      { upsert: true }
    );
    if (res.upsertedCount > 0) wishlistAdded += 1;
  }

  // Ensure demo user has 1 Wanted Board post
  const existingWanted = await WantedPost.findOne({
    buyer: demoUser._id,
    title: 'Looking for Discrete Mathematics (Rosen) Textbook',
  });
  let wantedCreated = 0;
  if (!existingWanted) {
    await WantedPost.create({
      buyer: demoUser._id,
      title: 'Looking for Discrete Mathematics (Rosen) Textbook',
      category: 'Books and Study Materials',
      maxBudget: 300,
      urgency: 'Needed this week',
      description:
        'Prefer 7th or 8th edition with clean pages. Can pick up near Central Library.',
      status: 'Open',
    });
    wantedCreated = 1;
  }

  // Ensure peer user has 1 open Wanted Board post so demo user can click "I Have This"
  const peerWantedTitle = 'Looking for Engineering Drawing Mini Drafter';
  const existingPeerWanted = await WantedPost.findOne({
    buyer: peerUser._id,
    title: peerWantedTitle,
  });
  if (!existingPeerWanted) {
    await WantedPost.create({
      buyer: peerUser._id,
      title: peerWantedTitle,
      category: 'Stationery',
      maxBudget: 250,
      urgency: 'Needed this week',
      description:
        'Need a working mini drafter with scale intact for lab submissions this week.',
      status: 'Open',
    });
    wantedCreated += 1;
  }

  // Ensure demo user has 1 active campus conversation with peer student
  const firstDemoListing = await Listing.findOne({
    seedKey: DEMO_LISTINGS[0].seedKey,
  }).select('_id');
  let conversationCreated = 0;
  let conversation = await Conversation.findOne({
    participants: { $all: [demoUser._id, peerUser._id] },
  });

  if (!conversation) {
    const initialMsg =
      'Hi Aarav! Is the Python & Data Structures bundle still available near Central Library?';
    const replyMsg =
      'Hi Diya! Yes, it is available. I can meet outside Central Library around 5 PM today.';
    conversation = await Conversation.create({
      participants: [peerUser._id, demoUser._id],
      listing: firstDemoListing ? firstDemoListing._id : firstPeerListing?._id || null,
      lastMessage: replyMsg,
      lastMessageAt: new Date(),
    });
    await Message.insertMany([
      {
        conversation: conversation._id,
        sender: peerUser._id,
        text: initialMsg,
        readBy: [peerUser._id, demoUser._id],
      },
      {
        conversation: conversation._id,
        sender: demoUser._id,
        text: replyMsg,
        readBy: [demoUser._id, peerUser._id],
      },
    ]);
    conversationCreated = 1;
  }

  // Ensure demo user has welcome notifications if none exist
  const notifCount = await Notification.countDocuments({ user: demoUser._id });
  let notificationsCreated = 0;
  if (notifCount === 0) {
    await Notification.insertMany([
      {
        user: demoUser._id,
        type: 'system',
        title: 'Welcome to Campus Cart Demo Account',
        body: 'You can browse listings, manage your items on Dashboard, update your Campus Passport, and test Wishlist & Wanted Board.',
        link: '/dashboard',
        read: false,
      },
      {
        user: demoUser._id,
        type: 'wanted',
        title: 'Wanted Board Tip',
        body: 'Seniors often check the Wanted Board for textbooks and calculators.',
        link: '/wanted',
        read: true,
      },
    ]);
    notificationsCreated = 2;
  }

  console.log(
    `[Demo Seed] Complete -> Email: ${demoUser.email} | Role: ${demoUser.role} | Demo Listings created: ${listingsCreated} (existing: ${listingsExisting}) | Peer Listings created: ${peerListingsCreated} | Wishlist added: ${wishlistAdded} | Wanted created: ${wantedCreated} | Conversations created: ${conversationCreated} | Notifications created: ${notificationsCreated}`
  );

  await mongoose.disconnect();
}

seedDemoAccount().catch(async (err) => {
  console.error('[Demo Seed] Failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
