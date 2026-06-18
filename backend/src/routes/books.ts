import { Router, Response } from 'express';
import multer from 'multer';
import { protect, requireAdmin, AuthRequest } from '../middleware/auth';
import { Book } from '../models/Book';
import { UserEntitlement } from '../models/Subscription';
import { Subscription } from '../models/Subscription';
import AWS from 'aws-sdk';
import { logAudit } from '../utils/auditLog';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 100 * 1024 * 1024 } });

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

// GET /api/books - list all active books
router.get('/', protect, async (req: AuthRequest, res: Response) => {
  const { q, category, type } = req.query as Record<string, string>;

  const filter: any = { status: 'active' };
  if (q) filter.$text = { $search: q };
  if (category) filter.category = category;
  if (type) filter.bookType = type;

  const books = await Book.find(filter).select('-epubS3Key').sort({ createdAt: -1 });
  res.json({ books });
});

// GET /api/books/:id - single book detail
router.get('/:id', protect, async (req: AuthRequest, res: Response) => {
  const book = await Book.findById(req.params.id).select('-epubS3Key');
  if (!book) return res.status(404).json({ message: 'Book not found' });
  res.json({ book });
});

// POST /api/books - upload new book (admin only)
router.post(
  '/',
  protect,
  requireAdmin,
  upload.fields([{ name: 'epub', maxCount: 1 }, { name: 'cover', maxCount: 1 }]),
  async (req: AuthRequest, res: Response) => {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const { title, author, category, description, bookType, freePageCount } = req.body;

    if (!files?.epub?.[0]) {
      return res.status(400).json({ message: 'EPUB file is required' });
    }

    // Upload EPUB to S3 private bucket
    const epubKey = `books/${Date.now()}-${files.epub[0].originalname.replace(/\s+/g, '-')}`;
    await s3.putObject({
      Bucket: process.env.AWS_S3_BUCKET!,
      Key: epubKey,
      Body: files.epub[0].buffer,
      ContentType: 'application/epub+zip',
    }).promise();

    let coverUrl: string | undefined;
    if (files?.cover?.[0]) {
      const coverKey = `covers/${Date.now()}-${files.cover[0].originalname}`;
      await s3.putObject({
        Bucket: process.env.AWS_S3_BUCKET!,
        Key: coverKey,
        Body: files.cover[0].buffer,
        ContentType: files.cover[0].mimetype,
        ACL: 'public-read', // covers are public; EPUBs are private
      }).promise();
      coverUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${coverKey}`;
    }

    const book = await Book.create({
      title, author, category, description,
      bookType: bookType || 'free-preview',
      freePageCount: bookType === 'fully-paid' ? 0 : (parseInt(freePageCount) || 20),
      epubS3Key: epubKey,
      coverUrl,
      status: 'processing', // BullMQ will update after processing
      createdBy: req.user!.id,
    });

    // TODO: queue BullMQ job for EPUB processing (page count, watermark prep)

    await logAudit(req, 'book.upload', 'book', String(book._id), book.title, {
      title: book.title,
      author: book.author,
      category: book.category,
      bookType: book.bookType,
    });

    res.status(201).json({ book });
  }
);

// PATCH /api/books/:id - update book (admin)
router.patch('/:id', protect, requireAdmin, async (req: AuthRequest, res: Response) => {
  const allowed = ['title', 'author', 'category', 'description', 'bookType', 'freePageCount', 'status'];
  const updates: any = {};
  allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

  // When switching to fully-paid, reset freePageCount to 0
  if (updates.bookType === 'fully-paid') updates.freePageCount = 0;

  const book = await Book.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!book) return res.status(404).json({ message: 'Book not found' });

  await logAudit(req, 'book.update', 'book', String(book._id), book.title, { updates });

  res.json({ book });
});

export default router;
