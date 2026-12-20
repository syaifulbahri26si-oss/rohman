import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import {
  addDays,
  formatIndonesianDate,
  formatIndonesianLongDate,
  formatIndonesianMonthYear,
  getDayShortName,
  getMonthMatrix,
  getPriorityColorClasses,
  getWeekDates,
  parseISODate,
  toISODate,
} from '../../lib/dateUtils';
import { Task } from '../../types/campus';
import { ActionButton } from '../common/ActionButton';

type CalendarMode = 'month' | 'week' | 'day';

const WEEKDAYS_HEADER = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function CalendarView() {
  const { tasks, openDetailTask, openCreateTaskModal, updateTaskStatus } =
    useCampus();

  const [mode, setMode] = useState<CalendarMode>('month');
  const [cursor, setCursor] = useState(() => new Date());
  const [selectedISO, setSelectedISO] = useState(() => toISODate(new Date()));

  const todayISO = toISODate(new Date());

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks.forEach((t) => {
      const list = map.get(t.dueDate) || [];
      list.push(t);
      map.set(t.dueDate, list);
    });
    map.forEach((list) => list.sort((a, b) => a.dueTime.localeCompare(b.dueTime)));
    return map;
  }, [tasks]);

  const monthDays = useMemo(
    () => getMonthMatrix(cursor.getFullYear(), cursor.getMonth()),
    [cursor],
  );
  const weekDays = useMemo(() => getWeekDates(cursor), [cursor]);
  const selectedTasks = tasksByDate.get(selectedISO) || [];

  const handlePrev = () => {
    if (mode === 'month') {
      setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1));
    } else if (mode === 'week') {
      setCursor(addDays(cursor, -7));
    } else {
      const next = addDays(cursor, -1);
      setCursor(next);
      setSelectedISO(toISODate(next));
    }
  };

  const handleNext = () => {
    if (mode === 'month') {
      setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1));
    } else if (mode === 'week') {
      setCursor(addDays(cursor, 7));
    } else {
      const next = addDays(cursor, 1);
      setCursor(next);
      setSelectedISO(toISODate(next));
    }
  };

  const handleToday = () => {
    const now = new Date();
    setCursor(now);
    setSelectedISO(toISODate(now));
  };

  const periodTitle = useMemo(() => {
    if (mode === 'month') return formatIndonesianMonthYear(cursor);
    if (mode === 'week') {
      const start = weekDays[0];
      const end = weekDays[6];
      return `${formatIndonesianDate(toISODate(start))} – ${formatIndonesianDate(toISODate(end))}`;
    }
    return formatIndonesianLongDate(cursor);
  }, [mode, cursor, weekDays]);

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Header Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Kalender Akademik
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Klik tanggal mana saja untuk melihat atau menambahkan deadline tugas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Priority Legend */}
          <div className="hidden sm:flex items-center gap-3 mr-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              Tinggi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Sedang
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
              Rendah
            </span>
          </div>

          {/* Segmented View Toggle */}
          <div className="flex items-center rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
            {(
              [
                { id: 'month', label: 'Bulanan' },
                { id: 'week', label: 'Mingguan' },
                { id: 'day', label: 'Harian' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMode(opt.id);
                  if (opt.id === 'day') setCursor(parseISODate(selectedISO));
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  mode === opt.id
                    ? 'bg-white dark:bg-[#1a2947] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <ActionButton
            actionId="addTask"
            onClick={() => openCreateTaskModal({ dueDate: selectedISO })}
          />
        </div>
      </div>

      {/* Period Navigation Bar */}
      <div className="flex items-center justify-between rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Sebelumnya"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Berikutnya"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <h2 className="ml-2 font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            {periodTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleToday}
          className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          Hari Ini
        </button>
      </div>

      {/* Main Calendar Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className={mode === 'day' ? 'xl:col-span-12' : 'xl:col-span-8'}>
          {mode === 'month' && (
            <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
              <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
                {WEEKDAYS_HEADER.map((d) => (
                  <div
                    key={d}
                    className="py-2.5 text-center text-xs font-semibold text-slate-500 dark:text-slate-400"
                  >
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {monthDays.map((dateObj, idx) => {
                  const iso = toISODate(dateObj);
                  const isCurrentMonth = dateObj.getMonth() === cursor.getMonth();
                  const isToday = iso === todayISO;
                  const isSelected = iso === selectedISO;
                  const dayTasks = tasksByDate.get(iso) || [];

                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelectedISO(iso)}
                      className={`min-h-[86px] sm:min-h-[104px] p-1.5 sm:p-2 text-left flex flex-col border-b border-r border-slate-100 dark:border-slate-800/80 transition-colors cursor-pointer ${
                        idx % 7 === 6 ? 'border-r-0' : ''
                      } ${
                        isSelected
                          ? 'bg-indigo-50/75 dark:bg-indigo-950/35'
                          : isCurrentMonth
                            ? 'bg-white dark:bg-[#111c33] hover:bg-slate-50 dark:hover:bg-slate-800/40'
                            : 'bg-slate-50/50 dark:bg-slate-900/30 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs tabular-nums mb-1 ${
                          isToday
                            ? 'bg-[#0f2147] dark:bg-indigo-600 text-white font-bold'
                            : isSelected
                              ? 'text-indigo-700 dark:text-indigo-300 font-bold'
                              : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {dateObj.getDate()}
                      </span>
                      <div className="w-full space-y-1">
                        {dayTasks.slice(0, 2).map((task) => {
                          const pCls = getPriorityColorClasses(task.priority);
                          return (
                            <div
                              key={task.id}
                              className={`truncate rounded-md border px-1.5 py-0.5 text-[10px] font-medium leading-tight ${
                                task.status === 'Selesai'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900 line-through opacity-75'
                                  : pCls.calendarBg
                              }`}
                            >
                              {task.title}
                            </div>
                          );
                        })}
                        {dayTasks.length > 2 && (
                          <div className="text-[10px] font-mono text-slate-400 px-1">
                            +{dayTasks.length - 2} lagi
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {mode === 'week' && (
            <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800">
                {weekDays.map((dateObj) => {
                  const iso = toISODate(dateObj);
                  const isToday = iso === todayISO;
                  const isSelected = iso === selectedISO;
                  const dayTasks = tasksByDate.get(iso) || [];

                  return (
                    <div
                      key={iso}
                      onClick={() => setSelectedISO(iso)}
                      className={`min-h-[160px] md:min-h-[360px] p-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-50/50 dark:bg-indigo-950/25'
                          : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/30'
                      }`}
                    >
                      <div className="flex items-center justify-between md:flex-col md:items-start mb-3">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {getDayShortName(dateObj.getDay())}
                        </span>
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-full font-mono text-sm font-semibold tabular-nums md:mt-1 ${
                            isToday
                              ? 'bg-[#0f2147] dark:bg-indigo-600 text-white'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {dateObj.getDate()}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {dayTasks.length === 0 ? (
                          <p className="text-[11px] text-slate-400 italic">Kosong</p>
                        ) : (
                          dayTasks.map((task) => {
                            const pCls = getPriorityColorClasses(task.priority);
                            return (
                              <button
                                key={task.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openDetailTask(task);
                                }}
                                className={`w-full rounded-lg border p-2 text-left transition-transform hover:scale-[1.01] cursor-pointer ${
                                  task.status === 'Selesai'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900 opacity-75'
                                    : pCls.calendarBg
                                }`}
                              >
                                <p
                                  className={`text-xs font-semibold leading-snug line-clamp-2 ${
                                    task.status === 'Selesai' ? 'line-through' : ''
                                  }`}
                                >
                                  {task.title}
                                </p>
                                <p className="mt-1 font-mono text-[10px] opacity-80">
                                  {task.dueTime}
                                </p>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {mode === 'day' && (
            <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-6">
              <div className="flex items-center justify-between mb-5 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Jadwal Tugas Harian
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {formatIndonesianLongDate(parseISODate(selectedISO))}
                  </h3>
                </div>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {selectedTasks.length} tugas
                </span>
              </div>

              {selectedTasks.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Tidak ada deadline pada tanggal ini
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Gunakan waktu luang untuk mencicil tugas minggu depan atau tambahkan agenda baru.
                  </p>
                  <button
                    type="button"
                    onClick={() => openCreateTaskModal({ dueDate: selectedISO })}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0f2147] dark:bg-indigo-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Tugas di Tanggal Ini
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedTasks.map((task) => {
                    const pCls = getPriorityColorClasses(task.priority);
                    const isDone = task.status === 'Selesai';
                    return (
                      <div
                        key={task.id}
                        className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateTaskStatus(
                                task.id,
                                isDone ? 'Belum Dikerjakan' : 'Selesai',
                              )
                            }
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 cursor-pointer transition-colors ${
                              isDone
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500 text-transparent hover:text-emerald-500'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openDetailTask(task)}
                            className="min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <p
                              className={`text-sm font-semibold truncate ${
                                isDone
                                  ? 'line-through text-slate-400'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {task.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              {task.courseName} ·{' '}
                              <span className={pCls.text}>Prioritas {task.priority}</span> ·{' '}
                              {task.status}
                            </p>
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 sm:ml-auto">
                          <Clock className="h-3.5 w-3.5" />
                          {task.dueTime}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side Panel for Selected Day (Month & Week modes) */}
        {mode !== 'day' && (
          <aside className="xl:col-span-4 rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Daftar Tugas Terpilih
                </p>
                <h3 className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
                  {formatIndonesianDate(selectedISO)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => openCreateTaskModal({ dueDate: selectedISO })}
                className="rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 p-2 text-slate-600 dark:text-slate-200 cursor-pointer"
                title="Tambah tugas di tanggal ini"
                aria-label="Tambah tugas di tanggal ini"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {selectedTasks.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Tidak ada tugas pada tanggal ini
                </p>
                <p className="mt-1 text-xs text-slate-400 max-w-[220px]">
                  Klik tombol + di atas untuk menjadwalkan deadline baru.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5 flex-1 overflow-y-auto max-h-[420px]">
                {selectedTasks.map((task) => {
                  const pCls = getPriorityColorClasses(task.priority);
                  const isDone = task.status === 'Selesai';
                  return (
                    <div
                      key={task.id}
                      className="rounded-xl border border-slate-200/70 dark:border-slate-800 p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2 text-[11px]">
                        <span className={`font-semibold ${pCls.text}`}>
                          Prioritas {task.priority}
                        </span>
                        <span className="font-mono tabular-nums text-slate-400">
                          {task.dueTime}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openDetailTask(task)}
                        className="mt-1.5 text-left w-full cursor-pointer"
                      >
                        <p
                          className={`text-sm font-semibold leading-snug ${
                            isDone
                              ? 'line-through text-slate-400'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                          {task.courseName} · {task.status}
                        </p>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
