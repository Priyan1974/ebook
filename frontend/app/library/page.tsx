'use client';
import { useState } from 'react';
import { Search, Filter, BookOpen, Clock, Star, Lock } from 'lucide-react';
import Link from 'next/link';

const MOCK_BOOKS = [
  { _id: '1', title: 'The Art of Thinking Clearly', author: 'Rolf Dobelli', cover: null, category: 'Psychology', rating: 4.5, pages: 384, bookType: 'free-preview', freePageCount: 20, isContinued: true, progress: 35 },
  { _id: '2', title: 'Atomic Habits', author: 'James Clear', cover: null, category: 'Self-Help', rating: 4.8, pages: 320, bookType: 'free-preview', freePageCount: 15, isContinued: false, progress: 0 },
  { _id: '3', title: 'Deep Work', author: 'Cal Newport', cover: null, category: 'Productivity', rating: 4.6, pages: 296, bookType: 'fully-paid', freePageCount: 0, isContinued: false, progress: 0 },
  { _id: '4', title: 'Sapiens', author: 'Yuval Noah Harari', cover: null, category: 'History', rating: 4.7, pages: 512, bookType: 'free-preview', freePageCount: 25, isContinued: true, progress: 68 },
  { _id: '5', title: 'Zero to One', author: 'Peter Thiel', cover: null, category: 'Business', rating: 4.4, pages: 224, bookType: 'fully-paid', freePageCount: 0, isContinued: false, progress: 0 },
  { _id: '6', title: 'The Psychology of Money', author: 'Morgan Housel', cover: null, category: 'Finance', rating: 4.7, pages: 256, bookType: 'free-preview', freePageCount: 20, isContinued: false, progress: 0 },
  { _id: '7', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', cover: null, category: 'Psychology', rating: 4.5, pages: 499, bookType: 'fully-paid', freePageCount: 0, isContinued: false, progress: 0 },
  { _id: '8', title: 'The Lean Startup', author: 'Eric Ries', cover: null, category: 'Business', rating: 4.3, pages: 336, bookType: 'free-preview', freePageCount: 15, isContinued: true, progress: 12 },
];

const CATEGORIES = ['All', 'Psychology', 'Self-Help', 'Productivity', 'History', 'Business', 'Finance'];
const COVER_COLORS = ['#2D3748','#744210','#1A365D','#22543D','#553C9A','#702459','#2C7A7B','#C05621'];

export default function LibraryPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [filter, setFilter] = useState<'all' | 'free-preview' | 'fully-paid'>('all');

  const filtered = MOCK_BOOKS.filter((b) => {
    const matchQuery = b.title.toLowerCase().includes(query.toLowerCase()) || b.author.toLowerCase().includes(query.toLowerCase());
    const matchCat = category === 'All' || b.category === category;
    const matchFilter = filter === 'all' || b.bookType === filter;
    return matchQuery && matchCat && matchFilter;
  });

  const inProgress = MOCK_BOOKS.filter((b) => b.progress > 0);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Continue reading */}
      {inProgress.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-ink-900 font-serif">Continue reading</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {inProgress.map((book, i) => (
              <Link
                key={book._id}
                href={`/reader/${book._id}`}
                className="card p-4 flex gap-4 hover:shadow-card-hover transition-all group"
              >
                <div
                  className="w-14 h-20 rounded-lg flex-shrink-0 flex items-end justify-center"
                  style={{ backgroundColor: COVER_COLORS[i % COVER_COLORS.length] }}
                >
                  <div className="w-full h-1.5 bg-white/30 rounded-b-lg overflow-hidden">
                    <div className="h-full bg-amber-400 transition-all" style={{ width: `${book.progress}%` }} />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-ink-900 text-sm leading-snug group-hover:text-amber-600 transition-colors line-clamp-2">{book.title}</p>
                  <p className="text-xs text-ink-400 mt-1">{book.author}</p>
                  <div className="flex items-center gap-1 mt-3">
                    <Clock size={12} className="text-ink-400" />
                    <span className="text-xs text-ink-500">{book.progress}% complete</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Search & Filters */}
      <section className="mb-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-5">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              placeholder="Search by title or author…"
              className="input pl-10"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'free-preview', 'fully-paid'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  filter === f
                    ? 'bg-ink-900 text-white'
                    : 'bg-paper border border-ink-200 text-ink-600 hover:border-ink-300'
                }`}
              >
                {f === 'all' ? 'All' : f === 'free-preview' ? 'Free Preview' : 'Paid'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                category === cat
                  ? 'bg-amber-500 text-white'
                  : 'bg-paper border border-ink-100 text-ink-600 hover:border-ink-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Book grid */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-ink-900 font-serif">All Books</h2>
          <span className="text-sm text-ink-400">{filtered.length} books</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {filtered.map((book, i) => (
            <Link
              key={book._id}
              href={`/reader/${book._id}`}
              className="group cursor-pointer"
            >
              <div
                className="relative w-full aspect-[2/3] rounded-xl mb-3 overflow-hidden shadow-card group-hover:shadow-card-hover transition-all"
                style={{ backgroundColor: COVER_COLORS[i % COVER_COLORS.length] }}
              >
                {/* Spine detail */}
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-black/20" />

                {/* Lock badge for fully paid */}
                {book.bookType === 'fully-paid' && (
                  <div className="absolute top-2 right-2 bg-ink-900/80 backdrop-blur-sm rounded-lg p-1.5">
                    <Lock size={12} className="text-white" />
                  </div>
                )}

                {/* Free preview badge */}
                {book.bookType === 'free-preview' && (
                  <div className="absolute top-2 left-3 bg-amber-500 rounded-md px-2 py-0.5 text-white text-[10px] font-bold">
                    {book.freePageCount} free
                  </div>
                )}

                {/* Progress bar */}
                {book.progress > 0 && (
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/20">
                    <div className="h-full bg-amber-400" style={{ width: `${book.progress}%` }} />
                  </div>
                )}

                {/* Title overlay */}
                <div className="absolute inset-0 flex flex-col justify-end p-3 bg-black/30">
                  <p className="text-white font-bold text-sm leading-tight line-clamp-2 font-serif">{book.title}</p>
                </div>

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-amber-500/0 group-hover:bg-amber-500/10 flex items-center justify-center transition-all">
                  <div className="opacity-0 group-hover:opacity-100 transition-all bg-white rounded-full p-3 shadow-lg">
                    <BookOpen size={20} className="text-ink-900" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-ink-900 text-sm leading-snug group-hover:text-amber-600 transition-colors line-clamp-2 mb-0.5">
                  {book.title}
                </h3>
                <p className="text-xs text-ink-400">{book.author}</p>
                <div className="flex items-center gap-1 mt-1.5">
                  <Star size={11} className="text-amber-500 fill-amber-500" />
                  <span className="text-xs text-ink-500">{book.rating}</span>
                  <span className="text-ink-200 mx-1">·</span>
                  <span className="text-xs text-ink-400">{book.pages}p</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <BookOpen size={40} className="text-ink-200 mx-auto mb-4" />
            <p className="text-ink-400 font-medium">No books match your search</p>
            <p className="text-ink-300 text-sm mt-1">Try a different keyword or category</p>
          </div>
        )}
      </section>
    </div>
  );
}
