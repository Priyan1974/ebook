import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { Subscription, Payment } from '../models/Subscription';

const router = Router();

// POST /api/webhooks/razorpay
router.post('/razorpay', async (req: Request, res: Response) => {
  const signature = req.headers['x-razorpay-signature'] as string;
  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(req.body)
    .digest('hex');

  if (signature !== expectedSig) {
    return res.status(400).json({ message: 'Invalid signature' });
  }

  const event = JSON.parse(req.body.toString());
  console.log('[Razorpay Webhook]', event.event);

  switch (event.event) {
    case 'subscription.charged': {
      // Renew subscription period
      const { subscription_id, payment_id } = event.payload.payment.entity;
      const sub = await Subscription.findOne({ gatewaySubscriptionId: subscription_id });
      if (sub) {
        const days = sub.plan === 'yearly' ? 365 : 30;
        sub.currentPeriodStart = new Date();
        sub.currentPeriodEnd = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
        sub.status = 'active';
        await sub.save();
      }
      break;
    }

    case 'subscription.cancelled': {
      const { id: subscription_id } = event.payload.subscription.entity;
      await Subscription.findOneAndUpdate(
        { gatewaySubscriptionId: subscription_id },
        { status: 'cancelled', cancelledAt: new Date() }
      );
      break;
    }

    case 'payment.failed': {
      const { id: payment_id, order_id } = event.payload.payment.entity;
      await Payment.findOneAndUpdate(
        { gatewayPaymentId: payment_id },
        { status: 'failed' }
      );
      break;
    }
  }

  res.json({ received: true });
});

// POST /api/webhooks/stripe
router.post('/stripe', async (req: Request, res: Response) => {
  // Stripe webhook handling
  const sig = req.headers['stripe-signature'] as string;

  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    console.log('[Stripe Webhook]', event.type);

    switch (event.type) {
      case 'invoice.payment_succeeded':
        // Renew subscription
        break;
      case 'customer.subscription.deleted':
        // Cancel subscription
        break;
    }

    res.json({ received: true });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
});

export default router;
