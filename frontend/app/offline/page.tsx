'use client';
import { WifiOff, BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-8">
      <div className="text-center max-w-sm">
        <div className="w-20 h-20 bg-ink-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <WifiOff size={36} className="text-ink-400" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-ink-900 mb-3">You're offline</h1>
        <p className="text-ink-400 text-sm mb-8">
          No internet connection. You can still read any books you've cached for offline reading.
        </p>
        <Link href="/library" className="btn-primary inline-flex items-center gap-2">
          <BookOpen size={16} />
          Go to my library
        </Link>
      </div>
    </div>
  );
}
