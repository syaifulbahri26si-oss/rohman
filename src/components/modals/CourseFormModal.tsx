import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { COURSE_COLORS, SCHEMA_LIMITS } from '../../types/campus';
import { ActionButton } from '../common/ActionButton';
import { getJustifyClass } from '../../lib/buttonConfig';

export function CourseFormModal() {
  const { courseModalState, closeCourseModal, addCourse, updateCourse, buttonConfigs } =
    useCampus();
  const { open, course } = courseModalState;

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [lecturer, setLecturer] = useState('');
  const [schedule, setSchedule] = useState('');
  const [credits, setCredits] = useState(3);
  const [color, setColor] = useState<string>(COURSE_COLORS[1]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (course) {
      setName(course.name);
      setCode(course.code);
      setLecturer(course.lecturer);
      setSchedule(course.schedule);
      setCredits(course.credits);
      setColor(course.color);
    } else {
      setName('');
      setCode('');
      setLecturer('');
      setSchedule('');
      setCredits(3);
      setColor(COURSE_COLORS[Math.floor(Math.random() * COURSE_COLORS.length)]);
    }
    setErrors({});
  }, [open, course]);

  if (!open) return null;

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Nama mata kuliah wajib diisi.';
    if (!code.trim()) next.code = 'Kode mata kuliah wajib diisi.';
    if (credits < SCHEMA_LIMITS.creditsMin || credits > SCHEMA_LIMITS.creditsMax) {
      next.credits = `SKS antara ${SCHEMA_LIMITS.creditsMin}–${SCHEMA_LIMITS.creditsMax}.`;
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
        name: name.trim(),
        code: code.trim().toUpperCase(),
        lecturer: lecturer.trim(),
        schedule: schedule.trim(),
        credits: Number(credits),
        color,
      };
      if (course) {
        await updateCourse(course.id, payload);
      } else {
        await addCourse(payload);
      }
      closeCourseModal();
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-modal-enter">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3
              id="course-modal-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              {course ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hubungkan tugas kuliah agar lebih terorganisir.
            </p>
          </div>
          <button
            type="button"
            onClick={closeCourseModal}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Tutup form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Nama Mata Kuliah <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={SCHEMA_LIMITS.courseNameMax}
              placeholder="Contoh: Algoritma & Struktur Data"
              className={inputClass}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Kode Mata Kuliah <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                maxLength={SCHEMA_LIMITS.courseCodeMax}
                placeholder="SI-202"
                className={`${inputClass} font-mono uppercase`}
              />
              {errors.code && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.code}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Jumlah SKS
              </label>
              <input
                type="number"
                min={SCHEMA_LIMITS.creditsMin}
                max={SCHEMA_LIMITS.creditsMax}
                value={credits}
                onChange={(e) => setCredits(Number(e.target.value))}
                className={`${inputClass} font-mono tabular-nums`}
              />
              {errors.credits && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.credits}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Nama Dosen Pengampu
            </label>
            <input
              type="text"
              value={lecturer}
              onChange={(e) => setLecturer(e.target.value)}
              maxLength={SCHEMA_LIMITS.lecturerMax}
              placeholder="Dr. Nama Dosen, M.Kom"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Jadwal Kuliah
            </label>
            <input
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              maxLength={SCHEMA_LIMITS.scheduleMax}
              placeholder="Senin, 08:00 - 10:30 · R.302"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Warna Identitas Mata Kuliah
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              {COURSE_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  aria-label={`Pilih warna ${hex}`}
                  className={`h-8 w-8 rounded-full transition-transform cursor-pointer ${
                    color === hex
                      ? 'scale-110 ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-[#111c33]'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className={`flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800 ${getJustifyClass(buttonConfigs.save.position)}`}>
            <ActionButton
              actionId="cancel"
              onClick={closeCourseModal}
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
