'use client';
import { useState } from 'react';
import { Search, Filter, ShieldCheck, RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const ACTION_LABELS: Record<string, { label: string; color: string }> = {
  'student.suspend': { label: 'Suspend student', color: 'badge-danger' },
  'student.reactivate': { label: 'Reactivate student', color: 'badge-success' },
  'student.grant_access': { label: 'Grant access', color: 'badge-info' },
  'student.revoke_access': { label: 'Revoke access', color: 'badge-warning' },
  'book.upload': { label: 'Upload book', color: 'badge-info' },
  'book.update': { label: 'Update book', color: 'badge-neutral' },
};

const TARGET_TYPE_COLORS: Record<string, string> = {
  student: 'bg-blue-50 text-blue-700',
  book: 'bg-amber-50 text-amber-700',
  subscription: 'bg-purple-50 text-purple-700',
  settings: 'bg-gray-50 text-gray-700',
  auth: 'bg-red-50 text-red-700',
  system: 'bg-green-50 text-green-700',
};

function formatValue(v: any): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
}

function formatDetails(details?: Record<string, any>): string {
  if (!details) return '—';
  const entries = Object.entries(details).filter(([, v]) => v !== undefined && v !== null);
  if (entries.length === 0) return '—';

  const parts: string[] = [];
  for (const [k, v] of entries) {
    if (typeof v === 'object' && !Array.isArray(v)) {
      // Flatten one level: updates: { status: 'archived' } → "status: archived"
      const inner = Object.entries(v as Record<string, any>)
        .filter(([, iv]) => iv !== undefined && iv !== null)
        .map(([ik, iv]) => `${ik.replace(/_/g, ' ')}: ${formatValue(iv)}`);
      if (inner.length > 0) parts.push(...inner);
    } else {
      parts.push(`${k.replace(/_/g, ' ')}: ${formatValue(v)}`);
    }
  }
  return parts.length > 0 ? parts.join(' · ') : '—';
}

export default function AuditLogsPage() {
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState('');
  const [filterType, setFilterType] = useState('');
  const [page, setPage] = useState(1);

  const params: any = { page, limit: 50 };
  if (filterAction) params.action = filterAction;
  if (filterType) params.targetType = filterType;

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['admin-audit-logs', filterAction, filterType, page],
    queryFn: () => api.get('/admin/audit-logs', { params }).then((r) => r.data),
  });

  const logs: any[] = data?.logs ?? [];
  const totalPages: number = data?.totalPages ?? 1;

  const filtered = search
    ? logs.filter((l) =>
        l.adminName?.toLowerCase().includes(search.toLowerCase()) ||
        l.adminEmail?.toLowerCase().includes(search.toLowerCase()) ||
        l.targetName?.toLowerCase().includes(search.toLowerCase()) ||
        l.action?.toLowerCase().includes(search.toLowerCase())
      )
    : logs;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="page-header mb-0">
          <h1 className="page-title flex items-center gap-2">
            <ShieldCheck size={22} className="text-amber-500" />
            Audit Logs
          </h1>
          <p className="page-subtitle">
            {isLoading ? '…' : `${data?.total ?? 0} total events`}
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="btn-secondary flex items-center gap-2"
          disabled={isFetching}
        >
          <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder="Search admin, target…"
            className="input pl-10"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        <select
          className="input w-auto"
          value={filterAction}
          onChange={(e) => { setFilterAction(e.target.value); setPage(1); }}
        >
          <option value="">All actions</option>
          {Object.entries(ACTION_LABELS).map(([value, { label }]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>

        <select
          className="input w-auto"
          value={filterType}
          onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
        >
          <option value="">All targets</option>
          <option value="student">Student</option>
          <option value="book">Book</option>
          <option value="subscription">Subscription</option>
          <option value="settings">Settings</option>
          <option value="auth">Auth</option>
          <option value="system">System</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Timestamp</th>
                <th className="table-header">Admin</th>
                <th className="table-header">Action</th>
                <th className="table-header">Target</th>
                <th className="table-header">Details</th>
                <th className="table-header">IP</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="table-cell text-center text-ink-400 py-10">
                    Loading audit logs…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-cell text-center text-ink-400 py-10">
                    No audit log entries found
                  </td>
                </tr>
              ) : filtered.map((log: any) => {
                const actionMeta = ACTION_LABELS[log.action];
                return (
                  <tr key={log._id} className="hover:bg-canvas/50 transition-colors">
                    <td className="table-cell text-xs text-ink-500 whitespace-nowrap">
                      <div>{new Date(log.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      <div className="text-ink-400">{new Date(log.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</div>
                    </td>
                    <td className="table-cell">
                      <div className="font-medium text-ink-900 text-sm">{log.adminName}</div>
                      <div className="text-xs text-ink-400">{log.adminEmail}</div>
                    </td>
                    <td className="table-cell">
                      {actionMeta ? (
                        <span className={`badge ${actionMeta.color}`}>{actionMeta.label}</span>
                      ) : (
                        <span className="badge badge-neutral font-mono text-xs">{log.action}</span>
                      )}
                    </td>
                    <td className="table-cell">
                      <div className="flex flex-col gap-1">
                        <span className={`inline-flex w-fit px-2 py-0.5 rounded text-xs font-medium ${TARGET_TYPE_COLORS[log.targetType] ?? 'bg-gray-50 text-gray-600'}`}>
                          {log.targetType}
                        </span>
                        {log.targetName && (
                          <span className="text-sm text-ink-700">{log.targetName}</span>
                        )}
                      </div>
                    </td>
                    <td className="table-cell text-xs text-ink-500 max-w-xs">
                      <span className="truncate block" title={formatDetails(log.details)}>
                        {formatDetails(log.details)}
                      </span>
                    </td>
                    <td className="table-cell text-xs text-ink-400 font-mono">
                      {log.ip ?? '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-ink-100">
            <span className="text-sm text-ink-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                className="btn-secondary py-1 px-3 text-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <button
                className="btn-secondary py-1 px-3 text-sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
