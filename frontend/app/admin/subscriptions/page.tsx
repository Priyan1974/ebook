'use client';
import { useState } from 'react';
import { Search, CreditCard, TrendingUp, RefreshCw, XCircle, CheckCircle } from 'lucide-react';

const SUBS = [
  { _id: '1', name: 'Anil Mehta', email: 'anil@example.com', plan: 'Pro Annual', amount: '₹1,999', status: 'active', startDate: '2024-01-08', nextBilling: '2025-01-08', paymentMethod: 'Visa ••4242' },
  { _id: '2', name: 'Priya Sharma', email: 'priya@example.com', plan: 'Pro Monthly', amount: '₹299', status: 'active', startDate: '2024-01-15', nextBilling: '2024-02-15', paymentMethod: 'Razorpay UPI' },
  { _id: '3', name: 'Vikram Singh', email: 'vikram@example.com', plan: 'Pro Monthly', amount: '₹299', status: 'cancelled', startDate: '2023-12-01', nextBilling: '—', paymentMethod: 'Visa ••1234' },
  { _id: '4', name: 'Deepak Joshi', email: 'deepak@example.com', plan: 'Pro Annual', amount: '₹1,999', status: 'expired', startDate: '2023-01-01', nextBilling: '—', paymentMethod: 'Mastercard ••9876' },
];

const STATUS_STATS = [
  { label: 'Active', value: '634', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  { label: 'Cancelled', value: '48', icon: XCircle, color: 'text-red-500', bg: 'bg-red-100' },
  { label: 'Expired', value: '127', icon: RefreshCw, color: 'text-amber-600', bg: 'bg-amber-100' },
  { label: 'MRR', value: '₹1,89,566', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-100' },
];

export default function AdminSubscriptionsPage() {
  const [search, setSearch] = useState('');

  const filtered = SUBS.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="page-header">
        <h1 className="page-title">Subscriptions</h1>
        <p className="page-subtitle">Manage student billing and access</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {STATUS_STATS.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="stat-card flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${bg}`}>
              <Icon size={20} className={color} />
            </div>
            <div>
              <p className="text-xl font-bold text-ink-900">{value}</p>
              <p className="text-sm text-ink-400">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm mb-6">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          type="text"
          placeholder="Search subscribers…"
          className="input pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Student</th>
                <th className="table-header">Plan</th>
                <th className="table-header">Amount</th>
                <th className="table-header">Status</th>
                <th className="table-header">Next billing</th>
                <th className="table-header">Payment method</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((sub) => (
                <tr key={sub._id} className="hover:bg-canvas/50 transition-colors">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-xs font-bold text-amber-700">
                        {sub.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-ink-900 text-sm">{sub.name}</p>
                        <p className="text-xs text-ink-400">{sub.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="badge badge-info">{sub.plan}</span>
                  </td>
                  <td className="table-cell font-semibold text-ink-900">{sub.amount}</td>
                  <td className="table-cell">
                    <span className={`badge ${sub.status === 'active' ? 'badge-success' : sub.status === 'cancelled' ? 'badge-danger' : 'badge-warning'}`}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="table-cell text-ink-500">{sub.nextBilling}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1.5 text-ink-500">
                      <CreditCard size={13} />
                      <span className="text-sm">{sub.paymentMethod}</span>
                    </div>
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-1">
                      {sub.status === 'active' ? (
                        <button className="text-xs text-red-500 hover:text-red-700 font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
                          Revoke
                        </button>
                      ) : (
                        <button className="text-xs text-emerald-600 hover:text-emerald-800 font-medium px-3 py-1.5 rounded-lg hover:bg-emerald-50 transition-colors">
                          Grant access
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
