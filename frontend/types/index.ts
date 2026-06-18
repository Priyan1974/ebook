// ─── Core Types ──────────────────────────────────────────────────────────────

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  avatar?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Book {
  _id: string;
  title: string;
  author: string;
  category: string;
  description: string;
  coverUrl?: string;
  totalPages: number;
  bookType: 'free-preview' | 'fully-paid';
  freePageCount: number;
  status: 'active' | 'archived' | 'processing';
  rating: number;
  ratingCount: number;
  totalReads: number;
  createdAt: string;
}

export interface ReadingProgress {
  _id: string;
  user: string;
  book: string;
  currentPage: number;
  totalPages: number;
  percentage: number;
  currentChapter?: string;
  freePageCount: number;
  pagesConsumed: number;
  lastReadAt: string;
}

export interface Bookmark {
  _id: string;
  user: string;
  book: string;
  page: number;
  chapterId?: string;
  label?: string;
  cfi?: string;
  createdAt: string;
}

export interface Highlight {
  _id: string;
  user: string;
  book: string;
  text: string;
  page: number;
  chapterId?: string;
  cfi?: string;
  color: string;
  note?: string;
  createdAt: string;
}

export interface Subscription {
  _id: string;
  user: string;
  plan: 'free' | 'monthly' | 'yearly';
  status: 'active' | 'cancelled' | 'expired';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  gateway: 'razorpay' | 'stripe' | 'none';
}

export interface Payment {
  _id: string;
  user: string;
  book?: string;
  subscription?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'success' | 'failed' | 'refunded';
  gateway: 'razorpay' | 'stripe';
  type: 'one-time' | 'subscription';
  createdAt: string;
}

// ─── API Response Wrappers ────────────────────────────────────────────────────

export interface ApiError {
  message: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface BooksResponse {
  books: Book[];
}

export interface ReaderAccessResponse {
  access: 'full' | 'preview' | 'denied';
  signedUrl?: string;
  reason?: 'fully-paid' | 'preview-exhausted';
  freePageCount?: number;
  pagesConsumed?: number;
  remaining?: number;
}

// ─── Reader Config ────────────────────────────────────────────────────────────

export type ReaderTheme = 'day' | 'night' | 'sepia';
export type ReaderFontFamily = 'serif' | 'sans' | 'mono';

export interface ReaderSettings {
  theme: ReaderTheme;
  fontSize: number;
  fontFamily: ReaderFontFamily;
  lineHeight: number;
  marginWidth: number;
}
