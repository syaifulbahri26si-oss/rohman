import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  ExternalLink,
  Eye,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import {
  formatIndonesianDate,
  getDaysUntilDue,
  getPriorityColorClasses,
  getTaskUrgency,
  getUrgencyColorClasses,
  getUrgencyLabel,
} from '../../lib/dateUtils';
import { Task, TaskPriority } from '../../types/campus';
import { ActionButton } from '../common/ActionButton';
import { getJustifyClass } from '../../lib/buttonConfig';

type SortOption = 'due_asc' | 'due_desc' | 'priority' | 'title';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  Tinggi: 3,
  Sedang: 2,
  Rendah: 1,
};

export function TasksView() {
  const {
    tasks,
    courses,
    openCreateTaskModal,
    openEditTaskModal,
    openDetailTask,
    updateTaskStatus,
    requestConfirm,
    deleteTask,
    pendingTaskFilter,
    clearPendingTaskFilter,
    seedSampleData,
    buttonConfigs,
  } = useCampus();

  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deadlineFilter, setDeadlineFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('due_asc');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => {
    if (!pendingTaskFilter) return;
    if (pendingTaskFilter.courseId) setCourseFilter(pendingTaskFilter.courseId);
    if (pendingTaskFilter.status) setStatusFilter(pendingTaskFilter.status);
    if (pendingTaskFilter.search !== undefined) setSearch(pendingTaskFilter.search);
    clearPendingTaskFilter();
  }, [pendingTaskFilter, clearPendingTaskFilter]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (q) {
          const hit =
            t.title.toLowerCase().includes(q) ||
            t.courseName.toLowerCase().includes(q) ||
            t.lecturer.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (courseFilter !== 'all' && t.courseId !== courseFilter) return false;
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
        if (statusFilter === 'active' && t.status === 'Selesai') return false;
        else if (
          statusFilter !== 'all' &&
          statusFilter !== 'active' &&
          t.status !== statusFilter
        ) {
          return false;
        }
        if (deadlineFilter !== 'all') {
          const d = getDaysUntilDue(t.dueDate);
          if (deadlineFilter === 'overdue' && !(t.status !== 'Selesai' && d < 0)) {
            return false;
          }
          if (deadlineFilter === 'today' && d !== 0) return false;
          if (deadlineFilter === 'week' && !(d >= 0 && d <= 7)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'due_asc') return a.dueDate.localeCompare(b.dueDate);
        if (sortBy === 'due_desc') return b.dueDate.localeCompare(a.dueDate);
        if (sortBy === 'priority') {
          return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        }
        return a.title.localeCompare(b.title, 'id');
      });
  }, [tasks, search, courseFilter, priorityFilter, statusFilter, deadlineFilter, sortBy]);

  const hasActiveFilters =
    search.trim() !== '' ||
    courseFilter !== 'all' ||
    priorityFilter !== 'all' ||
    statusFilter !== 'all' ||
    deadlineFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setCourseFilter('all');
    setPriorityFilter('all');
    setStatusFilter('all');
    setDeadlineFilter('all');
  };

  const handleToggleDone = (task: Task) => {
    const next = task.status === 'Selesai' ? 'Belum Dikerjakan' : 'Selesai';
    updateTaskStatus(task.id, next);
  };

  const handleDelete = (task: Task) => {
    requestConfirm(
      'Hapus Tugas Kuliah?',
      `Tugas "${task.title}" akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.`,
      async () => {
        await deleteTask(task.id);
      },
      'Hapus Tugas',
    );
  };

  const courseColorMap = useMemo(() => {
    const m = new Map<string, string>();
    courses.forEach((c) => m.set(c.id, c.color));
    return m;
  }, [courses]);

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Manajemen Tugas
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Menampilkan {filteredTasks.length} dari {tasks.length} tugas kuliah
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-1">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#0f2147] dark:bg-indigo-600 text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Tampilan daftar"
              aria-label="Tampilan daftar"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#0f2147] dark:bg-indigo-600 text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Tampilan kartu"
              aria-label="Tampilan kartu"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
          <ActionButton
            actionId="filter"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
          />
          <ActionButton actionId="addTask" onClick={() => openCreateTaskModal()} />
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama tugas, mata kuliah, dosen..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/70 pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white dark:focus:bg-[#0d172c] focus:outline-none transition-all"
              />
            </div>
            <ActionButton
              actionId="search"
              onClick={() => setSearch((s) => s.trim())}
            />
          </div>

          {showFilters && (
            <>
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                aria-label="Filter mata kuliah"
                className="md:col-span-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/70 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
              >
                <option value="all">Semua Mata Kuliah</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filter prioritas"
                className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/70 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
              >
                <option value="all">Semua Prioritas</option>
                <option value="Tinggi">Tinggi</option>
                <option value="Sedang">Sedang</option>
                <option value="Rendah">Rendah</option>
              </select>

              <select
                value={deadlineFilter}
                onChange={(e) => setDeadlineFilter(e.target.value)}
                aria-label="Filter deadline"
                className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/70 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
              >
                <option value="all">Semua Deadline</option>
                <option value="overdue">Sudah Terlambat</option>
                <option value="today">Deadline Hari Ini</option>
                <option value="week">7 Hari Ke Depan</option>
              </select>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* Status Segmented Tabs */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'active', label: 'Aktif' },
              { id: 'Belum Dikerjakan', label: 'Belum' },
              { id: 'Sedang Dikerjakan', label: 'Dikerjakan' },
              { id: 'Selesai', label: 'Selesai' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white dark:bg-[#1a2947] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Urutkan tugas"
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 focus:border-indigo-500 focus:outline-none"
            >
              <option value="due_asc">Deadline Terdekat</option>
              <option value="due_desc">Deadline Terjauh</option>
              <option value="priority">Prioritas Tertinggi</option>
              <option value="title">Nama A–Z</option>
            </select>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content: Empty / List / Grid */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400">
            <CheckSquare className="h-6 w-6" />
          </div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {tasks.length === 0
              ? 'Belum ada tugas kuliah'
              : 'Tidak ada tugas yang cocok dengan filter'}
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {tasks.length === 0
              ? 'Mulai tambahkan tugas kuliah Anda atau muat data contoh agar langsung bisa mencoba fitur pengingat.'
              : 'Coba ubah kata kunci pencarian atau reset filter yang aktif.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Reset Filter
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openCreateTaskModal()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f2147] dark:bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-[#163063] dark:hover:bg-indigo-500 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Tambah Tugas Pertama
                </button>
                <button
                  type="button"
                  onClick={seedSampleData}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Muat Data Contoh
                </button>
              </>
            )}
          </div>
        </div>
      ) : viewMode === 'list' ? (
        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 pl-5 pr-2 w-12"></th>
                  <th className="py-3.5 px-3">Tugas & Mata Kuliah</th>
                  <th className="py-3.5 px-3">Prioritas</th>
                  <th className="py-3.5 px-3">Status</th>
                  <th className="py-3.5 px-3">Deadline</th>
                  <th className="py-3.5 pl-3 pr-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {filteredTasks.map((task) => {
                  const daysLeft = getDaysUntilDue(task.dueDate);
                  const urgency = getTaskUrgency(task);
                  const urgencyCls = getUrgencyColorClasses(urgency);
                  const priorityCls = getPriorityColorClasses(task.priority);
                  const isDone = task.status === 'Selesai';
                  const accent = courseColorMap.get(task.courseId) || '#4F46E5';

                  return (
                    <tr
                      key={task.id}
                      className="group hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="py-3.5 pl-5 pr-2 align-middle">
                        <button
                          type="button"
                          onClick={() => handleToggleDone(task)}
                          title={isDone ? 'Tandai belum selesai' : 'Tandai selesai'}
                          aria-label={isDone ? 'Tandai belum selesai' : 'Tandai selesai'}
                          className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors cursor-pointer ${
                            isDone
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500 text-transparent hover:text-emerald-500'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </button>
                      </td>
                      <td className="py-3.5 px-3">
                        <button
                          type="button"
                          onClick={() => openDetailTask(task)}
                          className="text-left group/title cursor-pointer max-w-md block"
                        >
                          <p
                            className={`text-sm font-semibold truncate group-hover/title:text-indigo-600 dark:group-hover/title:text-indigo-400 transition-colors ${
                              isDone
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                            <span style={{ color: accent }} className="font-medium">
                              {task.courseName}
                            </span>
                            {task.lecturer ? ` · ${task.lecturer}` : ''}
                            {task.attachmentUrl && (
                              <span className="inline-flex items-center gap-0.5 ml-1.5 text-indigo-500">
                                <ExternalLink className="h-3 w-3 inline" />
                              </span>
                            )}
                          </p>
                        </button>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className={`text-xs font-semibold ${priorityCls.text}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {task.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <p className="font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
                          {formatIndonesianDate(task.dueDate)} · {task.dueTime}
                        </p>
                        <p className={`text-[11px] font-medium ${urgencyCls.text}`}>
                          {getUrgencyLabel(urgency, daysLeft)}
                        </p>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <ActionButton
                            actionId="viewDetail"
                            iconOnly
                            onClick={() => openDetailTask(task)}
                          />
                          <ActionButton
                            actionId="editTask"
                            iconOnly
                            onClick={() => openEditTaskModal(task)}
                          />
                          <ActionButton
                            actionId="deleteTask"
                            iconOnly
                            onClick={() => handleDelete(task)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTasks.map((task) => {
            const daysLeft = getDaysUntilDue(task.dueDate);
            const urgency = getTaskUrgency(task);
            const urgencyCls = getUrgencyColorClasses(urgency);
            const priorityCls = getPriorityColorClasses(task.priority);
            const isDone = task.status === 'Selesai';
            const accent = courseColorMap.get(task.courseId) || '#4F46E5';

            return (
              <div
                key={task.id}
                className="flex flex-col rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-5 hover:border-indigo-300 dark:hover:border-indigo-700/70 transition-all"
              >
                <div className="flex items-start justify-between gap-2 text-xs">
                  <span className="font-semibold truncate" style={{ color: accent }}>
                    {task.courseName}
                  </span>
                  <span className={`font-semibold shrink-0 ${priorityCls.text}`}>
                    {task.priority}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openDetailTask(task)}
                  className="mt-2 text-left cursor-pointer"
                >
                  <h3
                    className={`font-display text-base font-bold leading-snug line-clamp-2 ${
                      isDone
                        ? 'line-through text-slate-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {task.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {task.description || 'Belum ada deskripsi tugas.'}
                  </p>
                </button>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2.5">
                  <div className="text-xs">
                    <p className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatIndonesianDate(task.dueDate)} · {task.dueTime}
                    </p>
                    <p className={`text-[11px] font-semibold ${urgencyCls.text}`}>
                      {getUrgencyLabel(urgency, daysLeft)}
                    </p>
                  </div>
                  <div className={`flex flex-wrap items-center gap-1.5 ${getJustifyClass(buttonConfigs.viewDetail.position)}`}>
                    <ActionButton
                      actionId="markDone"
                      iconOnly
                      onClick={() => handleToggleDone(task)}
                      title={isDone ? 'Tandai belum selesai' : undefined}
                    />
                    <ActionButton
                      actionId="viewDetail"
                      iconOnly
                      onClick={() => openDetailTask(task)}
                    />
                    <ActionButton
                      actionId="editTask"
                      iconOnly
                      onClick={() => openEditTaskModal(task)}
                    />
                    <ActionButton
                      actionId="deleteTask"
                      iconOnly
                      onClick={() => handleDelete(task)}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
