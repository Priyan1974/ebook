'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ChevronLeft, ChevronRight, ArrowLeft, Bookmark, BookmarkCheck,
  Sun, Moon, AlignLeft, Settings, Highlighter, List, X, Menu,
  ZoomIn, ZoomOut, CreditCard
} from 'lucide-react';
import Link from 'next/link';

type Theme = 'day' | 'night' | 'sepia';
type FontFamily = 'serif' | 'sans' | 'mono';

const MOCK_BOOK = {
  _id: '1',
  title: 'The Art of Thinking Clearly',
  author: 'Rolf Dobelli',
  bookType: 'free-preview',
  freePageCount: 20,
  currentPage: 12,
  totalPages: 384,
  chapters: [
    { id: 'ch1', title: 'Introduction', page: 1 },
    { id: 'ch2', title: 'The Survivorship Bias', page: 15 },
    { id: 'ch3', title: 'The Swimmer\'s Body Illusion', page: 28 },
    { id: 'ch4', title: 'The Clustering Illusion', page: 40 },
    { id: 'ch5', title: 'Social Proof', page: 55 },
  ],
};

const THEME_STYLES: Record<Theme, { bg: string; text: string; ui: string; border: string }> = {
  day: { bg: 'bg-white', text: 'text-ink-900', ui: 'bg-paper', border: 'border-ink-100' },
  night: { bg: 'bg-ink-950', text: 'text-ink-100', ui: 'bg-ink-900', border: 'border-ink-800' },
  sepia: { bg: 'bg-amber-50', text: 'text-ink-800', ui: 'bg-amber-100/50', border: 'border-amber-200' },
};

