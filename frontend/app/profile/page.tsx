'use client';
import { useState } from 'react';
import { User, Mail, Lock, BookOpen, Clock, Bookmark, Highlighter, Camera } from 'lucide-react';
import toast from 'react-hot-toast';

const STATS = [
  { label: 'Books started', value: '8', icon: BookOpen },
  { label: 'Reading time', value: '24h', icon: Clock },
  { label: 'Bookmarks', value: '12', icon: Bookmark },
  { label: 'Highlights', value: '47', icon: Highlighter },
];

export default function ProfilePage() {
  const [tab, setTab] = useState<'profile' | 'security'>('profile');
  const [form, setForm] = useState({ name: 'John Doe', email: 'john@example.com' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    toast.success('Profile updated');
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your account settings and preferences</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {STATS.map(({ label, value, icon: Icon }) => (
          <div key={label} className="stat-card flex flex-col items-center text-center">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center mb-3">
              <Icon size={18} className="text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-ink-900">{value}</p>
            <p className="text-xs text-ink-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Avatar */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 bg-amber-100 rounded-2xl flex items-center justify-center text-3xl font-bold text-amber-700">
              J
            </div>
            <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-ink-900 rounded-full flex items-center justify-center text-white hover:bg-ink-700 transition-colors">
              <Camera size={14} />
            </button>
          </div>
          <div>
            <h3 className="font-bold text-ink-900 text-lg">John Doe</h3>
            <p className="text-sm text-ink-400">Free plan · Member since Jan 2024</p>
            <span className="badge badge-neutral mt-2">Free</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-ink-100 mb-6">
        {(['profile', 'security'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-3 text-sm font-medium capitalize border-b-2 transition-all -mb-px ${
              tab === t ? 'border-amber-500 text-amber-600' : 'border-transparent text-ink-500 hover:text-ink-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="card p-6 space-y-5">
          <div>
            <label className="label">Full name</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                className="input pl-10"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label">Email address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="email"
                className="input pl-10"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>
          <button onClick={handleSave} disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      )}

      {tab === 'security' && (
        <div className="card p-6 space-y-5">
          <h3 className="font-semibold text-ink-900">Change password</h3>
          <div>
            <label className="label">Current password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input type="password" className="input pl-10" placeholder="••••••••" />
            </div>
          </div>
          <div>
            <label className="label">New password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input type="password" className="input pl-10" placeholder="Min. 8 characters" />
            </div>
          </div>
          <div>
            <label className="label">Confirm new password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input type="password" className="input pl-10" placeholder="Repeat new password" />
            </div>
          </div>
          <button className="btn-primary">Update password</button>
        </div>
      )}
    </div>
  );
}
