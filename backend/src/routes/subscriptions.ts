import { Router, Request, Response } from 'express';
import Razorpay from 'razorpay';
import { protect, AuthRequest } from '../middleware/auth';
import { Subscription, Payment, UserEntitlement } from '../models/Subscription';
import { Book } from '../models/Book';

const router = Router();

const razorpay = process.env.RAZORPAY_KEY_ID
  ? new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET || '' })
  : null;

const PLAN_PRICES: Record<string, { amount: number; interval: number }> = {
  monthly: { amount: 29900, interval: 30 },  // ₹299 in paise, 30 days
  yearly: { amount: 199900, interval: 365 },  // ₹1999 in paise, 365 days
};

// GET /api/subscriptions/me
router.get('/me', protect, async (req: AuthRequest, res: Response) => {
  const sub = await Subscription.findOne({
    user: req.user!.id,
    status: 'active',
    currentPeriodEnd: { $gte: new Date() },
  }).sort({ createdAt: -1 });
  res.json({ subscription: sub });
});

// POST /api/subscriptions/create-order - initiate Razorpay order
router.post('/create-order', protect, async (req: AuthRequest, res: Response) => {
  const { plan } = req.body;
  if (!PLAN_PRICES[plan]) {
    return res.status(400).json({ message: 'Invalid plan' });
  }

  if (!razorpay) return res.status(503).json({ message: 'Payment gateway not configured' });
  const order = await razorpay.orders.create({
    amount: PLAN_PRICES[plan].amount,
    currency: 'INR',
    receipt: `sub_${req.user!.id}_${Date.now()}`,
    notes: { userId: req.user!.id, plan },
  });

  res.json({ orderId: order.id, amount: PLAN_PRICES[plan].amount, currency: 'INR' });
});

// POST /api/subscriptions/verify-payment - called after Razorpay success
router.post('/verify-payment', protect, async (req: AuthRequest, res: Response) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan } = req.body;

  const crypto = require('crypto');
  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expectedSig !== razorpay_signature) {
    return res.status(400).json({ message: 'Payment verification failed' });
  }

  const planConfig = PLAN_PRICES[plan];
  const now = new Date();
  const end = new Date(now.getTime() + planConfig.interval * 24 * 60 * 60 * 1000);

  // Cancel any existing active subscription
  await Subscription.updateMany(
    { user: req.user!.id, status: 'active' },
    { status: 'cancelled', cancelledAt: now }
  );

  const sub = await Subscription.create({
    user: req.user!.id,
    plan,
    status: 'active',
    currentPeriodStart: now,
    currentPeriodEnd: end,
    gatewaySubscriptionId: razorpay_order_id,
    gateway: 'razorpay',
  });

  await Payment.create({
    user: req.user!.id,
    subscription: sub._id,
    amount: planConfig.amount / 100,
    currency: 'INR',
    status: 'success',
    gateway: 'razorpay',
    gatewayPaymentId: razorpay_payment_id,
    gatewayOrderId: razorpay_order_id,
    type: 'subscription',
  });

  res.json({ subscription: sub });
});

// POST /api/subscriptions/purchase-book - one-time book purchase
router.post('/purchase-book', protect, async (req: AuthRequest, res: Response) => {
  const { bookId, razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

  const book = await Book.findById(bookId);
  if (!book) return res.status(404).json({ message: 'Book not found' });

  // Signature verification (same as above)
  const crypto = require('crypto');
  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expectedSig !== razorpay_signature) {
    return res.status(400).json({ message: 'Payment verification failed' });
  }

  // Grant permanent entitlement
  await UserEntitlement.findOneAndUpdate(
    { user: req.user!.id, book: bookId },
    { grantedBy: 'purchase', isActive: true },
    { upsert: true }
  );

  await Payment.create({
    user: req.user!.id,
    book: bookId,
    amount: 299, // book price - should come from book model
    currency: 'INR',
    status: 'success',
    gateway: 'razorpay',
    gatewayPaymentId: razorpay_payment_id,
    gatewayOrderId: razorpay_order_id,
    type: 'one-time',
  });

  res.json({ ok: true });
});

export default router;
