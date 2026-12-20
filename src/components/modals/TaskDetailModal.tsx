import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Pencil,
  Trash2,
  User,
  X,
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
import { TaskStatus } from '../../types/campus';
import { ActionButton } from '../common/ActionButton';

const STATUSES: TaskStatus[] = ['Belum Dikerjakan', 'Sedang Dikerjakan', 'Selesai'];

export function TaskDetailModal() {
  const {
    detailTask,
    closeDetailTask,
    courses,
    openEditTaskModal,
    updateTaskStatus,
    requestConfirm,
    deleteTask,
  } = useCampus();

  if (!detailTask) return null;

  const course = courses.find((c) => c.id === detailTask.courseId);
  const daysLeft = getDaysUntilDue(detailTask.dueDate);
  const urgency = getTaskUrgency(detailTask);
  const urgencyStyles = getUrgencyColorClasses(urgency);
  const priorityStyles = getPriorityColorClasses(detailTask.priority);

  const handleDelete = () => {
    requestConfirm(
      'Hapus Tugas Ini?',
      `Tugas "${detailTask.title}" akan dihapus secara permanen dari daftar tugas Anda.`,
      async () => {
        await deleteTask(detailTask.id);
      },
      'Hapus Tugas',
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-task-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-modal-enter">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100 dark:border-slate-800">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span
                className="font-semibold"
                style={{ color: course?.color || '#4F46E5' }}
              >
                {course?.code || 'MK'}
              </span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${priorityStyles.text}`}>
                Prioritas {detailTask.priority}
              </span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${urgencyStyles.text}`}>
                {getUrgencyLabel(urgency, daysLeft)}
              </span>
            </div>
            <h3
              id="detail-task-title"
              className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-white leading-snug"
            >
              {detailTask.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={closeDetailTask}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer shrink-0"
            aria-label="Tutup detail"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[68vh] overflow-y-auto">
          {/* Key Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="flex items-start gap-2.5">
              <BookOpen className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Mata Kuliah</p>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {detailTask.courseName}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <User className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Dosen Pengampu</p>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {detailTask.lecturer || 'Belum dicantumkan'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Calendar className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Tanggal Diberikan</p>
                <p className="font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100">
                  {formatIndonesianDate(detailTask.assignedDate)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Deadline Pengumpulan</p>
                <p className={`font-mono text-sm font-semibold tabular-nums ${urgencyStyles.text}`}>
                  {formatIndonesianDate(detailTask.dueDate)} · {detailTask.dueTime}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Deskripsi Tugas
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {detailTask.description || 'Tidak ada deskripsi tambahan untuk tugas ini.'}
            </p>
          </div>

          {/* Attachment */}
          {detailTask.attachmentUrl && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Lampiran / Tautan
              </p>
              <a
                href={detailTask.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 px-4 py-2.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                <span className="truncate max-w-[360px]">
                  {detailTask.attachmentLabel || detailTask.attachmentUrl}
                </span>
              </a>
            </div>
          )}

          {/* Quick Status Selector */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Perbarui Status
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updateTaskStatus(detailTask.id, s)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    detailTask.status === s
                      ? s === 'Selesai'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-white dark:bg-[#1a2947] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {s === 'Selesai' && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
          <ActionButton actionId="deleteTask" onClick={handleDelete} />
          <div className="flex items-center gap-2 ml-auto">
            <ActionButton actionId="cancel" onClick={closeDetailTask} overrideLabel="Tutup" />
            <ActionButton
              actionId="editTask"
              variantOverride="solid"
              onClick={() => openEditTaskModal(detailTask)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
