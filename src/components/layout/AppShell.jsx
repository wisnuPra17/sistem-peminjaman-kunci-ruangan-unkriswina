'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  KeyRound,
  LayoutDashboard,
  DoorOpen,
  FilePlus2,
  Clock,
  History,
  Users,
  ClipboardCheck,
  HandHelping,
  Undo2,
  FileBarChart2,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { logoutAction } from '@/actions/auth.actions';
import { labelPeran } from '@/lib/utils';

const USER_MENU = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/ruangan', label: 'Daftar Ruangan / Kunci', icon: DoorOpen },
  { href: '/peminjaman/ajukan', label: 'Ajukan Peminjaman', icon: FilePlus2 },
  { href: '/peminjaman/status', label: 'Status Peminjaman', icon: Clock },
  { href: '/riwayat', label: 'Riwayat Peminjaman', icon: History },
];

const ADMIN_MENU = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/pengguna', label: 'Manajemen Pengguna', icon: Users },
  { href: '/admin/ruangan', label: 'Manajemen Ruangan / Kunci', icon: DoorOpen },
  { href: '/admin/pengajuan', label: 'Pengajuan Peminjaman', icon: ClipboardCheck },
  { href: '/admin/penyerahan', label: 'Penyerahan Kunci', icon: HandHelping },
  { href: '/admin/pengembalian', label: 'Pengembalian Kunci', icon: Undo2 },
  { href: '/admin/riwayat', label: 'Riwayat Peminjaman', icon: History },
  { href: '/admin/laporan', label: 'Laporan Transaksi', icon: FileBarChart2 },
];

export default function AppShell({ user, children }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.accountType === 'ADMIN';
  const menuItems = isAdmin ? ADMIN_MENU : USER_MENU;
  const activeItem = menuItems.find((item) => pathname === item.href) || menuItems[0];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-brand-dark text-white">
      {/* Brand Header */}
      <div className="px-5 py-6 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-primary flex items-center justify-center shadow-md border border-white/15">
            <KeyRound className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight leading-tight">SIM-KUNCI</p>
            <p className="text-[11px] text-purple-200 leading-tight mt-0.5">Ukriswina Sumba</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-purple-200 hover:bg-white/10"
          aria-label="Tutup menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role Indicator */}
      <div className="px-4 pt-4 pb-2">
        <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/10 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-purple-300 shrink-0" />
          <span className="text-xs font-medium text-purple-100 truncate">
            {labelPeran(user?.peran)}
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-brand-primary text-white shadow-sm'
                  : 'text-purple-100/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-white/10">
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium text-purple-100 bg-white/10 hover:bg-red-600 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] h-full z-10">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-ink-primary hover:bg-slate-50"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 text-xs sm:text-sm text-ink-secondary truncate">
              <span className="hidden sm:inline font-medium text-brand-primary">
                Ukriswina Sumba
              </span>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-slate-400" />
              <span className="font-semibold text-ink-primary truncate">
                {activeItem?.label || 'Sistem Peminjaman Kunci'}
              </span>
            </div>
          </div>

          {/* User Profile Pill */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-ink-primary leading-tight">{user?.nama}</p>
              <p className="text-xs text-ink-secondary mt-0.5">@{user?.username}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-brand-light text-brand-primary font-bold text-sm flex items-center justify-center border border-purple-200">
              {user?.nama?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
