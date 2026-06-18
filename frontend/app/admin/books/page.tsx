'use client';
import { useState } from 'react';
import { Plus, Search, Edit2, Archive, Eye, Lock, BookOpen } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/api';

type BookFormData = {
  title: string;
  author: string;
  category: string;
  description: string;
  bookType: 'free-preview' | 'fully-paid';
  freePageCount: number;
};

export default function AdminBooksPage() {
  const queryClient = useQueryClient();
  const [showUpload, setShowUpload] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<BookFormData>({
    title: '', author: '', category: '', description: '',
    bookType: 'free-preview', freePageCount: 20,
  });
  const [epubFile, setEpubFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-books', search],
    queryFn: () => api.get('/admin/books', { params: { q: search || undefined } }).then((r) => r.data),
  });

  const books = data?.books ?? [];

  const archiveMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/books/${id}`, { status: 'archived' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-books'] });
      toast.success('Book archived');
    },
  });

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!epubFile) return toast.error('EPUB file is required');

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
    fd.append('epub', epubFile);
    if (coverFile) fd.append('cover', coverFile);

    try {
      await api.post('/books', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      queryClient.invalidateQueries({ queryKey: ['admin-books'] });
      setShowUpload(false);
      setForm({ title: '', author: '', category: '', description: '', bookType: 'free-preview', freePageCount: 20 });
      setEpubFile(null);
      setCoverFile(null);
      toast.success('Book uploaded');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  const filtered = books.filter((b: any) =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="page-header mb-0">
          <h1 className="page-title">Books</h1>
          <p className="page-subtitle">{isLoading ? '…' : `${books.length} books in catalog`}</p>
        </div>
        <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} />
          Upload book
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input type="text" placeholder="Search books…" className="input pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Book</th>
                <th className="table-header">Category</th>
                <th className="table-header">Access type</th>
                <th className="table-header">Status</th>
                <th className="table-header">Uploaded</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} className="table-cell text-center text-ink-400 py-8">Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="table-cell text-center text-ink-400 py-8">No books yet. Upload your first book.</td></tr>
              ) : filtered.map((book: any) => (
                <tr key={book._id} className="hover:bg-canvas/50 transition-colors">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-14 bg-ink-100 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {book.coverUrl
                          ? <img src={book.coverUrl} alt="" className="w-full h-full object-cover" />
                          : <BookOpen size={16} className="text-ink-400" />
                        }
                      </div>
                      <div>
                        <p className="font-semibold text-ink-900">{book.title}</p>
                        <p className="text-xs text-ink-400">{book.author}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="badge badge-neutral">{book.category}</span>
                  </td>
                  <td className="table-cell">
                    {book.bookType === 'free-preview' ? (
                      <div>
                        <span className="badge badge-warning">Free Preview</span>
                        <p className="text-xs text-ink-400 mt-1">{book.freePageCount} free pages</p>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <Lock size={13} className="text-ink-500" />
                        <span className="badge badge-info">Fully Paid</span>
                      </div>
                    )}
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${book.status === 'active' ? 'badge-success' : book.status === 'processing' ? 'badge-warning' : 'badge-danger'}`}>
                      {book.status}
                    </span>
                  </td>
                  <td className="table-cell text-ink-400">
                    {new Date(book.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => archiveMutation.mutate(book._id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-ink-500 hover:text-red-500 transition-colors"
                        title="Archive"
                      >
                        <Archive size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={() => setShowUpload(false)} />
          <div className="relative bg-paper rounded-2xl shadow-modal w-full max-w-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-ink-100 flex items-center justify-between">
              <h3 className="font-bold text-ink-900 font-serif text-lg">Upload new book</h3>
              <button onClick={() => setShowUpload(false)} className="text-ink-400 hover:text-ink-700">✕</button>
            </div>
            <form onSubmit={handleUpload} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Title</label>
                  <input className="input" placeholder="Book title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div>
                  <label className="label">Author</label>
                  <input className="input" placeholder="Author name" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required />
                </div>
              </div>
              <div>
                <label className="label">Category</label>
                <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
                  <option value="">Select category</option>
                  {['Psychology', 'Self-Help', 'Productivity', 'History', 'Business', 'Finance', 'Science', 'Technology'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Description</label>
                <textarea className="input resize-none" rows={3} placeholder="Brief description…" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className="label">Access type</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['free-preview', 'fully-paid'] as const).map((type) => (
                    <button key={type} type="button" onClick={() => setForm({ ...form, bookType: type })}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${form.bookType === type ? 'border-amber-500 bg-amber-50' : 'border-ink-100 hover:border-ink-200'}`}>
                      <div className="flex items-center gap-2 mb-1">
                        {type === 'free-preview' ? <Eye size={15} className="text-amber-600" /> : <Lock size={15} className="text-ink-600" />}
                        <span className="font-semibold text-sm text-ink-900">{type === 'free-preview' ? 'Free Preview' : 'Fully Paid'}</span>
                      </div>
                      <p className="text-xs text-ink-400">{type === 'free-preview' ? 'First N pages free, then paywall' : 'Requires payment before any page'}</p>
                    </button>
                  ))}
                </div>
              </div>
              {form.bookType === 'free-preview' && (
                <div>
                  <label className="label">Free preview pages</label>
                  <input type="number" className="input" min={1} max={100} value={form.freePageCount}
                    onChange={(e) => setForm({ ...form, freePageCount: parseInt(e.target.value) })} />
                </div>
              )}
              <div>
                <label className="label">EPUB file *</label>
                <input type="file" accept=".epub" className="input py-2" onChange={(e) => setEpubFile(e.target.files?.[0] ?? null)} required />
              </div>
              <div>
                <label className="label">Cover image</label>
                <input type="file" accept="image/*" className="input py-2" onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowUpload(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">Upload book</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
