import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ListTodo,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useCampus } from '../../context/CampusContext';
import {
  addDays,
  formatIndonesianDate,
  getDayShortName,
  getDaysUntilDue,
  getMonthShortName,
  parseISODate,
  toISODate,
} from '../../lib/dateUtils';

export function StatsView() {
  const { tasks, courses, openDetailTask, theme } = useCampus();
  const [chartRange, setChartRange] = useState<'weekly' | 'monthly'>('weekly');

  const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const gridColor = theme === 'dark' ? '#1e293b' : '#f1f5f9';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
    borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
    borderRadius: '10px',
    fontSize: '12px',
    color: theme === 'dark' ? '#f1f5f9' : '#0f172a',
  };

  const summary = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Selesai').length;
    const overdue = tasks.filter(
      (t) => t.status !== 'Selesai' && getDaysUntilDue(t.dueDate) < 0,
    ).length;
    const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, overdue, completionPct };
  }, [tasks]);

  const weeklyData = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(today, i - 6);
      const iso = toISODate(date);
      const done = tasks.filter(
        (t) =>
          t.status === 'Selesai' &&
          (t.completedAt ? t.completedAt.slice(0, 10) === iso : t.dueDate === iso),
      ).length;
      const due = tasks.filter((t) => t.dueDate === iso).length;
      return {
        label: `${getDayShortName(date.getDay())} ${date.getDate()}`,
        Selesai: done,
        Deadline: due,
      };
    });
  }, [tasks]);

  const monthlyData = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(today.getFullYear(), today.getMonth() - (5 - i), 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const created = tasks.filter((t) => t.assignedDate.startsWith(key) || t.dueDate.startsWith(key)).length;
      const completed = tasks.filter(
        (t) =>
          t.status === 'Selesai' &&
          (t.completedAt ? t.completedAt.startsWith(key) : t.dueDate.startsWith(key)),
      ).length;
      return {
        label: `${getMonthShortName(d.getMonth())}`,
        Total: created,
        Selesai: completed,
      };
    });
  }, [tasks]);

  const courseBreakdown = useMemo(() => {
    return courses
      .map((c) => {
        const count = tasks.filter((t) => t.courseId === c.id).length;
        const done = tasks.filter(
          (t) => t.courseId === c.id && t.status === 'Selesai',
        ).length;
        return {
          name: c.code,
          fullName: c.name,
          jumlah: count,
          selesai: done,
          color: c.color,
        };
      })
      .sort((a, b) => b.jumlah - a.jumlah);
  }, [courses, tasks]);

  const topCourse = courseBreakdown[0];

  const completedHistory = useMemo(() => {
    return tasks
      .filter((t) => t.status === 'Selesai')
      .sort((a, b) =>
        (b.completedAt || b.dueDate).localeCompare(a.completedAt || a.dueDate),
      )
      .slice(0, 8);
  }, [tasks]);

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Statistik Akademik
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Pantau produktivitas penyelesaian tugas dan distribusi beban mata kuliah Anda.
        </p>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total Tugas Dibuat</span>
            <ListTodo className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {summary.total}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Di {courses.length} mata kuliah
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Persentase Selesai</span>
            <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {summary.completionPct}%
          </p>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
            {summary.completed} tugas berhasil diselesaikan
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Tugas Terlambat</span>
            <AlertCircle
              className={`h-4 w-4 ${
                summary.overdue > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-400'
              }`}
            />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {summary.overdue}
          </p>
          <p
            className={`mt-1 text-xs ${
              summary.overdue > 0
                ? 'text-rose-700 dark:text-rose-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {summary.overdue > 0 ? 'Perlu segera dituntaskan' : 'Tidak ada keterlambatan'}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Tugas Terbanyak</span>
            <BookOpen className="h-4 w-4 text-sky-600 dark:text-sky-400" />
          </div>
          <p className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white truncate">
            {topCourse && topCourse.jumlah > 0 ? topCourse.fullName : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {topCourse && topCourse.jumlah > 0
              ? `${topCourse.jumlah} tugas (${topCourse.selesai} selesai)`
              : 'Belum ada data tugas'}
          </p>
        </div>
      </section>

      {/* Productivity Chart & Course Distribution */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Produktivitas {chartRange === 'weekly' ? 'Mingguan' : 'Bulanan'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {chartRange === 'weekly'
                  ? 'Perbandingan tugas selesai dan deadline 7 hari terakhir'
                  : 'Total tugas dibanding penyelesaian 6 bulan terakhir'}
              </p>
            </div>
            <div className="flex items-center rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => setChartRange('weekly')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  chartRange === 'weekly'
                    ? 'bg-white dark:bg-[#1a2947] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Mingguan
              </button>
              <button
                type="button"
                onClick={() => setChartRange('monthly')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  chartRange === 'monthly'
                    ? 'bg-white dark:bg-[#1a2947] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Bulanan
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartRange === 'weekly' ? (
                <BarChart data={weeklyData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={28}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="Selesai" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="Deadline" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              ) : (
                <BarChart data={monthlyData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={28}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="Total" fill="#0f2147" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="Selesai" fill="#0ea5e9" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Course Distribution Chart */}
        <div className="xl:col-span-5 rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-6">
          <div className="mb-5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Distribusi per Mata Kuliah
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Jumlah tugas yang diberikan di tiap mata kuliah
            </p>
          </div>

          {courseBreakdown.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-slate-400">
              Belum ada data mata kuliah.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={courseBreakdown}
                  layout="vertical"
                  margin={{ left: 8, right: 16 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={62}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(val, _name, item) => [
                      `${val} tugas`,
                      item?.payload?.fullName || 'Mata Kuliah',
                    ]}
                  />
                  <Bar dataKey="jumlah" radius={[0, 6, 6, 0]} maxBarSize={24}>
                    {courseBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Completed Tasks History */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Riwayat Penyelesaian Tugas
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Daftar tugas terakhir yang berhasil Anda selesaikan
          </p>
        </div>

        {completedHistory.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Belum ada tugas yang selesai. Tandai tugas selesai untuk membangun riwayat produktivitas Anda.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {completedHistory.map((task) => {
              const completedDateStr = task.completedAt
                ? toISODate(new Date(task.completedAt))
                : task.dueDate;
              const wasOnTime =
                parseISODate(completedDateStr).getTime() <=
                parseISODate(task.dueDate).getTime();

              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => openDetailTask(task)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {task.title}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {task.courseName} · Prioritas {task.priority}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                      {formatIndonesianDate(completedDateStr)}
                    </p>
                    <p
                      className={`text-[11px] font-medium ${
                        wasOnTime
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {wasOnTime ? 'Tepat waktu' : 'Selesai setelah deadline'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
