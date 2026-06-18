'use client';
import { useState } from 'react';
import { Check, Zap, BookOpen, Crown, CreditCard } from 'lucide-react';
import Link from 'next/link';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: { monthly: 0, yearly: 0 },
    icon: BookOpen,
    description: 'Get started with free preview pages',
    features: [
      'Access to all free-preview books',
      'Up to 20 preview pages per book',
      'Basic bookmarks',
      'Reading progress sync',
    ],
    cta: 'Current plan',
    current: true,
  },
  {
    id: 'monthly',
    name: 'Pro Monthly',
    price: { monthly: 299, yearly: 249 },
    icon: Zap,
    description: 'Full access to every book, no limits',
    features: [
      'Everything in Free',
      'Unlimited full-book access',
      'All paid books included',
      'Offline reading via PWA',
      'Highlights & annotations',
      'Priority support',
    ],
    cta: 'Subscribe monthly',
    current: false,
    popular: true,
  },
  {
    id: 'yearly',
    name: 'Pro Annual',
    price: { monthly: 199, yearly: 1999 },
    icon: Crown,
    description: 'Best value — save 33% vs monthly',
    features: [
      'Everything in Pro Monthly',
      '2 months free',
      'Early access to new books',
      'Download certificates',
    ],
    cta: 'Subscribe yearly',
    current: false,
  },
];

export default function SubscriptionPage() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="page-header text-center max-w-xl mx-auto mb-10">
        <h1 className="page-title text-3xl mb-3">Choose your plan</h1>
        <p className="text-ink-400">
          Read any book, anytime. Cancel anytime.
        </p>

        <div className="inline-flex items-center bg-canvas border border-ink-100 rounded-xl p-1 mt-6">
          <button
            onClick={() => setBilling('monthly')}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${billing === 'monthly' ? 'bg-paper shadow-card text-ink-900' : 'text-ink-500'}`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling('yearly')}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all relative ${billing === 'yearly' ? 'bg-paper shadow-card text-ink-900' : 'text-ink-500'}`}
          >
            Yearly
            <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">−33%</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`relative card p-6 flex flex-col ${plan.popular ? 'ring-2 ring-amber-500' : ''}`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-xs font-bold px-4 py-1 rounded-full">
                Most popular
              </div>
            )}

            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${plan.popular ? 'bg-amber-100' : 'bg-ink-100'}`}>
              <plan.icon size={22} className={plan.popular ? 'text-amber-600' : 'text-ink-600'} />
            </div>

            <h3 className="font-bold text-ink-900 text-lg mb-1">{plan.name}</h3>
            <p className="text-ink-400 text-sm mb-5">{plan.description}</p>

            <div className="mb-6">
              {plan.price.monthly === 0 ? (
                <p className="text-4xl font-bold text-ink-900">Free</p>
              ) : (
                <>
                  <p className="text-4xl font-bold text-ink-900">
                    ₹{billing === 'monthly' ? plan.price.monthly : plan.price.yearly}
                    <span className="text-base font-normal text-ink-400">/{billing === 'monthly' ? 'mo' : 'yr'}</span>
                  </p>
                  {billing === 'yearly' && (
                    <p className="text-xs text-emerald-600 font-medium mt-1">
                      ₹{plan.price.monthly - plan.price.yearly / 12 < 0 ? 0 : (plan.price.monthly * 12 - plan.price.yearly).toLocaleString()} saved per year
                    </p>
                  )}
                </>
              )}
            </div>

            <ul className="space-y-3 mb-6 flex-1">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-ink-600">
                  <Check size={15} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>

            <button
              disabled={plan.current}
              className={`w-full py-3 rounded-xl text-sm font-semibold transition-all ${
                plan.current
                  ? 'bg-ink-100 text-ink-400 cursor-default'
                  : plan.popular
                  ? 'bg-amber-500 hover:bg-amber-600 text-white'
                  : 'bg-ink-900 hover:bg-ink-800 text-white'
              }`}
            >
              {plan.current ? 'Current plan' : plan.cta}
            </button>
          </div>
        ))}
      </div>

      {/* Current subscription status */}
      <div className="card p-6 flex items-center justify-between">
        <div>
          <p className="font-semibold text-ink-900 mb-1">Free Plan — Active</p>
          <p className="text-sm text-ink-400">You have access to all free-preview books.</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary text-sm">
            View billing history
          </button>
        </div>
      </div>

      {/* Payment note */}
      <div className="flex items-center justify-center gap-4 mt-8 text-xs text-ink-400">
        <span className="flex items-center gap-1.5"><CreditCard size={14} /> Razorpay / Stripe secured</span>
        <span>·</span>
        <span>Cancel anytime</span>
        <span>·</span>
        <span>30-day refund policy</span>
      </div>
    </div>
  );
}
