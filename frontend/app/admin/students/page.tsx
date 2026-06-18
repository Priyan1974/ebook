'use client';
import { useState } from 'react';
import { Search, UserPlus, Upload, Eye, BookOpen, Shield, ShieldOff, Download } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/api';

export default function AdminStudentsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({ name: '', email: '', sendInvite: true });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-students', search],
    queryFn: () => api.get('/admin/students', { params: { q: search || undefined } }).then((r) => r.data),
  });

  const students = data?.students ?? [];

  const toggleStatus = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(`/admin/students/${id}/status`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-students'] });
      toast.success('Student status updated');
    },
  });

  const handleAdd = async () => {
    if (!addForm.name || !addForm.email) return toast.error('Name and email required');
    try {
      await api.post('/auth/register', { name: addForm.name, email: addForm.email, password: 'Temp@1234' });
      queryClient.invalidateQueries({ queryKey: ['admin-students'] });
      setShowAddModal(false);
      setAddForm({ name: '', email: '', sendInvite: true });
      toast.success('Student added (temp password: Temp@1234)');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add student');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="page-header mb-0">
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">{isLoading ? '…' : `${data?.total ?? 0} registered students`}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
            <UserPlus size={16} />
            Add student
          </button>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder="Search students…"
            className="input pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Student</th>
                <th className="table-header">Role</th>
                <th className="table-header">Status</th>
                <th className="table-header">Joined</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} className="table-cell text-center text-ink-400 py-8">Loading…</td></tr>
              ) : students.length === 0 ? (
                <tr><td colSpan={5} className="table-cell text-center text-ink-400 py-8">No students found</td></tr>
              ) : students.map((student: any) => (
                <tr key={student._id} className="hover:bg-canvas/50 transition-colors">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-amber-100 rounded-full flex items-center justify-center text-sm font-bold text-amber-700 flex-shrink-0">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-ink-900">{student.name}</p>
                        <p className="text-xs text-ink-400">{student.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${student.role === 'admin' ? 'badge-warning' : 'badge-neutral'}`}>{student.role}</span>
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${student.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {student.isActive ? 'active' : 'suspended'}
                    </span>
                  </td>
                  <td className="table-cell text-ink-400">
                    {new Date(student.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => toggleStatus.mutate({ id: student._id, isActive: !student.isActive })}
                        className={`p-2 rounded-lg transition-colors ${student.isActive ? 'hover:bg-red-50 text-ink-500 hover:text-red-500' : 'hover:bg-emerald-50 text-ink-500 hover:text-emerald-600'}`}
                        title={student.isActive ? 'Suspend' : 'Reactivate'}
                      >
                        {student.isActive ? <ShieldOff size={15} /> : <Shield size={15} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative bg-paper rounded-2xl shadow-modal w-full max-w-md">
            <div className="px-6 py-5 border-b border-ink-100 flex items-center justify-between">
              <h3 className="font-bold text-ink-900 font-serif text-lg">Add student</h3>
              <button onClick={() => setShowAddModal(false)} className="text-ink-400 hover:text-ink-700">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">Full name</label>
                <input className="input" placeholder="Student name" value={addForm.name} onChange={(e) => setAddForm({ ...addForm, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Email address</label>
                <input type="email" className="input" placeholder="student@example.com" value={addForm.email} onChange={(e) => setAddForm({ ...addForm, email: e.target.value })} />
              </div>
              <p className="text-xs text-ink-400">A temporary password <strong>Temp@1234</strong> will be set. Ask the student to change it on first login.</p>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowAddModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button onClick={handleAdd} className="btn-primary flex-1">Add student</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
