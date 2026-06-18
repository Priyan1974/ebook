import mongoose, { Document, Schema } from 'mongoose';

export interface IBook extends Document {
  title: string;
  author: string;
  category: string;
  description: string;
  coverUrl?: string;
  epubS3Key: string;
  totalPages: number;
  bookType: 'free-preview' | 'fully-paid';
  freePageCount: number; // ignored when bookType = 'fully-paid'
  status: 'active' | 'archived' | 'processing';
  rating: number;
  ratingCount: number;
  totalReads: number;
  createdBy: mongoose.Types.ObjectId;
}

const bookSchema = new Schema<IBook>(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    description: { type: String, default: '' },
    coverUrl: String,
    epubS3Key: { type: String, required: true },
    totalPages: { type: Number, default: 0 },
    bookType: { type: String, enum: ['free-preview', 'fully-paid'], default: 'free-preview' },
    freePageCount: { type: Number, default: 20 },
    status: { type: String, enum: ['active', 'archived', 'processing'], default: 'processing' },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    totalReads: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

bookSchema.index({ title: 'text', author: 'text', category: 1 });

export const Book = mongoose.model<IBook>('Book', bookSchema);
