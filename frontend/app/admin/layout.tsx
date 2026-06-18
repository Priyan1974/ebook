'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpen, LayoutDashboard, Library, Users, CreditCard,
  Settings, LogOut, Menu, X, BarChart3, Upload, ShieldCheck
} from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import toast from 'react-hot-toast';

const adminNav = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/books', label: 'Books', icon: Library },
  { href: '/admin/students', label: 'Students', icon: Users },
  { href: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/audit-logs', label: 'Audit Logs', icon: ShieldCheck },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearAuth } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    clearAuth();
    toast.success('Signed out');
    router.push('/auth/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-ink-100">
        <div className="w-9 h-9 bg-ink-900 rounded-xl flex items-center justify-center flex-shrink-0">
          <BookOpen size={18} className="text-amber-400" />
        </div>
        <div>
          <span className="font-serif font-bold text-ink-900 block leading-tight">Ebook</span>
          <span className="text-[10px] text-ink-400 font-medium uppercase tracking-wide">Admin Portal</span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1">
        {adminNav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`sidebar-link ${pathname === href ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>

      <div className="px-3 pb-6 border-t border-ink-100 pt-4">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-8 h-8 bg-ink-900 rounded-full flex items-center justify-center text-sm font-bold text-amber-400">
            A
          </div>
          <div>
            <p className="text-sm font-semibold text-ink-800">Admin</p>
            <p className="text-xs text-ink-400">admin@folio.com</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-red-500 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-canvas overflow-hidden">
      <aside className="hidden lg:flex flex-col w-64 bg-paper border-r border-ink-100 flex-shrink-0">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/40" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-paper flex flex-col shadow-modal">
            <button onClick={() => setSidebarOpen(false)} className="absolute right-4 top-4 p-1 text-ink-400 hover:text-ink-700">
              <X size={20} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-paper border-b border-ink-100 px-6 py-4 flex items-center gap-4 flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-ink-500 -ml-2">
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <span className="badge badge-info">Admin</span>
            <div className="w-8 h-8 bg-ink-900 rounded-full flex items-center justify-center text-xs font-bold text-amber-400">A</div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
