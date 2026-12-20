import { DeadlineUrgency, Task } from '../types/campus';

const ID_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const ID_DAYS_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const ID_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const ID_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(base: Date, days: number): Date {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function parseISODate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getDaysUntilDue(dueDateStr: string, now: Date = new Date()): number {
  const target = startOfDay(parseISODate(dueDateStr)).getTime();
  const today = startOfDay(now).getTime();
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

export function getTaskUrgency(task: Task, now: Date = new Date()): DeadlineUrgency {
  if (task.status === 'Selesai') return 'done';
  const days = getDaysUntilDue(task.dueDate, now);
  if (days < 0) return 'overdue';
  if (days === 0) return 'today';
  if (days <= 3) return 'soon';
  return 'safe';
}

export function getUrgencyLabel(urgency: DeadlineUrgency, daysLeft: number): string {
  if (urgency === 'done') return 'Selesai';
  if (urgency === 'overdue') return `Terlambat ${Math.abs(daysLeft)} hari`;
  if (urgency === 'today') return 'Hari Ini';
  if (daysLeft === 1) return 'Besok (H-1)';
  if (urgency === 'soon') return `${daysLeft} hari lagi`;
  return `${daysLeft} hari lagi`;
}

export function getUrgencyColorClasses(urgency: DeadlineUrgency): {
  text: string;
  dot: string;
  softBg: string;
  border: string;
} {
  switch (urgency) {
    case 'overdue':
    case 'today':
      return {
        text: 'text-rose-700 dark:text-rose-400',
        dot: 'bg-rose-600 dark:bg-rose-400',
        softBg: 'bg-rose-50/80 dark:bg-rose-950/35',
        border: 'border-rose-200/80 dark:border-rose-900/60',
      };
    case 'soon':
      return {
        text: 'text-amber-700 dark:text-amber-400',
        dot: 'bg-amber-500 dark:bg-amber-400',
        softBg: 'bg-amber-50/80 dark:bg-amber-950/35',
        border: 'border-amber-200/80 dark:border-amber-900/60',
      };
    case 'done':
      return {
        text: 'text-emerald-700 dark:text-emerald-400',
        dot: 'bg-emerald-600 dark:bg-emerald-400',
        softBg: 'bg-emerald-50/70 dark:bg-emerald-950/30',
        border: 'border-emerald-200/70 dark:border-emerald-900/50',
      };
    case 'safe':
    default:
      return {
        text: 'text-emerald-700 dark:text-emerald-400',
        dot: 'bg-emerald-600 dark:bg-emerald-400',
        softBg: 'bg-emerald-50/60 dark:bg-emerald-950/25',
        border: 'border-emerald-200/60 dark:border-emerald-900/50',
      };
  }
}

export function getPriorityColorClasses(priority: Task['priority']): {
  text: string;
  bar: string;
  calendarBg: string;
} {
  switch (priority) {
    case 'Tinggi':
      return {
        text: 'text-rose-700 dark:text-rose-400',
        bar: 'bg-rose-500',
        calendarBg:
          'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-900/70',
      };
    case 'Sedang':
      return {
        text: 'text-amber-700 dark:text-amber-400',
        bar: 'bg-amber-500',
        calendarBg:
          'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-900/70',
      };
    case 'Rendah':
    default:
      return {
        text: 'text-sky-700 dark:text-sky-400',
        bar: 'bg-sky-500',
        calendarBg:
          'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-900/70',
      };
  }
}

export function formatIndonesianDate(dateStr: string): string {
  const date = parseISODate(dateStr);
  return `${date.getDate()} ${ID_MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatIndonesianLongDate(date: Date): string {
  return `${ID_DAYS[date.getDay()]}, ${date.getDate()} ${ID_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatIndonesianMonthYear(date: Date): string {
  return `${ID_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatIndonesianTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
}

export function getDayShortName(dayIndex: number): string {
  return ID_DAYS_SHORT[dayIndex] || '';
}

export function getMonthShortName(monthIndex: number): string {
  return ID_MONTHS_SHORT[monthIndex] || '';
}

export function getGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 11) return 'Selamat Pagi';
  if (hour < 15) return 'Selamat Siang';
  if (hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

export function getMonthMatrix(year: number, month: number): Date[] {
  const firstDay = new Date(year, month, 1);
  // Monday-first grid (0 = Mon, ..., 6 = Sun)
  const startOffset = (firstDay.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - startOffset);
  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    days.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }
  return days;
}

export function getWeekDates(anchor: Date): Date[] {
  const startOffset = (anchor.getDay() + 6) % 7;
  const monday = new Date(
    anchor.getFullYear(),
    anchor.getMonth(),
    anchor.getDate() - startOffset,
  );
  return Array.from({ length: 7 }, (_, i) =>
    new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i),
  );
}