export default function ReaderPage() {
  const params = useParams();
  const router = useRouter();
  const [theme, setTheme] = useState<Theme>('day');
  const [fontSize, setFontSize] = useState(18);
  const [fontFamily, setFontFamily] = useState<FontFamily>('serif');
  const [lineHeight, setLineHeight] = useState(1.8);
  const [currentPage, setCurrentPage] = useState(12);
  const [showSettings, setShowSettings] = useState(false);
  const [showTOC, setShowTOC] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showToolbar, setShowToolbar] = useState(true);
  const [freeRemaining, setFreeRemaining] = useState(8);
  const t = THEME_STYLES[theme];

  const totalPages = MOCK_BOOK.totalPages;
  const progress = Math.round((currentPage / totalPages) * 100);

  const goNext = () => {
    if (currentPage >= MOCK_BOOK.freePageCount && MOCK_BOOK.bookType === 'free-preview') {
      setShowPaywall(true);
      return;
    }
    setCurrentPage((p) => Math.min(p + 1, totalPages));
    setFreeRemaining((r) => Math.max(0, r - 1));
  };
  const goPrev = () => setCurrentPage((p) => Math.max(p - 1, 1));

  const fontFamilyMap = {
    serif: "'Lora', Georgia, serif",
    sans: "'Inter', system-ui, sans-serif",
    mono: "'JetBrains Mono', monospace",
  };

  useEffect(() => {
    const timer = setTimeout(() => setShowToolbar(false), 3000);
    return () => clearTimeout(timer);
  }, [showToolbar]);

  if (showPaywall) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-8 ${t.bg}`}>
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 bg-amber-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <CreditCard size={36} className="text-amber-600" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-ink-900 mb-3">
            You've reached the free preview limit
          </h2>
          <p className="text-ink-500 text-sm mb-2">
            You've read <strong>20 of 20 free pages</strong> of <em>{MOCK_BOOK.title}</em>.
          </p>
          <p className="text-ink-400 text-sm mb-8">
            Purchase this book or subscribe to continue reading.
          </p>

          <div className="space-y-3 mb-6">
            <button className="btn-primary w-full py-3 text-base">
              Buy this book — ₹299
            </button>
            <Link href="/subscription" className="btn-secondary w-full py-3 text-base flex items-center justify-center">
              View subscription plans
            </Link>
          </div>

          <p className="text-xs text-ink-400">
            Your bookmarks and highlights are saved and will be accessible after purchase.
          </p>

          <button
            onClick={() => { setShowPaywall(false); setCurrentPage(1); }}
            className="btn-ghost mt-6 text-ink-400"
          >
            ← Back to library
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${t.bg} ${t.text} transition-colors duration-300 relative select-none`}
      onClick={() => setShowToolbar(true)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top toolbar */}
      <div className={`fixed top-0 left-0 right-0 z-30 ${t.ui} border-b ${t.border} px-4 py-3 flex items-center justify-between transition-all duration-300 ${showToolbar ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full'}`}>
        <div className="flex items-center gap-3">
          <Link href="/library" className="p-2 rounded-lg hover:bg-black/10 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <p className="font-semibold text-sm font-serif leading-tight">{MOCK_BOOK.title}</p>
            <p className="text-xs opacity-60">{MOCK_BOOK.author}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {MOCK_BOOK.bookType === 'free-preview' && (
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-medium mr-2">
              {freeRemaining} free pages left
            </span>
          )}
          <button
            onClick={() => setIsBookmarked(!isBookmarked)}
            className="p-2 rounded-lg hover:bg-black/10 transition-colors"
          >
            {isBookmarked ? <BookmarkCheck size={18} className="text-amber-500" /> : <Bookmark size={18} />}
          </button>
          <button
            onClick={() => { setShowTOC(!showTOC); setShowSettings(false); }}
            className="p-2 rounded-lg hover:bg-black/10 transition-colors"
          >
            <List size={18} />
          </button>
          <button
            onClick={() => { setShowSettings(!showSettings); setShowTOC(false); }}
            className="p-2 rounded-lg hover:bg-black/10 transition-colors"
          >
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="fixed top-0 left-0 right-0 z-40 h-0.5 bg-black/10">
        <div className="h-full bg-amber-500 transition-all" style={{ width: `${progress}%` }} />
      </div>

      {/* TOC Panel */}
      {showTOC && (
        <div className={`fixed right-0 top-0 bottom-0 w-72 ${t.ui} border-l ${t.border} z-20 flex flex-col shadow-modal`}>
          <div className={`flex items-center justify-between px-5 py-4 border-b ${t.border}`}>
            <h3 className="font-semibold text-sm">Table of Contents</h3>
            <button onClick={() => setShowTOC(false)}><X size={18} /></button>
          </div>
          <div className="flex-1 overflow-y-auto py-3">
            {MOCK_BOOK.chapters.map((ch) => (
              <button
                key={ch.id}
                onClick={() => { setCurrentPage(ch.page); setShowTOC(false); }}
                className={`w-full text-left px-5 py-3 text-sm hover:bg-black/10 transition-colors ${currentPage >= ch.page ? 'text-amber-600 font-medium' : 'opacity-70'}`}
              >
                {ch.title}
                <span className="block text-xs opacity-50 mt-0.5">Page {ch.page}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && (
        <div className={`fixed right-0 top-0 bottom-0 w-72 ${t.ui} border-l ${t.border} z-20 flex flex-col shadow-modal`}>
          <div className={`flex items-center justify-between px-5 py-4 border-b ${t.border}`}>
            <h3 className="font-semibold text-sm">Reading settings</h3>
            <button onClick={() => setShowSettings(false)}><X size={18} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {/* Theme */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide opacity-50 mb-3">Theme</p>
              <div className="flex gap-2">
                {(['day', 'sepia', 'night'] as Theme[]).map((th) => (
                  <button
                    key={th}
                    onClick={() => setTheme(th)}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium border-2 transition-all ${
                      theme === th ? 'border-amber-500' : `border-transparent ${THEME_STYLES[th].bg}`
                    } ${THEME_STYLES[th].text} ${THEME_STYLES[th].bg}`}
                  >
                    {th === 'day' ? '☀️' : th === 'sepia' ? '📜' : '🌙'}
                    <span className="block text-xs mt-0.5 capitalize">{th}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Font size */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide opacity-50 mb-3">Font size</p>
              <div className="flex items-center gap-4">
                <button onClick={() => setFontSize((s) => Math.max(12, s - 2))} className="p-2 rounded-lg bg-black/10">
                  <ZoomOut size={16} />
                </button>
                <span className="flex-1 text-center font-medium">{fontSize}px</span>
                <button onClick={() => setFontSize((s) => Math.min(28, s + 2))} className="p-2 rounded-lg bg-black/10">
                  <ZoomIn size={16} />
                </button>
              </div>
            </div>

            {/* Font family */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide opacity-50 mb-3">Typeface</p>
              <div className="space-y-2">
                {(['serif', 'sans', 'mono'] as FontFamily[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFontFamily(f)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-sm border-2 transition-all ${fontFamily === f ? 'border-amber-500 bg-amber-500/10' : 'border-transparent bg-black/5'}`}
                    style={{ fontFamily: fontFamilyMap[f] }}
                  >
                    {f === 'serif' ? 'Lora — Classic serif' : f === 'sans' ? 'Inter — Modern sans' : 'Mono — Code style'}
                  </button>
                ))}
              </div>
            </div>

            {/* Line height */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide opacity-50 mb-3">Line spacing — {lineHeight}×</p>
              <input
                type="range"
                min="1.4"
                max="2.4"
                step="0.1"
                value={lineHeight}
                onChange={(e) => setLineHeight(parseFloat(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Reading content */}
      <div className="pt-16 pb-20 px-6 flex justify-center min-h-screen">
        <div
          className="w-full max-w-2xl"
          style={{
            fontSize: `${fontSize}px`,
            fontFamily: fontFamilyMap[fontFamily],
            lineHeight,
          }}
        >
          <div className="py-12">
            <p className="text-xs uppercase tracking-widest opacity-40 mb-8">Chapter 2 — The Survivorship Bias</p>
            <h1 className="text-3xl font-bold mb-8 font-serif leading-tight">Why You Never Hear from the Truly Failed</h1>
            <p className="mb-5 opacity-90">
              Hundreds of writers, musicians, and entrepreneurs have a similar story: years of rejection, poverty, and self-doubt followed by sudden success. What you do not hear about are the thousands more who endured exactly the same hardships and never made it.
            </p>
            <p className="mb-5 opacity-90">
              This is the survivorship bias: focusing on those who "survived" some selection process while overlooking those who didn't—typically because the failures are invisible, while the successes are paraded in front of us.
            </p>
            <p className="mb-5 opacity-90">
              In World War II, the statistician Abraham Wald was asked to analyze damage patterns on returning planes to determine where to add more armor. The Allied forces noticed that the returning planes had bullet holes concentrated in the fuselage and wings. The natural conclusion was to reinforce these areas.
            </p>
            <p className="mb-5 opacity-90">
              Wald, however, pointed out that the data only showed returning planes. The planes that never returned—those shot down—were the ones that had been hit in the engine and cockpit. The holes on the returning planes actually showed where a plane <em>could</em> take damage and still fly home.
            </p>
            <p className="mb-5 opacity-90">
              The lesson is this: we systematically overestimate our chances of success. Our environment is swimming in success stories, while the many more failures remain invisible to us. We learn from the visible winners and draw false conclusions.
            </p>
            <blockquote className="border-l-4 border-amber-500 pl-6 my-8 italic opacity-80">
              "Beware the survivorship bias. The graveyard of the unsuccessful is silent. The lucky survivors are the ones who shout the loudest."
            </blockquote>
            <p className="mb-5 opacity-90">
              Next time you read a business book by a successful CEO, remember: for every such CEO, there are thousands who followed the same strategy and failed. You just don't hear from them because they didn't write a bestseller.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom navigation */}
      <div className={`fixed bottom-0 left-0 right-0 z-30 ${t.ui} border-t ${t.border} px-6 py-4 flex items-center justify-between transition-all duration-300 ${showToolbar ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-full'}`}>
        <button
          onClick={goPrev}
          disabled={currentPage <= 1}
          className="flex items-center gap-2 text-sm font-medium disabled:opacity-30 hover:opacity-70 transition-opacity"
        >
          <ChevronLeft size={18} />
          Previous
        </button>

        <div className="flex flex-col items-center">
          <p className="text-xs opacity-50">{currentPage} / {totalPages}</p>
          <p className="text-xs font-medium mt-0.5">{progress}%</p>
        </div>

        <button
          onClick={goNext}
          disabled={currentPage >= totalPages}
          className="flex items-center gap-2 text-sm font-medium disabled:opacity-30 hover:opacity-70 transition-opacity"
        >
          Next
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Watermark overlay */}
      <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden opacity-[0.04]">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="absolute text-xs font-mono text-ink-900 whitespace-nowrap"
            style={{
              transform: `rotate(-30deg)`,
              top: `${(i * 150) % 100}%`,
              left: `${(i * 120) % 80}%`,
            }}
          >
            student@folio.com · ID: STU-0001
          </div>
        ))}
      </div>
    </div>
  );
}
