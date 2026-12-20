import React from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Cloud,
  GraduationCap,
  HardDrive,
  LayoutDashboard,
  Settings,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { NavPage } from '../../types/campus';
import { ActionButton } from '../common/ActionButton';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavPage; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Daftar Tugas', icon: CheckSquare },
  { id: 'calendar', label: 'Kalender', icon: CalendarDays },
  { id: 'courses', label: 'Mata Kuliah', icon: BookOpen },
  { id: 'stats', label: 'Statistik', icon: BarChart3 },
  { id: 'buttons', label: 'Kustomisasi Tombol', icon: SlidersHorizontal },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
];

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const {
    activePage,
    setActivePage,
    tasks,
    openCreateTaskModal,
    isCloudSynced,
    loginWithGoogle,
    syncBusy,
  } = useCampus();

  const pendingCount = tasks.filter((t) => t.status !== 'Selesai').length;

  const handleSelect = (page: NavPage) => {
    setActivePage(page);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0f2147] dark:bg-[#0c162b] text-slate-100">
      {/* Brand Wordmark */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left cursor-pointer"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
            CampusTask
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Quick Action */}
      <div className="px-4 pt-5 pb-3">
        <ActionButton
          actionId="addTask"
          fullWidth
          onClick={() => {
            openCreateTaskModal();
            onCloseMobile();
          }}
          className="shadow-sm"
        />
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 px-3 py-2 overflow-y-auto" aria-label="Menu Utama">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activePage === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelect(id)}
              className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-white/12 text-white'
                  : 'text-slate-300 hover:bg-white/8 hover:text-white'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    isActive
                      ? 'text-sky-300'
                      : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span>{label}</span>
              </span>
              {id === 'tasks' && pendingCount > 0 && (
                <span className="font-mono text-xs tabular-nums text-sky-300">
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Storage / Sync Footer */}
      <div className="p-4 border-t border-white/10">
        {isCloudSynced ? (
          <div className="rounded-xl bg-white/8 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
              <Cloud className="h-4 w-4 shrink-0" />
              <span>Sinkronisasi Cloud Aktif</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-300/90">
              Semua tugas & jadwal tersimpan aman di akun Google Anda.
            </p>
          </div>
        ) : (
          <div className="rounded-xl bg-white/8 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
              <HardDrive className="h-4 w-4 shrink-0 text-sky-300" />
              <span>Mode Lokal</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-300/90">
              Masuk dengan Google untuk sinkronisasi lintas perangkat.
            </p>
            <button
              type="button"
              onClick={loginWithGoogle}
              disabled={syncBusy}
              className="mt-2.5 w-full rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#0f2147] hover:bg-slate-100 transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {syncBusy ? 'Menghubungkan...' : 'Masuk dengan Google'}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-slate-200/80 dark:border-slate-800/80">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[82vw] shadow-2xl animate-page-enter">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
