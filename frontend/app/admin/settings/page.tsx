'use client';
import { useState } from 'react';
import { Save, Eye, EyeOff, Globe, Bell, CreditCard, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminSettingsPage() {
  const [signupEnabled, setSignupEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    toast.success('Settings saved');
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Platform configuration and access controls</p>
      </div>

      <div className="space-y-6">
        {/* Registration toggle */}
        <div className="card p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Globe size={20} className="text-blue-600" />
              </div>
              <div>
                <h3 className="font-bold text-ink-900 mb-1">Student registration</h3>
                <p className="text-sm text-ink-400">
                  When disabled, the signup page is hidden and only admin-added students can access the platform.
                </p>
              </div>
            </div>
            <button
              onClick={() => setSignupEnabled(!signupEnabled)}
              className={`relative w-12 h-6 rounded-full transition-colors duration-200 flex-shrink-0 ml-6 ${signupEnabled ? 'bg-amber-500' : 'bg-ink-300'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${signupEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          {!signupEnabled && (
            <div className="mt-4 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-sm text-amber-700">
              Registration is disabled. New students must be added manually by an admin.
            </div>
          )}
        </div>

        {/* Payment gateway */}
        <div className="card p-6">
          <div className="flex items-start gap-4 mb-5">
            <div className="w-11 h-11 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <CreditCard size={20} className="text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-ink-900 mb-1">Payment gateway</h3>
              <p className="text-sm text-ink-400">Configure Razorpay or Stripe for subscriptions and one-time purchases.</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="label">Active gateway</label>
              <select className="input">
                <option>Razorpay</option>
                <option>Stripe</option>
              </select>
            </div>
            <div>
              <label className="label">API Key ID</label>
              <input type="text" className="input" placeholder="rzp_live_••••••••" />
            </div>
            <div>
              <label className="label">API Key Secret</label>
              <input type="password" className="input" placeholder="••••••••••••••" />
            </div>
            <div>
              <label className="label">Webhook Secret</label>
              <input type="password" className="input" placeholder="••••••••••••••" />
            </div>
          </div>
        </div>

        {/* AWS S3 */}
        <div className="card p-6">
          <div className="flex items-start gap-4 mb-5">
            <div className="w-11 h-11 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Shield size={20} className="text-amber-600" />
            </div>
            <div>
              <h3 className="font-bold text-ink-900 mb-1">AWS S3 storage</h3>
              <p className="text-sm text-ink-400">Private bucket for secure EPUB storage with signed URL delivery.</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">AWS Region</label>
                <input type="text" className="input" placeholder="ap-south-1" />
              </div>
              <div>
                <label className="label">Bucket name</label>
                <input type="text" className="input" placeholder="folio-books-prod" />
              </div>
            </div>
            <div>
              <label className="label">Access Key ID</label>
              <input type="text" className="input" placeholder="AKIA••••••••" />
            </div>
            <div>
              <label className="label">Secret Access Key</label>
              <input type="password" className="input" placeholder="••••••••••••••" />
            </div>
            <div>
              <label className="label">Signed URL expiry (minutes)</label>
              <input type="number" className="input" defaultValue={30} min={5} max={120} />
            </div>
          </div>
        </div>

        {/* Email notifications */}
        <div className="card p-6">
          <div className="flex items-start gap-4 mb-5">
            <div className="w-11 h-11 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Bell size={20} className="text-emerald-600" />
            </div>
            <div>
              <h3 className="font-bold text-ink-900 mb-1">Email notifications</h3>
              <p className="text-sm text-ink-400">Configure SMTP for transactional emails.</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">SMTP host</label>
                <input type="text" className="input" placeholder="smtp.gmail.com" />
              </div>
              <div>
                <label className="label">Port</label>
                <input type="number" className="input" defaultValue={587} />
              </div>
            </div>
            <div>
              <label className="label">From email</label>
              <input type="email" className="input" placeholder="noreply@folio.com" />
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center gap-2 disabled:opacity-60"
        >
          <Save size={16} />
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </div>
  );
}
