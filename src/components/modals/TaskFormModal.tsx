import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { addDays, toISODate } from '../../lib/dateUtils';
import { SCHEMA_LIMITS, TaskPriority, TaskStatus } from '../../types/campus';
import { ActionButton } from '../common/ActionButton';
import { getJustifyClass } from '../../lib/buttonConfig';

const PRIORITIES: TaskPriority[] = ['Rendah', 'Sedang', 'Tinggi'];
const STATUSES: TaskStatus[] = ['Belum Dikerjakan', 'Sedang Dikerjakan', 'Selesai'];

export function TaskFormModal() {
  const { taskModalState, closeTaskModal, courses, addTask, updateTask, buttonConfigs } =
    useCampus();
  const { open, task, defaultCourseId, defaultDueDate } = taskModalState;

  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [lecturer, setLecturer] = useState('');
  const [description, setDescription] = useState('');
  const [assignedDate, setAssignedDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('23:59');
  const [priority, setPriority] = useState<TaskPriority>('Sedang');
  const [status, setStatus] = useState<TaskStatus>('Belum Dikerjakan');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentLabel, setAttachmentLabel] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (task) {
      setTitle(task.title);
      setCourseId(task.courseId);
      setLecturer(task.lecturer);
      setDescription(task.description);
      setAssignedDate(task.assignedDate);
      setDueDate(task.dueDate);
      setDueTime(task.dueTime || '23:59');
      setPriority(task.priority);
      setStatus(task.status);
      setAttachmentUrl(task.attachmentUrl);
      setAttachmentLabel(task.attachmentLabel);
    } else {
      const initialCourse =
        courses.find((c) => c.id === defaultCourseId) || courses[0];
      setTitle('');
      setCourseId(initialCourse?.id || '');
      setLecturer(initialCourse?.lecturer || '');
      setDescription('');
      setAssignedDate(toISODate(new Date()));
      setDueDate(defaultDueDate || toISODate(addDays(new Date(), 3)));
      setDueTime('23:59');
      setPriority('Sedang');
      setStatus('Belum Dikerjakan');
      setAttachmentUrl('');
      setAttachmentLabel('');
    }
    setErrors({});
  }, [open, task, defaultCourseId, defaultDueDate, courses]);

  if (!open) return null;

  const handleCourseChange = (newId: string) => {
    setCourseId(newId);
    const chosen = courses.find((c) => c.id === newId);
    if (chosen && !task) {
      setLecturer(chosen.lecturer);
    }
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = 'Nama tugas wajib diisi.';
    else if (title.trim().length > SCHEMA_LIMITS.taskTitleMax) {
      next.title = `Maksimal ${SCHEMA_LIMITS.taskTitleMax} karakter.`;
    }
    if (!courseId) next.courseId = 'Pilih mata kuliah terkait.';
    if (!assignedDate || !SCHEMA_LIMITS.datePattern.test(assignedDate)) {
      next.assignedDate = 'Tanggal pemberian tidak valid.';
    }
    if (!dueDate || !SCHEMA_LIMITS.datePattern.test(dueDate)) {
      next.dueDate = 'Deadline pengumpulan wajib diisi.';
    }
    if (assignedDate && dueDate && dueDate < assignedDate) {
      next.dueDate = 'Deadline tidak boleh lebih awal dari tanggal pemberian.';
    }
    if (description.length > SCHEMA_LIMITS.taskDescriptionMax) {
      next.description = `Maksimal ${SCHEMA_LIMITS.taskDescriptionMax} karakter.`;
    }
    if (attachmentUrl.trim()) {
      try {
        const u = new URL(attachmentUrl.trim());
        if (u.protocol !== 'http:' && u.protocol !== 'https:') {
          next.attachmentUrl = 'Link harus dimulai dengan http:// atau https://';
        }
      } catch {
        next.attachmentUrl = 'Format URL tidak valid (contoh: https://...).';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        courseId,
        lecturer: lecturer.trim(),
        description: description.trim(),
        assignedDate,
        dueDate,
        dueTime: dueTime || '23:59',
        priority,
        status,
        attachmentUrl: attachmentUrl.trim(),
        attachmentLabel: attachmentLabel.trim(),
      };
      if (task) {
        await updateTask(task.id, payload);
      } else {
        await addTask(payload);
      }
      closeTaskModal();
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="my-auto w-full max-w-2xl rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-modal-enter">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3
              id="task-modal-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              {task ? 'Edit Tugas Kuliah' : 'Tambah Tugas Baru'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Lengkapi rincian tugas dan tenggat pengumpulan.
            </p>
          </div>
          <button
            type="button"
            onClick={closeTaskModal}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Tutup form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Nama Tugas <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={SCHEMA_LIMITS.taskTitleMax}
              placeholder="Contoh: Laporan Praktikum Basis Data Modul 4"
              className={inputClass}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Mata Kuliah <span className="text-rose-500">*</span>
              </label>
              <select
                value={courseId}
                onChange={(e) => handleCourseChange(e.target.value)}
                className={inputClass}
              >
                <option value="">Pilih mata kuliah...</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
              {errors.courseId && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.courseId}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Nama Dosen <span className="text-slate-400 font-normal">(opsional)</span>
              </label>
              <input
                type="text"
                value={lecturer}
                onChange={(e) => setLecturer(e.target.value)}
                maxLength={SCHEMA_LIMITS.lecturerMax}
                placeholder="Dr. Nama Dosen"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Deskripsi Tugas
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={SCHEMA_LIMITS.taskDescriptionMax}
              placeholder="Tuliskan instruksi, format file, atau poin penting tugas..."
              className={inputClass}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Tanggal Diberikan <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={assignedDate}
                onChange={(e) => setAssignedDate(e.target.value)}
                className={`${inputClass} font-mono`}
              />
              {errors.assignedDate && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.assignedDate}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Deadline <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`${inputClass} font-mono`}
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.dueDate}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Jam Pengumpulan
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Prioritas Tugas
              </label>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      priority === p
                        ? 'bg-white dark:bg-[#1a2947] text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Status Tugas
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className={inputClass}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Link / Lampiran <span className="text-slate-400 font-normal">(opsional)</span>
              </label>
              <input
                type="url"
                value={attachmentUrl}
                onChange={(e) => setAttachmentUrl(e.target.value)}
                maxLength={SCHEMA_LIMITS.attachmentUrlMax}
                placeholder="https://drive.google.com/..."
                className={inputClass}
              />
              {errors.attachmentUrl && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.attachmentUrl}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Label Lampiran <span className="text-slate-400 font-normal">(opsional)</span>
              </label>
              <input
                type="text"
                value={attachmentLabel}
                onChange={(e) => setAttachmentLabel(e.target.value)}
                maxLength={SCHEMA_LIMITS.attachmentLabelMax}
                placeholder="Contoh: Panduan PDF / Folder Drive"
                className={inputClass}
              />
            </div>
          </div>

          <div className={`flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800 ${getJustifyClass(buttonConfigs.save.position)}`}>
            <ActionButton
              actionId="cancel"
              onClick={closeTaskModal}
              disabled={saving}
            />
            <ActionButton
              actionId="save"
              type="submit"
              disabled={saving}
              overrideLabel={saving ? 'Menyimpan...' : undefined}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
