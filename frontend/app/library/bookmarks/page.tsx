'use client';
import { useState } from 'react';
import { Bookmark, BookOpen, Trash2, ExternalLink } from 'lucide-react';
import Link from 'next/link';

const MOCK_BOOKMARKS = [
  { _id: '1', bookTitle: 'The Art of Thinking Clearly', author: 'Rolf Dobelli', page: 42, chapter: 'The Survivorship Bias', label: 'Key concept about selective data', createdAt: '2024-01-20', bookId: '1', coverColor: '#2D3748' },
  { _id: '2', bookTitle: 'Atomic Habits', author: 'James Clear', page: 17, chapter: 'The Surprising Power of Tiny Habits', label: 'The 1% rule', createdAt: '2024-01-19', bookId: '2', coverColor: '#744210' },
  { _id: '3', bookTitle: 'Sapiens', author: 'Yuval Noah Harari', page: 128, chapter: 'History\'s Biggest Fraud', label: 'Agricultural revolution paradox', createdAt: '2024-01-18', bookId: '4', coverColor: '#1A365D' },
  { _id: '4', bookTitle: 'The Art of Thinking Clearly', author: 'Rolf Dobelli', page: 88, chapter: 'The Swimmer\'s Body Illusion', label: 'Selection bias in advertising', createdAt: '2024-01-17', bookId: '1', coverColor: '#2D3748' },
];

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState(MOCK_BOOKMARKS);

  const removeBookmark = (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b._id !== id));
  };

  const grouped = bookmarks.reduce<Record<string, typeof bookmarks>>((acc, bm) => {
    if (!acc[bm.bookId]) acc[bm.bookId] = [];
    acc[bm.bookId].push(bm);
    return acc;
  }, {});

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="page-header">
        <h1 className="page-title">Bookmarks</h1>
        <p className="page-subtitle">{bookmarks.length} saved bookmarks across {Object.keys(grouped).length} books</p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="text-center py-20">
          <Bookmark size={40} className="text-ink-200 mx-auto mb-4" />
          <p className="text-ink-400 font-medium">No bookmarks yet</p>
          <p className="text-ink-300 text-sm mt-1">Tap the bookmark icon while reading to save your place</p>
          <Link href="/library" className="btn-primary inline-flex mt-6">Browse library</Link>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([bookId, bms]) => (
            <div key={bookId}>
              {/* Book header */}
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-10 h-14 rounded-lg flex-shrink-0"
                  style={{ backgroundColor: bms[0].coverColor }}
                />
                <div>
                  <h3 className="font-bold text-ink-900 font-serif">{bms[0].bookTitle}</h3>
                  <p className="text-sm text-ink-400">{bms[0].author}</p>
                </div>
                <Link
                  href={`/reader/${bookId}`}
                  className="ml-auto flex items-center gap-1.5 text-sm text-amber-600 font-medium hover:underline"
                >
                  <BookOpen size={15} />
                  Open
                </Link>
              </div>

              {/* Bookmarks list */}
              <div className="space-y-3 pl-13">
                {bms.map((bm) => (
                  <div
                    key={bm._id}
                    className="card p-4 flex items-start gap-4 hover:shadow-card-hover transition-all"
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                        <Bookmark size={15} className="text-amber-600 fill-amber-600" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-ink-800 text-sm">{bm.label || 'Unnamed bookmark'}</p>
                      <p className="text-xs text-ink-400 mt-0.5">
                        Page {bm.page} · {bm.chapter}
                      </p>
                      <p className="text-xs text-ink-300 mt-1">
                        {new Date(bm.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Link
                        href={`/reader/${bookId}?page=${bm.page}`}
                        className="p-2 rounded-lg hover:bg-ink-100 text-ink-400 hover:text-ink-700 transition-colors"
                      >
                        <ExternalLink size={15} />
                      </Link>
                      <button
                        onClick={() => removeBookmark(bm._id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-ink-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
