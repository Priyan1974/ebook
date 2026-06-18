'use client';
import { BookOpen, Users, CreditCard, TrendingUp, Activity, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get('/admin/stats').then((r) => r.data),
  });

  const STATS = [
    { label: 'Total Books', value: isLoading ? '…' : (stats?.totalBooks ?? 0).toLocaleString(), icon: BookOpen, color: 'bg-blue-100 text-blue-600' },
    { label: 'Active Students', value: isLoading ? '…' : (stats?.totalStudents ?? 0).toLocaleString(), icon: Users, color: 'bg-emerald-100 text-emerald-600' },
    { label: 'Active Subscriptions', value: isLoading ? '…' : (stats?.activeSubscriptions ?? 0).toLocaleString(), icon: CreditCard, color: 'bg-amber-100 text-amber-600' },
    { label: 'Revenue (30 days)', value: isLoading ? '…' : `₹${(stats?.mrr ?? 0).toLocaleString('en-IN')}`, icon: TrendingUp, color: 'bg-purple-100 text-purple-600' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back, Admin · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {STATS.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
                <Icon size={20} />
              </div>
            </div>
            <p className="text-2xl font-bold text-ink-900 mb-1">{value}</p>
            <p className="text-sm text-ink-500">{label}</p>
          </div>
        ))}
      </div>

      {stats?.totalStudents === 0 && stats?.totalBooks === 0 && (
        <div className="card p-8 text-center text-ink-400">
          <Clock size={32} className="mx-auto mb-3 opacity-40" />
          <p className="font-semibold text-ink-600 mb-1">No data yet</p>
          <p className="text-sm">Register students and upload books to see activity here.</p>
        </div>
      )}
    </div>
  );
}
