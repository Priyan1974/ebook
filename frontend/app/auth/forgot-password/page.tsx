'use client';
import { useState } from 'react';
import Link from 'next/link';
import { BookOpen, Mail, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch {
      toast.error('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-12">
          <div className="w-9 h-9 bg-amber-500 rounded-xl flex items-center justify-center">
            <BookOpen size={18} className="text-white" />
          </div>
          <span className="font-serif font-bold text-xl text-ink-900">Ebook</span>
        </div>

        {!sent ? (
          <>
            <h1 className="text-3xl font-serif font-bold text-ink-900 mb-2">Reset password</h1>
            <p className="text-ink-500 text-sm mb-8">
              Enter your email and we'll send you a reset link.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label">Email address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                  <input
                    type="email"
                    className="input pl-10"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base disabled:opacity-60"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Send reset link'
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Mail size={28} className="text-emerald-600" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-ink-900 mb-3">Check your inbox</h2>
            <p className="text-ink-500 text-sm mb-8">
              We sent a password reset link to <span className="font-semibold text-ink-700">{email}</span>.
              The link expires in 30 minutes.
            </p>
          </div>
        )}

        <Link href="/auth/login" className="flex items-center gap-2 text-sm text-ink-500 hover:text-ink-700 mt-8 transition-colors">
          <ArrowLeft size={16} />
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
