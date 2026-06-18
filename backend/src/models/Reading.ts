import mongoose, { Document, Schema } from 'mongoose';

// ─── Reading Progress ────────────────────────────────────────────────────────
export interface IReadingProgress extends Document {
  user: mongoose.Types.ObjectId;
  book: mongoose.Types.ObjectId;
  currentPage: number;
  totalPages: number;
  percentage: number;
  currentChapter?: string;
  freePageCount: number; // snapshot of book's freePageCount at time of reading
  pagesConsumed: number; // how many free pages the student has consumed
  lastReadAt: Date;
}

const readingProgressSchema = new Schema<IReadingProgress>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    book: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
    currentPage: { type: Number, default: 1 },
    totalPages: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    currentChapter: String,
    freePageCount: { type: Number, default: 0 },
    pagesConsumed: { type: Number, default: 0 },
    lastReadAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

readingProgressSchema.index({ user: 1, book: 1 }, { unique: true });
export const ReadingProgress = mongoose.model<IReadingProgress>('ReadingProgress', readingProgressSchema);

// ─── Bookmark ────────────────────────────────────────────────────────────────
export interface IBookmark extends Document {
  user: mongoose.Types.ObjectId;
  book: mongoose.Types.ObjectId;
  page: number;
  chapterId?: string;
  label?: string;
  cfi?: string; // ePub CFI for exact location
}

const bookmarkSchema = new Schema<IBookmark>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    book: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
    page: { type: Number, required: true },
    chapterId: String,
    label: String,
    cfi: String,
  },
  { timestamps: true }
);

bookmarkSchema.index({ user: 1, book: 1 });
export const Bookmark = mongoose.model<IBookmark>('Bookmark', bookmarkSchema);

// ─── Highlight ───────────────────────────────────────────────────────────────
export interface IHighlight extends Document {
  user: mongoose.Types.ObjectId;
  book: mongoose.Types.ObjectId;
  text: string;
  page: number;
  chapterId?: string;
  cfi?: string;
  color: string;
  note?: string;
}

const highlightSchema = new Schema<IHighlight>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    book: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
    text: { type: String, required: true },
    page: { type: Number, required: true },
    chapterId: String,
    cfi: String,
    color: { type: String, default: '#FFF59D' },
    note: String,
  },
  { timestamps: true }
);

highlightSchema.index({ user: 1, book: 1 });
export const Highlight = mongoose.model<IHighlight>('Highlight', highlightSchema);
