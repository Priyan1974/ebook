import mongoose, { Document, Schema } from 'mongoose';

// ─── User Entitlement ────────────────────────────────────────────────────────
export interface IUserEntitlement extends Document {
  user: mongoose.Types.ObjectId;
  book: mongoose.Types.ObjectId;
  grantedBy: 'purchase' | 'subscription' | 'admin';
  expiresAt?: Date;
  isActive: boolean;
}

const entitlementSchema = new Schema<IUserEntitlement>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    book: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
    grantedBy: { type: String, enum: ['purchase', 'subscription', 'admin'], required: true },
    expiresAt: Date,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

entitlementSchema.index({ user: 1, book: 1 });
export const UserEntitlement = mongoose.model<IUserEntitlement>('UserEntitlement', entitlementSchema);

// ─── Subscription ─────────────────────────────────────────────────────────────
export interface ISubscription extends Document {
  user: mongoose.Types.ObjectId;
  plan: 'free' | 'monthly' | 'yearly';
  status: 'active' | 'cancelled' | 'expired';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  gatewaySubscriptionId?: string; // Razorpay / Stripe subscription ID
  gateway: 'razorpay' | 'stripe' | 'none';
  cancelledAt?: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    plan: { type: String, enum: ['free', 'monthly', 'yearly'], required: true },
    status: { type: String, enum: ['active', 'cancelled', 'expired'], default: 'active' },
    currentPeriodStart: { type: Date, required: true },
    currentPeriodEnd: { type: Date, required: true },
    gatewaySubscriptionId: String,
    gateway: { type: String, enum: ['razorpay', 'stripe', 'none'], default: 'none' },
    cancelledAt: Date,
  },
  { timestamps: true }
);

subscriptionSchema.index({ user: 1, status: 1 });
export const Subscription = mongoose.model<ISubscription>('Subscription', subscriptionSchema);

// ─── Payment ──────────────────────────────────────────────────────────────────
export interface IPayment extends Document {
  user: mongoose.Types.ObjectId;
  book?: mongoose.Types.ObjectId;
  subscription?: mongoose.Types.ObjectId;
  amount: number;
  currency: string;
  status: 'pending' | 'success' | 'failed' | 'refunded';
  gateway: 'razorpay' | 'stripe';
  gatewayPaymentId: string;
  gatewayOrderId?: string;
  type: 'one-time' | 'subscription';
}

const paymentSchema = new Schema<IPayment>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    book: { type: Schema.Types.ObjectId, ref: 'Book' },
    subscription: { type: Schema.Types.ObjectId, ref: 'Subscription' },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['pending', 'success', 'failed', 'refunded'], default: 'pending' },
    gateway: { type: String, enum: ['razorpay', 'stripe'], required: true },
    gatewayPaymentId: { type: String, required: true },
    gatewayOrderId: String,
    type: { type: String, enum: ['one-time', 'subscription'], required: true },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>('Payment', paymentSchema);
