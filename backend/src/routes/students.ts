import { Router, Response } from 'express';
import { protect, AuthRequest } from '../middleware/auth';
import { Bookmark, Highlight } from '../models/Reading';

const router = Router();
router.use(protect);

// ─── Bookmarks ───────────────────────────────────────────────────────────────

// GET /api/students/bookmarks?bookId=
router.get('/bookmarks', async (req: AuthRequest, res: Response) => {
  const filter: any = { user: req.user!.id };
  if (req.query.bookId) filter.book = req.query.bookId;
  const bookmarks = await Bookmark.find(filter).sort({ createdAt: -1 });
  res.json({ bookmarks });
});

// POST /api/students/bookmarks
router.post('/bookmarks', async (req: AuthRequest, res: Response) => {
  const { bookId, page, chapterId, label, cfi } = req.body;
  const bookmark = await Bookmark.create({
    user: req.user!.id, book: bookId, page, chapterId, label, cfi,
  });
  res.status(201).json({ bookmark });
});

// DELETE /api/students/bookmarks/:id
router.delete('/bookmarks/:id', async (req: AuthRequest, res: Response) => {
  await Bookmark.findOneAndDelete({ _id: req.params.id, user: req.user!.id });
  res.json({ ok: true });
});

// ─── Highlights ──────────────────────────────────────────────────────────────

// GET /api/students/highlights?bookId=
router.get('/highlights', async (req: AuthRequest, res: Response) => {
  const filter: any = { user: req.user!.id };
  if (req.query.bookId) filter.book = req.query.bookId;
  const highlights = await Highlight.find(filter).sort({ page: 1 });
  res.json({ highlights });
});

// POST /api/students/highlights
router.post('/highlights', async (req: AuthRequest, res: Response) => {
  const { bookId, text, page, chapterId, cfi, color, note } = req.body;
  const highlight = await Highlight.create({
    user: req.user!.id, book: bookId, text, page, chapterId, cfi, color, note,
  });
  res.status(201).json({ highlight });
});

// DELETE /api/students/highlights/:id
router.delete('/highlights/:id', async (req: AuthRequest, res: Response) => {
  await Highlight.findOneAndDelete({ _id: req.params.id, user: req.user!.id });
  res.json({ ok: true });
});

export default router;
