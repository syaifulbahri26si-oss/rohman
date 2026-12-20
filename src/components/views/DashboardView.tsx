import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ListTodo,
  Plus,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useCampus } from '../../context/CampusContext';
import {
  formatIndonesianDate,
  formatIndonesianLongDate,
  formatIndonesianMonthYear,
  formatIndonesianTime,
  getDaysUntilDue,
  getGreeting,
  getMonthMatrix,
  getPriorityColorClasses,
  getTaskUrgency,
  getUrgencyColorClasses,
  getUrgencyLabel,
  toISODate,
} from '../../lib/dateUtils';
import { HERO_BANNER_URL } from '../../types/campus';
import { ActionButton } from '../common/ActionButton';

const WEEKDAYS_SHORT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function DashboardView() {
  const {
    profile,
    tasks,
    courses,
    dataLoading,
    openCreateTaskModal,
    openDetailTask,
    updateTaskStatus,
    setActivePage,
    navigateToTasksWithFilter,
    seedSampleData,
  } = useCampus();

  const [now, setNow] = useState(() => new Date());
  const [calMonth, setCalMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));
  const [bannerError, setBannerError] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Selesai').length;
    const pending = total - completed;
    const inProgress = tasks.filter((t) => t.status === 'Sedang Dikerjakan').length;
    const notStarted = tasks.filter((t) => t.status === 'Belum Dikerjakan').length;
    const upcoming = tasks.filter((t) => {
      if (t.status === 'Selesai') return false;
      const d = getDaysUntilDue(t.dueDate, now);
      return d <= 3;
    }).length;
    const overdue = tasks.filter((t) => {
      if (t.status === 'Selesai') return false;
      return getDaysUntilDue(t.dueDate, now) < 0;
    }).length;
    const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      total,
      completed,
      pending,
      inProgress,
      notStarted,
      upcoming,
      overdue,
      completionPct,
    };
  }, [tasks, now]);

  const urgentTasks = useMemo(() => {
    return tasks
      .filter((t) => t.status !== 'Selesai')
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 5);
  }, [tasks]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, typeof tasks>();
    tasks.forEach((t) => {
      const list = map.get(t.dueDate) || [];
      list.push(t);
      map.set(t.dueDate, list);
    });
    return map;
  }, [tasks]);

  const calDays = useMemo(
    () => getMonthMatrix(calMonth.getFullYear(), calMonth.getMonth()),
    [calMonth],
  );
  const selectedDayTasks = tasksByDate.get(selectedDate) || [];
  const todayISO = toISODate(now);

  const chartData = useMemo(() => {
    if (stats.total === 0) {
      return [{ name: 'Belum Ada Tugas', value: 1, color: '#cbd5e1' }];
    }
    return [
      { name: 'Selesai', value: stats.completed, color: '#10b981' },
      { name: 'Sedang Dikerjakan', value: stats.inProgress, color: '#4f46e5' },
      { name: 'Belum Dikerjakan', value: stats.notStarted, color: '#94a3b8' },
    ].filter((d) => d.value > 0);
  }, [stats]);

  const firstName = profile.name.trim().split(/\s+/)[0] || 'Mahasiswa';

  if (dataLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-800/80" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800/80" />
          ))}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 h-80 rounded-2xl bg-slate-200 dark:bg-slate-800/80" />
          <div className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800/80" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0f2147] text-white border border-[#163063] shadow-sm">
        {!bannerError && (
          <img
            src={HERO_BANNER_URL}
            alt="Suasana meja belajar akademik"
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity pointer-events-none"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f2147] via-[#0f2147]/92 to-[#1d3b7a]/75 pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-5 p-6 sm:p-7 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-xs tabular-nums text-sky-300/95">
              {formatIndonesianLongDate(now)} · {formatIndonesianTime(now)}
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              {getGreeting(now)}, {firstName}!
            </h1>
            <p className="mt-1.5 text-sm text-slate-200/90 leading-relaxed">
              {stats.overdue > 0
                ? `Ada ${stats.overdue} tugas melewati deadline dan ${stats.pending} tugas masih aktif. Mari cicil satu per satu hari ini.`
                : stats.pending > 0
                  ? `Anda memiliki ${stats.pending} tugas aktif di ${courses.length} mata kuliah semester ini.`
                  : 'Semua tugas Anda sudah terselesaikan dengan baik. Tambahkan tugas baru jika ada jadwal berikutnya.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {tasks.length === 0 && courses.length === 0 && (
              <button
                type="button"
                onClick={seedSampleData}
                className="inline-flex items-center gap-2 rounded-xl bg-white/12 hover:bg-white/20 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Muat Data Contoh
              </button>
            )}
            <ActionButton
              actionId="addTask"
              onClick={() => openCreateTaskModal()}
              className="shadow-sm"
            />
          </div>
        </div>
      </section>

      {/* 4 KPI Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => navigateToTasksWithFilter({ status: 'all' })}
          className="group rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-5 text-left transition-all hover:border-indigo-300 dark:hover:border-indigo-700/70 hover:shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Tugas
            </span>
            <ListTodo className="h-4 w-4 text-navy-700 dark:text-sky-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tersebar di {courses.length} mata kuliah
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigateToTasksWithFilter({ status: 'active' })}
          className="group rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-5 text-left transition-all hover:border-indigo-300 dark:hover:border-indigo-700/70 hover:shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Belum Selesai
            </span>
            <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {stats.pending}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {stats.inProgress} sedang dikerjakan
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigateToTasksWithFilter({ status: 'Selesai' })}
          className="group rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-5 text-left transition-all hover:border-emerald-300 dark:hover:border-emerald-800/70 hover:shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Sudah Selesai
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {stats.completed}
          </p>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
            {stats.completionPct}% tingkat penyelesaian
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigateToTasksWithFilter({ status: 'active' })}
          className="group rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-5 text-left transition-all hover:border-rose-300 dark:hover:border-rose-800/70 hover:shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Mendekati Deadline
            </span>
            <AlertCircle
              className={`h-4 w-4 ${
                stats.upcoming > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-400'
              }`}
            />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {stats.upcoming}
          </p>
          <p
            className={`mt-1 text-xs ${
              stats.overdue > 0
                ? 'text-rose-700 dark:text-rose-400 font-medium'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {stats.overdue > 0
              ? `${stats.overdue} tugas sudah terlambat`
              : 'Termasuk deadline H-3 hingga hari ini'}
          </p>
        </button>
      </section>

      {/* Main Content Split: Priority Tasks + Progress Chart */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Urgent Tasks List */}
        <div className="xl:col-span-2 rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Harus Segera Dikerjakan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Diurutkan berdasarkan deadline terdekat
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('tasks')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap"
            >
              Lihat semua
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {urgentTasks.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 mb-3">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Tidak ada tugas yang tertunda
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                Semua tugas sudah ditandai selesai. Tambahkan tugas baru untuk mulai melacak jadwal kuliah.
              </p>
              <ActionButton
                actionId="addTask"
                onClick={() => openCreateTaskModal()}
                className="mt-4"
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {urgentTasks.map((task) => {
                const daysLeft = getDaysUntilDue(task.dueDate, now);
                const urgency = getTaskUrgency(task, now);
                const urgencyCls = getUrgencyColorClasses(urgency);
                const priorityCls = getPriorityColorClasses(task.priority);

                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 sm:gap-4 px-5 sm:px-6 py-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <ActionButton
                      actionId="markDone"
                      iconOnly
                      onClick={() => updateTaskStatus(task.id, 'Selesai')}
                      aria-label={`Tandai ${task.title} selesai`}
                    />

                    <button
                      type="button"
                      onClick={() => openDetailTask(task)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="truncate max-w-[200px]">{task.courseName}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-medium ${priorityCls.text}`}>
                          Prioritas {task.priority}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{task.status}</span>
                      </div>
                    </button>

                    <div className="text-right shrink-0">
                      <p className={`text-xs font-semibold ${urgencyCls.text}`}>
                        {getUrgencyLabel(urgency, daysLeft)}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-400">
                        {formatIndonesianDate(task.dueDate)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Completion Progress Chart Card */}
        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Progres Penyelesaian
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ringkasan status tugas aktif
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('stats')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Detail
            </button>
          </div>

          <div className="relative h-48 my-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={78}
                  paddingAngle={stats.total > 0 ? 3 : 0}
                  stroke="none"
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                {stats.total > 0 && (
                  <Tooltip
                    formatter={(val) => [`${val} tugas`, 'Jumlah']}
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                )}
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                {stats.completionPct}%
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Selesai
              </span>
            </div>
          </div>

          {/* Breakdown Progress Bars */}
          <div className="space-y-3 mt-auto pt-2 border-t border-slate-100 dark:border-slate-800">
            {[
              {
                label: 'Selesai',
                count: stats.completed,
                color: 'bg-emerald-500',
              },
              {
                label: 'Sedang Dikerjakan',
                count: stats.inProgress,
                color: 'bg-indigo-500',
              },
              {
                label: 'Belum Dikerjakan',
                count: stats.notStarted,
                color: 'bg-slate-400',
              },
            ].map((row) => {
              const pct = stats.total > 0 ? Math.round((row.count / stats.total) * 100) : 0;
              return (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-600 dark:text-slate-300 font-medium">
                      {row.label}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${row.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Academic Mini Calendar Widget */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 lg:border-r border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Kalender Aktivitas Akademik
                </h2>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1))
                  }
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  aria-label="Bulan sebelumnya"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[130px] text-center text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {formatIndonesianMonthYear(calMonth)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1))
                  }
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  aria-label="Bulan berikutnya"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
              {WEEKDAYS_SHORT.map((d) => (
                <div
                  key={d}
                  className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 py-1"
                >
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calDays.map((dateObj) => {
                const iso = toISODate(dateObj);
                const isCurrentMonth = dateObj.getMonth() === calMonth.getMonth();
                const isToday = iso === todayISO;
                const isSelected = iso === selectedDate;
                const dayTasks = tasksByDate.get(iso) || [];
                const hasUrgent = dayTasks.some(
                  (t) => t.status !== 'Selesai' && getDaysUntilDue(t.dueDate, now) <= 0,
                );

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDate(iso)}
                    className={`relative flex h-11 flex-col items-center justify-center rounded-xl text-xs font-mono tabular-nums transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0f2147] dark:bg-indigo-600 text-white font-semibold'
                        : isToday
                          ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                          : isCurrentMonth
                            ? 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                            : 'text-slate-300 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <span>{dateObj.getDate()}</span>
                    {dayTasks.length > 0 && (
                      <span
                        className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                          isSelected
                            ? 'bg-sky-300'
                            : hasUrgent
                              ? 'bg-rose-500'
                              : 'bg-indigo-500'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 p-6 flex flex-col border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Agenda Deadline
                </p>
                <p className="font-display text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  {formatIndonesianDate(selectedDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openCreateTaskModal({ dueDate: selectedDate })}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah
              </button>
            </div>

            {selectedDayTasks.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Tidak ada deadline pada tanggal ini
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Pilih tanggal bertanda titik untuk melihat jadwal tugas.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 flex-1">
                {selectedDayTasks.map((t) => {
                  const pCls = getPriorityColorClasses(t.priority);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => openDetailTask(t)}
                      className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800/70 px-4 py-3 text-left transition-colors cursor-pointer"
                    >
                      <p
                        className={`text-sm font-semibold truncate ${
                          t.status === 'Selesai'
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {t.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        {t.courseName} · <span className={pCls.text}>{t.priority}</span> ·{' '}
                        <span className="font-mono">{t.dueTime}</span>
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setActivePage('calendar')}
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Buka Kalender Lengkap
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
