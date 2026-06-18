import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ebook';

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  password: String,
  role: { type: String, default: 'student' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const bookSchema = new mongoose.Schema({
  title: String,
  author: String,
  category: String,
  description: String,
  coverUrl: String,
  epubS3Key: String,
  totalPages: Number,
  bookType: { type: String, default: 'free-preview' },
  freePageCount: { type: Number, default: 20 },
  status: { type: String, default: 'active' },
  rating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  totalReads: { type: Number, default: 0 },
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Book = mongoose.models.Book || mongoose.model('Book', bookSchema);

const STUDENTS = [
  { name: 'Priya Sharma',   email: 'priya@example.com',   password: 'Student@123' },
  { name: 'Rahul Kumar',    email: 'rahul@example.com',    password: 'Student@123' },
  { name: 'Anil Mehta',     email: 'anil@example.com',     password: 'Student@123' },
  { name: 'Sneha Nair',     email: 'sneha@example.com',    password: 'Student@123' },
  { name: 'Vikram Singh',   email: 'vikram@example.com',   password: 'Student@123' },
  { name: 'Divya Patel',    email: 'divya@example.com',    password: 'Student@123' },
  { name: 'Arjun Reddy',    email: 'arjun@example.com',    password: 'Student@123' },
  { name: 'Meera Joshi',    email: 'meera@example.com',    password: 'Student@123' },
];

const BOOKS = [
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Self-Help',
    description: 'An easy and proven way to build good habits and break bad ones.',
    bookType: 'free-preview',
    freePageCount: 20,
    totalPages: 320,
    totalReads: 892,
    rating: 4.8,
    ratingCount: 1240,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg',
    epubS3Key: 'books/atomic-habits.epub',
    status: 'active',
  },
  {
    title: 'Deep Work',
    author: 'Cal Newport',
    category: 'Productivity',
    description: 'Rules for focused success in a distracted world.',
    bookType: 'fully-paid',
    freePageCount: 0,
    totalPages: 296,
    totalReads: 654,
    rating: 4.7,
    ratingCount: 980,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg',
    epubS3Key: 'books/deep-work.epub',
    status: 'active',
  },
  {
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    category: 'History',
    description: 'A brief history of humankind from the Stone Age to the present.',
    bookType: 'free-preview',
    freePageCount: 25,
    totalPages: 443,
    totalReads: 541,
    rating: 4.6,
    ratingCount: 2100,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg',
    epubS3Key: 'books/sapiens.epub',
    status: 'active',
  },
  {
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    category: 'Finance',
    description: 'Timeless lessons on wealth, greed, and happiness.',
    bookType: 'free-preview',
    freePageCount: 15,
    totalPages: 256,
    totalReads: 489,
    rating: 4.9,
    ratingCount: 1560,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg',
    epubS3Key: 'books/psychology-of-money.epub',
    status: 'active',
  },
  {
    title: 'Zero to One',
    author: 'Peter Thiel',
    category: 'Business',
    description: 'Notes on startups, or how to build the future.',
    bookType: 'fully-paid',
    freePageCount: 0,
    totalPages: 224,
    totalReads: 398,
    rating: 4.5,
    ratingCount: 870,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780804139021-L.jpg',
    epubS3Key: 'books/zero-to-one.epub',
    status: 'active',
  },
  {
    title: 'The Art of Thinking Clearly',
    author: 'Rolf Dobelli',
    category: 'Psychology',
    description: '99 ways to override your brain\'s natural thinking errors.',
    bookType: 'free-preview',
    freePageCount: 20,
    totalPages: 384,
    totalReads: 312,
    rating: 4.4,
    ratingCount: 640,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780062219695-L.jpg',
    epubS3Key: 'books/art-of-thinking-clearly.epub',
    status: 'active',
  },
  {
    title: 'The Lean Startup',
    author: 'Eric Ries',
    category: 'Business',
    description: 'How constant innovation creates radically successful businesses.',
    bookType: 'free-preview',
    freePageCount: 20,
    totalPages: 336,
    totalReads: 287,
    rating: 4.3,
    ratingCount: 710,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780307887894-L.jpg',
    epubS3Key: 'books/lean-startup.epub',
    status: 'active',
  },
  {
    title: 'Think and Grow Rich',
    author: 'Napoleon Hill',
    category: 'Self-Help',
    description: 'The landmark bestseller on the secrets of success.',
    bookType: 'free-preview',
    freePageCount: 30,
    totalPages: 238,
    totalReads: 256,
    rating: 4.2,
    ratingCount: 1900,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781585424337-L.jpg',
    epubS3Key: 'books/think-and-grow-rich.epub',
    status: 'active',
  },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  // Find or create an admin user to use as createdBy
  let admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    const hash = await bcrypt.hash('Admin@1234', 12);
    admin = await User.create({ name: 'Admin', email: 'admin@ebook.com', password: hash, role: 'admin' });
    console.log('👤 Created admin: admin@ebook.com / Admin@1234');
  }

  // Seed students
  let studentsAdded = 0;
  for (const s of STUDENTS) {
    const exists = await User.findOne({ email: s.email });
    if (!exists) {
      const hash = await bcrypt.hash(s.password, 12);
      await User.create({ name: s.name, email: s.email, password: hash, role: 'student' });
      studentsAdded++;
    }
  }
  console.log(`👥 Students: ${studentsAdded} added (${STUDENTS.length - studentsAdded} already existed)`);

  // Seed books
  let booksAdded = 0;
  for (const b of BOOKS) {
    const exists = await Book.findOne({ title: b.title });
    if (!exists) {
      await Book.create({ ...b, createdBy: admin._id });
      booksAdded++;
    }
  }
  console.log(`📚 Books: ${booksAdded} added (${BOOKS.length - booksAdded} already existed)`);

  console.log('\n✨ Seed complete!');
  console.log('   Admin login:   admin@ebook.com  /  Admin@1234');
  console.log('   Student login: priya@example.com  /  Student@123');
  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
