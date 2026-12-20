import { useEffect, useRef, useState } from 'react';
import {
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { DEFAULT_AVATAR_URL, NavPage } from '../../types/campus';
import { NotificationCenter } from '../common/NotificationCenter';
import { ActionButton } from '../common/ActionButton';
import { PWAInstallButton } from '../common/PWAInstallButton';

interface NavbarProps {
  onOpenMobileMenu: () => void;
}

const PAGE_TITLES: Record<NavPage, string> = {
  dashboard: 'Dashboard',
  tasks: 'Daftar Tugas',
  calendar: 'Kalender Akademik',
  courses: 'Mata Kuliah',
  stats: 'Statistik Akademik',
  settings: 'Profil & Pengaturan',
  buttons: 'Kustomisasi Tombol',
};

export function Navbar({ onOpenMobileMenu }: NavbarProps) {
  const {
    activePage,
    setActivePage,
    globalSearch,
    setGlobalSearch,
    navigateToTasksWithFilter,
    unreadNotificationCount,
    theme,
    toggleTheme,
    profile,
    tasks,
    openDetailTask,
  } = useCampus();

  const [notifOpen, setNotifOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAvatarError(false);
  }, [profile.photoURL]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchMatches =
    globalSearch.trim().length > 0
      ? tasks
          .filter((t) => {
            const q = globalSearch.toLowerCase();
            return (
              t.title.toLowerCase().includes(q) ||
              t.courseName.toLowerCase().includes(q) ||
              t.lecturer.toLowerCase().includes(q)
            );
          })
          .slice(0, 5)
      : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      navigateToTasksWithFilter({ search: globalSearch.trim() });
      setSearchFocused(false);
    }
  };

  const initials = profile.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-[#0d172c]/95 backdrop-blur-md px-4 sm:px-6">
      {/* Left: Mobile Menu + Current Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden cursor-pointer shrink-0"
          aria-label="Buka menu navigasi"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
          {PAGE_TITLES[activePage]}
        </h2>
      </div>

      {/* Center: Global Search */}
      <div ref={searchRef} className="relative hidden md:block flex-1 max-w-md">
        <form onSubmit={handleSearchSubmit}>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            placeholder="Cari tugas, mata kuliah, atau dosen..."
            aria-label="Cari tugas kuliah"
            className="w-full rounded-xl bg-slate-100/90 dark:bg-slate-900/90 border border-transparent focus:border-indigo-500/60 focus:bg-white dark:focus:bg-[#111c33] pl-10 pr-9 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none transition-all"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => setGlobalSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              aria-label="Hapus pencarian"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>

        {/* Live Search Quick Results */}
        {searchFocused && globalSearch.trim().length > 0 && (
          <div className="absolute left-0 right-0 top-12 z-50 rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden animate-modal-enter">
            {searchMatches.length === 0 ? (
              <div className="px-4 py-5 text-center text-xs text-slate-500 dark:text-slate-400">
                Tidak ada tugas yang cocok dengan &ldquo;{globalSearch}&rdquo;
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {searchMatches.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => {
                      openDetailTask(task);
                      setSearchFocused(false);
                    }}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {task.title}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {task.courseName} · {task.status}
                      </p>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                      {task.dueDate}
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    navigateToTasksWithFilter({ search: globalSearch.trim() });
                    setSearchFocused(false);
                  }}
                  className="w-full px-4 py-2.5 text-center text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30 transition-colors cursor-pointer"
                >
                  Lihat semua hasil di Daftar Tugas
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Theme, Notifications, Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <div className="hidden sm:block">
          <PWAInstallButton compact />
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          title={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
          aria-label="Ubah tema"
        >
          {theme === 'dark' ? (
            <Sun className="h-[18px] w-[18px]" />
          ) : (
            <Moon className="h-[18px] w-[18px]" />
          )}
        </button>

        <div ref={notifRef} className="relative">
          <ActionButton
            actionId="notification"
            iconOnly
            badgeCount={unreadNotificationCount}
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Buka pusat notifikasi"
            aria-expanded={notifOpen}
          />
          <NotificationCenter
            open={notifOpen}
            onClose={() => setNotifOpen(false)}
          />
        </div>

        <button
          type="button"
          onClick={() => setActivePage('settings')}
          className="ml-1 flex items-center gap-2.5 rounded-xl p-1 pr-2 sm:pr-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Buka profil dan pengaturan"
        >
          {avatarError ? (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0f2147] dark:bg-indigo-600 text-xs font-bold text-white shrink-0">
              {initials || 'M'}
            </div>
          ) : (
            <img
              src={profile.photoURL || DEFAULT_AVATAR_URL}
              alt={profile.name}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="h-8 w-8 rounded-full object-cover bg-slate-200 dark:bg-slate-700 shrink-0"
            />
          )}
          <div className="hidden sm:block text-left min-w-0 max-w-[140px]">
            <p className="truncate text-xs font-semibold text-slate-900 dark:text-white leading-tight">
              {profile.name}
            </p>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
              Semester {profile.semester}
            </p>
          </div>
        </button>
      </div>
    </header>
  );
}
