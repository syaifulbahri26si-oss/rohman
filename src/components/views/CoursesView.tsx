import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Pencil,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { Course } from '../../types/campus';
import { ActionButton } from '../common/ActionButton';

export function CoursesView() {
  const {
    courses,
    tasks,
    openCreateCourseModal,
    openEditCourseModal,
    openCreateTaskModal,
    requestConfirm,
    deleteCourse,
    navigateToTasksWithFilter,
    seedSampleData,
  } = useCampus();

  const handleDelete = (course: Course) => {
    const linkedCount = tasks.filter((t) => t.courseId === course.id).length;
    const message =
      linkedCount > 0
        ? `Mata kuliah "${course.name}" memiliki ${linkedCount} tugas terkait. Menghapus mata kuliah ini juga akan menghapus seluruh tugas tersebut.`
        : `Mata kuliah "${course.name}" akan dihapus dari daftar Anda.`;
    requestConfirm(
      'Hapus Mata Kuliah?',
      message,
      async () => {
        await deleteCourse(course.id);
      },
      'Hapus Mata Kuliah',
    );
  };

  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Mata Kuliah
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
            {courses.length} mata kuliah aktif · {totalCredits} total SKS semester ini
          </p>
        </div>
        <ActionButton
          actionId="addCourse"
          onClick={openCreateCourseModal}
          className="self-start sm:self-auto"
        />
      </div>

      {/* Empty State or Grid */}
      {courses.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400">
            <BookOpen className="h-6 w-6" />
          </div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Belum ada mata kuliah
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Tambahkan jadwal mata kuliah Anda agar setiap tugas dapat terhubung dengan dosen dan kelas yang sesuai.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <ActionButton actionId="addCourse" onClick={openCreateCourseModal} />
            <button
              type="button"
              onClick={seedSampleData}
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Muat Data Contoh
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {courses.map((course) => {
            const linkedTasks = tasks.filter((t) => t.courseId === course.id);
            const doneCount = linkedTasks.filter((t) => t.status === 'Selesai').length;
            const pendingCount = linkedTasks.length - doneCount;
            const pct =
              linkedTasks.length > 0
                ? Math.round((doneCount / linkedTasks.length) * 100)
                : 0;

            return (
              <div
                key={course.id}
                className="flex flex-col rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-5 hover:border-indigo-300 dark:hover:border-indigo-700/70 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white font-mono text-xs font-bold"
                      style={{ backgroundColor: course.color }}
                    >
                      {course.code.slice(0, 3)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {course.code} · {course.credits} SKS
                      </p>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white leading-snug line-clamp-1">
                        {course.name}
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <ActionButton
                      actionId="editTask"
                      iconOnly
                      onClick={() => openEditCourseModal(course)}
                      title="Edit mata kuliah"
                      aria-label="Edit mata kuliah"
                    />
                    <ActionButton
                      actionId="deleteTask"
                      iconOnly
                      onClick={() => handleDelete(course)}
                      title="Hapus mata kuliah"
                      aria-label="Hapus mata kuliah"
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-start gap-2">
                    <User className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <span className="truncate">
                      {course.lecturer || 'Dosen belum dicantumkan'}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CalendarClock className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <span className="truncate">
                      {course.schedule || 'Jadwal belum diatur'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-500 dark:text-slate-400">
                      {pendingCount} aktif · {doneCount} selesai
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: course.color }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <ActionButton
                    actionId="addTask"
                    variantOverride="soft"
                    onClick={() => openCreateTaskModal({ courseId: course.id })}
                  />
                  <button
                    type="button"
                    onClick={() => navigateToTasksWithFilter({ courseId: course.id })}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Lihat {linkedTasks.length} tugas
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
