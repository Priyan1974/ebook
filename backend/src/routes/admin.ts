import { Router, Response } from 'express';
import { protect, requireAdmin, AuthRequest } from '../middleware/auth';
import { User } from '../models/User';
import { Book } from '../models/Book';
import { Subscription, Payment, UserEntitlement } from '../models/Subscription';
import { AuditLog } from '../models/AuditLog';
import { logAudit } from '../utils/auditLog';

const router = Router();
router.use(protect, requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (_req: AuthRequest, res: Response) => {
  const [totalBooks, totalStudents, activeSubscriptions, payments] = await Promise.all([
    Book.countDocuments({ status: 'active' }),
    User.countDocuments({ role: 'student' }),
    Subscription.countDocuments({ status: 'active', currentPeriodEnd: { $gte: new Date() } }),
    Payment.find({ status: 'success', createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }),
  ]);

  const mrr = payments.reduce((sum, p) => sum + p.amount, 0);

  res.json({ totalBooks, totalStudents, activeSubscriptions, mrr });
});

// GET /api/admin/students
router.get('/students', async (req: AuthRequest, res: Response) => {
  const { q, page = 1, limit = 20 } = req.query as any;
  const filter: any = { role: 'student' };
  if (q) filter.$text = { $search: q };

  const students = await User.find(filter)
    .select('-password')
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  const total = await User.countDocuments(filter);
  res.json({ students, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
});

// PATCH /api/admin/students/:id/status - suspend / reactivate
router.patch('/students/:id/status', async (req: AuthRequest, res: Response) => {
  const { isActive } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).select('-password');
  if (!user) return res.status(404).json({ message: 'Student not found' });

  await logAudit(
    req,
    isActive ? 'student.reactivate' : 'student.suspend',
    'student',
    String(user._id),
    user.name,
    { email: user.email, isActive }
  );

  res.json({ user });
});

// POST /api/admin/students/:id/grant-access - manually grant book access
router.post('/students/:id/grant-access', async (req: AuthRequest, res: Response) => {
  const { bookId } = req.body;
  await UserEntitlement.findOneAndUpdate(
    { user: req.params.id, book: bookId },
    { grantedBy: 'admin', isActive: true },
    { upsert: true }
  );

  const [student, book] = await Promise.all([
    User.findById(req.params.id).select('name email').lean(),
    Book.findById(bookId).select('title').lean(),
  ]);

  await logAudit(
    req,
    'student.grant_access',
    'student',
    req.params.id,
    student?.name,
    { studentEmail: student?.email, bookId, bookTitle: book?.title }
  );

  res.json({ ok: true });
});

// DELETE /api/admin/students/:id/revoke-access - revoke book access
router.delete('/students/:id/revoke-access', async (req: AuthRequest, res: Response) => {
  const { bookId } = req.body;
  await UserEntitlement.findOneAndUpdate(
    { user: req.params.id, book: bookId },
    { isActive: false }
  );

  const [student, book] = await Promise.all([
    User.findById(req.params.id).select('name email').lean(),
    Book.findById(bookId).select('title').lean(),
  ]);

  await logAudit(
    req,
    'student.revoke_access',
    'student',
    req.params.id,
    student?.name,
    { studentEmail: student?.email, bookId, bookTitle: book?.title }
  );

  res.json({ ok: true });
});

// GET /api/admin/books
router.get('/books', async (req: AuthRequest, res: Response) => {
  const { q } = req.query as any;
  const filter: any = {};
  if (q) filter.$or = [
    { title: { $regex: q, $options: 'i' } },
    { author: { $regex: q, $options: 'i' } },
  ];
  const books = await (await import('../models/Book')).Book.find(filter).sort({ createdAt: -1 });
  res.json({ books });
});

// GET /api/admin/subscriptions
router.get('/subscriptions', async (_req: AuthRequest, res: Response) => {
  const subs = await Subscription.find()
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ subscriptions: subs });
});

// GET /api/admin/audit-logs
router.get('/audit-logs', async (req: AuthRequest, res: Response) => {
  const { action, targetType, adminId, from, to, page = 1, limit = 50 } = req.query as any;

  const filter: any = {};
  if (action) filter.action = action;
  if (targetType) filter.targetType = targetType;
  if (adminId) filter.adminId = adminId;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }

  const pageNum = parseInt(page);
  const limitNum = Math.min(parseInt(limit), 200);

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    AuditLog.countDocuments(filter),
  ]);

  res.json({ logs, total, page: pageNum, totalPages: Math.ceil(total / limitNum) });
});

export default router;
