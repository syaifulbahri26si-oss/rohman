export type TaskPriority = 'Rendah' | 'Sedang' | 'Tinggi';
export type TaskStatus = 'Belum Dikerjakan' | 'Sedang Dikerjakan' | 'Selesai';
export type ThemeMode = 'light' | 'dark';
export type NavPage =
  | 'dashboard'
  | 'tasks'
  | 'calendar'
  | 'courses'
  | 'stats'
  | 'settings'
  | 'buttons';

export type ButtonActionId =
  | 'addTask'
  | 'editTask'
  | 'deleteTask'
  | 'markDone'
  | 'viewDetail'
  | 'addCourse'
  | 'save'
  | 'cancel'
  | 'filter'
  | 'search'
  | 'notification';

export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonShape = 'rounded' | 'pill' | 'square';
export type ButtonPosition = 'left' | 'center' | 'right';
export type ButtonVariant = 'solid' | 'soft' | 'outline';

export interface ButtonConfig {
  id: ButtonActionId;
  name: string;
  description: string;
  label: string;
  icon: string;
  color: string;
  size: ButtonSize;
  shape: ButtonShape;
  position: ButtonPosition;
  enabled: boolean;
  variant: ButtonVariant;
}

export type DeadlineUrgency = 'done' | 'overdue' | 'today' | 'soon' | 'safe';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  programStudi: string;
  semester: number;
  theme: ThemeMode;
  notificationsEnabled: boolean;
  reminderDays: number[]; // e.g. [0, 1, 3]
  reminderTime: string; // HH:mm
}

export interface Course {
  id: string;
  ownerId: string;
  name: string;
  code: string;
  lecturer: string;
  schedule: string;
  color: string;
  credits: number;
}

export interface Task {
  id: string;
  ownerId: string;
  title: string;
  courseId: string;
  courseName: string;
  lecturer: string;
  description: string;
  assignedDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm
  priority: TaskPriority;
  status: TaskStatus;
  attachmentUrl: string;
  attachmentLabel: string;
  completedAt: string; // ISO string or ''
}

export interface DeadlineNotification {
  id: string;
  taskId: string;
  taskTitle: string;
  courseName: string;
  dueDate: string;
  dueTime: string;
  daysLeft: number;
  urgency: 'overdue' | 'today' | 'soon';
  label: string;
  message: string;
  dismissed: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

/**
 * Validation limits synced verbatim with firebase-blueprint.json & firestore.rules
 */
export const SCHEMA_LIMITS = {
  idMax: 128,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  nameMax: 100,
  emailMax: 160,
  photoUrlMax: 500,
  programStudiMax: 120,
  semesterMin: 1,
  semesterMax: 14,
  reminderDaysMaxItems: 4,
  timePattern: /^\d{2}:\d{2}$/,
  datePattern: /^\d{4}-\d{2}-\d{2}$/,
  hexColorPattern: /^#[0-9a-fA-F]{6}$/,
  courseNameMax: 120,
  courseCodeMax: 24,
  lecturerMax: 120,
  scheduleMax: 160,
  creditsMin: 1,
  creditsMax: 8,
  taskTitleMax: 160,
  taskDescriptionMax: 2000,
  attachmentUrlMax: 500,
  attachmentLabelMax: 160,
  completedAtMax: 40,
  buttonLabelMax: 40,
  buttonIconMax: 40,
} as const;

export const COURSE_COLORS = [
  '#1E3A8A', // Navy Blue
  '#4F46E5', // Indigo
  '#0284C7', // Sky Blue
  '#7C3AED', // Violet
  '#0D9488', // Teal
  '#2563EB', // Royal Blue
  '#DB2777', // Berry
  '#D97706', // Amber
] as const;

export const DEFAULT_AVATAR_URL =
  '/src/assets/images/avatar_student_profile_1797772474861.jpg';
export const HERO_BANNER_URL =
  '/src/assets/images/banner_campus_study_1797772477409.jpg';

export function sanitizeString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function generateSafeId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9-]/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}
