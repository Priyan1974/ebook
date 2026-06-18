import { Router, Response } from 'express';
import AWS from 'aws-sdk';
import { protect, AuthRequest } from '../middleware/auth';
import { Book } from '../models/Book';
import { UserEntitlement, Subscription } from '../models/Subscription';
import { ReadingProgress } from '../models/Reading';

const router = Router();

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
  signatureVersion: 'v4',
});

/**
 * Check if a student has full (paid) access to a book.
 * Returns true if:
 * - The student has an active subscription
 * - The student has an individual entitlement for this book
 * - An admin has manually granted access
 */
async function hasFullAccess(userId: string, bookId: string): Promise<boolean> {
  // Check active subscription
  const sub = await Subscription.findOne({
    user: userId,
    status: 'active',
    plan: { $in: ['monthly', 'yearly'] },
    currentPeriodEnd: { $gte: new Date() },
  });
  if (sub) return true;

  // Check book-level entitlement
  const ent = await UserEntitlement.findOne({
    user: userId,
    book: bookId,
    isActive: true,
    $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gte: new Date() } }],
  });
  return !!ent;
}

// GET /api/reader/:bookId/access
// Called when a student opens a book. Returns access status + signed URL if granted.
router.get('/:bookId/access', protect, async (req: AuthRequest, res: Response) => {
  const book = await Book.findById(req.params.bookId);
  if (!book || book.status !== 'active') {
    return res.status(404).json({ message: 'Book not found' });
  }

  const userId = req.user!.id;
  const fullyPaid = await hasFullAccess(userId, book._id.toString());

  if (fullyPaid) {
    // Full access — issue signed URL
    const signedUrl = s3.getSignedUrl('getObject', {
      Bucket: process.env.AWS_S3_BUCKET!,
      Key: book.epubS3Key,
      Expires: parseInt(process.env.S3_SIGNED_URL_EXPIRY || '1800'),
    });

    // Update read count
    await Book.findByIdAndUpdate(book._id, { $inc: { totalReads: 1 } });

    return res.json({ access: 'full', signedUrl });
  }

  // Not fully paid — check book type
  if (book.bookType === 'fully-paid') {
    return res.json({ access: 'denied', reason: 'fully-paid' });
  }

  // Free-preview book — track page consumption
  let progress = await ReadingProgress.findOne({ user: userId, book: book._id });
  if (!progress) {
    progress = await ReadingProgress.create({
      user: userId, book: book._id,
      freePageCount: book.freePageCount, pagesConsumed: 0, currentPage: 1,
    });
  }

  const remaining = book.freePageCount - (progress.pagesConsumed || 0);

  if (remaining <= 0) {
    return res.json({ access: 'denied', reason: 'preview-exhausted', pagesConsumed: progress.pagesConsumed });
  }

  // Allow free preview — issue signed URL valid for preview session
  const signedUrl = s3.getSignedUrl('getObject', {
    Bucket: process.env.AWS_S3_BUCKET!,
    Key: book.epubS3Key,
    Expires: 600, // 10 min for preview sessions
  });

  return res.json({
    access: 'preview',
    signedUrl,
    freePageCount: book.freePageCount,
    pagesConsumed: progress.pagesConsumed,
    remaining,
  });
});

// POST /api/reader/:bookId/progress - save reading progress
router.post('/:bookId/progress', protect, async (req: AuthRequest, res: Response) => {
  const { currentPage, totalPages, currentChapter, pagesConsumedDelta } = req.body;
  const userId = req.user!.id;
  const bookId = req.params.bookId;

  const book = await Book.findById(bookId);
  if (!book) return res.status(404).json({ message: 'Book not found' });

  const percentage = totalPages ? Math.round((currentPage / totalPages) * 100) : 0;

  const update: any = {
    currentPage, totalPages, percentage, currentChapter,
    lastReadAt: new Date(),
  };

  // Only increment pagesConsumed for free-preview books that are not fully unlocked
  const fullyPaid = await hasFullAccess(userId, bookId);
  if (!fullyPaid && book.bookType === 'free-preview' && pagesConsumedDelta > 0) {
    update.$inc = { pagesConsumed: pagesConsumedDelta };
  }

  await ReadingProgress.findOneAndUpdate(
    { user: userId, book: bookId },
    update,
    { upsert: true, new: true }
  );

  res.json({ ok: true, percentage });
});

// GET /api/reader/:bookId/progress
router.get('/:bookId/progress', protect, async (req: AuthRequest, res: Response) => {
  const progress = await ReadingProgress.findOne({ user: req.user!.id, book: req.params.bookId });
  res.json({ progress });
});

export default router;
