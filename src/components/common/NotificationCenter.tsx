import { Bell, CheckCheck, Clock, AlertCircle, X } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { formatIndonesianDate } from '../../lib/dateUtils';

interface NotificationCenterProps {
  open: boolean;
  onClose: () => void;
}

export function NotificationCenter({ open, onClose }: NotificationCenterProps) {
  const {
    notifications,
    unreadNotificationCount,
    dismissNotification,
    markAllNotificationsRead,
    tasks,
    openDetailTask,
    profile,
    setActivePage,
  } = useCampus();

  if (!open) return null;

  const handleOpenTask = (taskId: string, notifId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    dismissNotification(notifId);
    if (task) {
      openDetailTask(task);
    }
    onClose();
  };

  return (
    <div
      className="absolute right-0 top-12 z-50 w-[min(92vw,380px)] rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden animate-modal-enter"
      role="dialog"
      aria-label="Pusat Notifikasi"
    >
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Pengingat Deadline
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {unreadNotificationCount > 0
              ? `${unreadNotificationCount} pengingat belum dibaca`
              : 'Semua pengingat sudah dibaca'}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {unreadNotificationCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors cursor-pointer whitespace-nowrap"
              title="Tandai semua dibaca"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Baca semua
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
        {!profile.notificationsEnabled ? (
          <div className="p-6 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400">
              <Bell className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Notifikasi sedang nonaktif
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Aktifkan kembali pengingat otomatis melalui menu Pengaturan.
            </p>
            <button
              type="button"
              onClick={() => {
                setActivePage('settings');
                onClose();
              }}
              className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Buka Pengaturan
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <CheckCheck className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Tidak ada pengingat mendesak
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Semua tugas kuliah Anda masih aman atau sudah selesai.
            </p>
          </div>
        ) : (
          notifications.map((item) => {
            const isUrgent = item.urgency === 'overdue' || item.urgency === 'today';
            return (
              <div
                key={item.id}
                className={`group flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                  item.dismissed ? 'opacity-60' : ''
                }`}
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    isUrgent
                      ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400'
                      : 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {isUrgent ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    <Clock className="h-4 w-4" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenTask(item.taskId, item.id)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        isUrgent
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-400">
                      {formatIndonesianDate(item.dueDate)}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {item.taskTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-snug">
                    {item.courseName} · {item.message}
                  </p>
                </button>
                {!item.dismissed && (
                  <button
                    type="button"
                    onClick={() => dismissNotification(item.id)}
                    className="rounded-md p-1 text-slate-300 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-300 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                    title="Tandai dibaca"
                    aria-label="Tandai dibaca"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-slate-100 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900/40">
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Pengingat aktif: H-{profile.reminderDays.filter((d) => d > 0).join(', H-') || '0'} · {profile.reminderTime}
        </span>
        <button
          type="button"
          onClick={() => {
            setActivePage('settings');
            onClose();
          }}
          className="text-[11px] font-semibold text-[#0f2147] dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap"
        >
          Atur
        </button>
      </div>
    </div>
  );
}
