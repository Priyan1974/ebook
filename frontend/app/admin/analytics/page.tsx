'use client';
import { BookOpen, Users, TrendingUp, Eye, Clock, Award } from 'lucide-react';

const TOP_BOOKS = [
  { rank: 1, title: 'Atomic Habits', author: 'James Clear', reads: 892, completions: 634, revenue: '₹26,700', pct: 100 },
  { rank: 2, title: 'Deep Work', author: 'Cal Newport', reads: 654, completions: 401, revenue: '₹19,530', pct: 73 },
  { rank: 3, title: 'Sapiens', author: 'Yuval Noah Harari', reads: 541, completions: 289, revenue: '₹16,230', pct: 61 },
  { rank: 4, title: 'The Psychology of Money', author: 'Morgan Housel', reads: 489, completions: 312, revenue: '₹14,670', pct: 55 },
  { rank: 5, title: 'Zero to One', author: 'Peter Thiel', reads: 398, completions: 201, revenue: '₹11,940', pct: 45 },
];

const MONTHLY_DATA = [
  { month: 'Aug', reads: 1200, revenue: 89000 },
  { month: 'Sep', reads: 1450, revenue: 112000 },
  { month: 'Oct', reads: 1680, revenue: 134000 },
  { month: 'Nov', reads: 1320, revenue: 98000 },
  { month: 'Dec', reads: 1890, revenue: 156000 },
  { month: 'Jan', reads: 2240, revenue: 189566 },
];

const maxRevenue = Math.max(...MONTHLY_DATA.map((d) => d.revenue));

const CATEGORY_BREAKDOWN = [
  { category: 'Self-Help', count: 48, pct: 32 },
  { category: 'Business', count: 37, pct: 25 },
  { category: 'Psychology', count: 28, pct: 19 },
  { category: 'History', count: 19, pct: 13 },
  { category: 'Finance', count: 16, pct: 11 },
];

const CAT_COLORS = ['#F5A623', '#1A365D', '#744210', '#22543D', '#553C9A'];

export default function AdminAnalyticsPage() {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="page-header">
        <h1 className="page-title">Analytics</h1>
        <p className="page-subtitle">Reading activity, engagement, and revenue insights</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {[
          { label: 'Total reads (30d)', value: '2,240', sub: '+18.5% vs last month', icon: Eye, color: 'bg-blue-100 text-blue-600' },
          { label: 'Avg. reading time', value: '28 min', sub: 'Per session', icon: Clock, color: 'bg-emerald-100 text-emerald-600' },
          { label: 'Completion rate', value: '63%', sub: 'Books read to end', icon: Award, color: 'bg-amber-100 text-amber-600' },
          { label: 'New students (30d)', value: '89', sub: '+24% vs last month', icon: Users, color: 'bg-purple-100 text-purple-600' },
        ].map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${color}`}>
              <Icon size={18} />
            </div>
            <p className="text-2xl font-bold text-ink-900">{value}</p>
            <p className="text-sm text-ink-500 mt-0.5">{label}</p>
            <p className="text-xs text-emerald-600 font-medium mt-2">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Revenue bar chart */}
        <div className="lg:col-span-2 card p-6">
          <h3 className="font-bold text-ink-900 font-serif mb-6">Monthly revenue (₹)</h3>
          <div className="flex items-end gap-3 h-48">
            {MONTHLY_DATA.map((d) => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs text-ink-400 font-medium">
                  ₹{(d.revenue / 1000).toFixed(0)}k
                </span>
                <div className="w-full relative flex items-end" style={{ height: '140px' }}>
                  <div
                    className="w-full bg-amber-500 rounded-t-lg transition-all hover:bg-amber-600 cursor-pointer"
                    style={{ height: `${(d.revenue / maxRevenue) * 140}px` }}
                    title={`₹${d.revenue.toLocaleString()}`}
                  />
                </div>
                <span className="text-xs text-ink-400">{d.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category breakdown */}
        <div className="card p-6">
          <h3 className="font-bold text-ink-900 font-serif mb-6">Books by category</h3>
          <div className="space-y-4">
            {CATEGORY_BREAKDOWN.map(({ category, count, pct }, i) => (
              <div key={category}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-ink-700">{category}</span>
                  <span className="text-xs text-ink-400">{count} books</span>
                </div>
                <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: CAT_COLORS[i] }}
                  />
                </div>
                <p className="text-xs text-ink-400 mt-1">{pct}% of catalog</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top books */}
      <div className="card">
        <div className="px-6 py-4 border-b border-ink-100">
          <h3 className="font-bold text-ink-900 font-serif">Top performing books</h3>
          <p className="text-xs text-ink-400 mt-0.5">Ranked by total reads this month</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Rank</th>
                <th className="table-header">Book</th>
                <th className="table-header">Reads</th>
                <th className="table-header">Completions</th>
                <th className="table-header">Revenue</th>
                <th className="table-header">Popularity</th>
              </tr>
            </thead>
            <tbody>
              {TOP_BOOKS.map((book) => (
                <tr key={book.rank} className="hover:bg-canvas/50 transition-colors">
                  <td className="table-cell">
                    <span className={`font-bold text-lg ${book.rank === 1 ? 'text-amber-500' : 'text-ink-200'}`}>
                      #{book.rank}
                    </span>
                  </td>
                  <td className="table-cell">
                    <p className="font-semibold text-ink-900">{book.title}</p>
                    <p className="text-xs text-ink-400">{book.author}</p>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1.5">
                      <Eye size={13} className="text-ink-400" />
                      <span className="font-medium">{book.reads.toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="font-medium">{book.completions.toLocaleString()}</span>
                    <span className="text-xs text-ink-400 ml-1">
                      ({Math.round((book.completions / book.reads) * 100)}%)
                    </span>
                  </td>
                  <td className="table-cell font-semibold text-emerald-600">{book.revenue}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-ink-100 rounded-full overflow-hidden max-w-24">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: `${book.pct}%` }} />
                      </div>
                      <span className="text-xs text-ink-400">{book.pct}%</span>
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
