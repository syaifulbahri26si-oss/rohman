import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import {
  createDefaultProfile,
  createStarterCourses,
  createStarterTasks,
} from '../lib/defaultData';
import { getDaysUntilDue } from '../lib/dateUtils';
import {
  ButtonActionId,
  ButtonConfig,
  Course,
  DeadlineNotification,
  DEFAULT_AVATAR_URL,
  generateSafeId,
  NavPage,
  sanitizeString,
  SCHEMA_LIMITS,
  Task,
  TaskStatus,
  ThemeMode,
  ToastMessage,
  UserProfile,
} from '../types/campus';
import { BUTTON_ORDER, DEFAULT_BUTTON_CONFIGS } from '../lib/buttonConfig';

const LS_KEYS = {
  profile: 'campustask_profile_v1',
  courses: 'campustask_courses_v1',
  tasks: 'campustask_tasks_v1',
  dismissed: 'campustask_dismissed_v1',
  theme: 'campustask_theme_v1',
  buttonConfigs: 'campustask_button_configs_v1',
};

function mergeButtonConfigs(
  saved: Partial<Record<ButtonActionId, Partial<ButtonConfig>>> | null,
): Record<ButtonActionId, ButtonConfig> {
  const result = {} as Record<ButtonActionId, ButtonConfig>;
  BUTTON_ORDER.forEach((id) => {
    const def = DEFAULT_BUTTON_CONFIGS[id];
    const override = saved?.[id];
    if (!override) {
      result[id] = { ...def };
      return;
    }
    const size =
      override.size === 'sm' || override.size === 'md' || override.size === 'lg'
        ? override.size
        : def.size;
    const shape =
      override.shape === 'rounded' ||
      override.shape === 'pill' ||
      override.shape === 'square'
        ? override.shape
        : def.shape;
    const position =
      override.position === 'left' ||
      override.position === 'center' ||
      override.position === 'right'
        ? override.position
        : def.position;
    result[id] = {
      ...def,
      label:
        typeof override.label === 'string' && override.label.trim().length > 0
          ? override.label.trim().slice(0, SCHEMA_LIMITS.buttonLabelMax)
          : def.label,
      icon:
        typeof override.icon === 'string' && override.icon.trim().length > 0
          ? override.icon.trim().slice(0, SCHEMA_LIMITS.buttonIconMax)
          : def.icon,
      color:
        typeof override.color === 'string' &&
        SCHEMA_LIMITS.hexColorPattern.test(override.color)
          ? override.color.toUpperCase()
          : def.color,
      size,
      shape,
      position,
      enabled:
        typeof override.enabled === 'boolean' ? override.enabled : def.enabled,
    };
  });
  return result;
}

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export interface TaskInput {
  title: string;
  courseId: string;
  lecturer: string;
  description: string;
  assignedDate: string;
  dueDate: string;
  dueTime: string;
  priority: Task['priority'];
  status: Task['status'];
  attachmentUrl: string;
  attachmentLabel: string;
}

export interface CourseInput {
  name: string;
  code: string;
  lecturer: string;
  schedule: string;
  color: string;
  credits: number;
}

interface ConfirmState {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void> | void;
}

interface CampusContextValue {
  user: User | null;
  authReady: boolean;
  dataLoading: boolean;
  isCloudSynced: boolean;
  syncBusy: boolean;
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;

  profile: UserProfile;
  courses: Course[];
  tasks: Task[];
  notifications: DeadlineNotification[];
  unreadNotificationCount: number;
  theme: ThemeMode;
  toasts: ToastMessage[];

  // Auth actions
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;

  // Profile & settings actions
  toggleTheme: () => Promise<void>;
  setTheme: (mode: ThemeMode) => Promise<void>;
  updateProfile: (
    data: Pick<UserProfile, 'name' | 'programStudi' | 'semester' | 'photoURL'>,
  ) => Promise<void>;
  updatePreferences: (
    data: Pick<
      UserProfile,
      'theme' | 'notificationsEnabled' | 'reminderDays' | 'reminderTime'
    >,
  ) => Promise<void>;

  // CRUD actions
  addTask: (input: TaskInput) => Promise<void>;
  updateTask: (taskId: string, input: TaskInput) => Promise<void>;
  updateTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;

  addCourse: (input: CourseInput) => Promise<void>;
  updateCourse: (courseId: string, input: CourseInput) => Promise<void>;
  deleteCourse: (courseId: string) => Promise<void>;

  seedSampleData: () => Promise<void>;
  resetLocalData: () => void;

  // Notification actions
  dismissNotification: (notifId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;

  // Custom button actions
  buttonConfigs: Record<ButtonActionId, ButtonConfig>;
  updateButtonConfig: (
    id: ButtonActionId,
    patch: Partial<
      Pick<
        ButtonConfig,
        'label' | 'icon' | 'color' | 'size' | 'shape' | 'position' | 'enabled'
      >
    >,
  ) => Promise<void>;
  resetButtonConfig: (id: ButtonActionId) => Promise<void>;
  resetAllButtonConfigs: () => Promise<void>;

  // UI modal controllers
  taskModalState: {
    open: boolean;
    task: Task | null;
    defaultCourseId?: string;
    defaultDueDate?: string;
  };
  openCreateTaskModal: (opts?: {
    courseId?: string;
    dueDate?: string;
  }) => void;
  openEditTaskModal: (task: Task) => void;
  closeTaskModal: () => void;

  detailTask: Task | null;
  openDetailTask: (task: Task) => void;
  closeDetailTask: () => void;

  courseModalState: {
    open: boolean;
    course: Course | null;
  };
  openCreateCourseModal: () => void;
  openEditCourseModal: (course: Course) => void;
  closeCourseModal: () => void;

  confirmState: ConfirmState;
  requestConfirm: (
    title: string,
    message: string,
    onConfirm: () => Promise<void> | void,
    confirmLabel?: string,
  ) => void;
  closeConfirm: () => void;

  showToast: (
    type: ToastMessage['type'],
    title: string,
    description?: string,
  ) => void;
  dismissToast: (id: string) => void;
  navigateToTasksWithFilter: (opts?: {
    courseId?: string;
    status?: string;
    search?: string;
  }) => void;
  pendingTaskFilter: {
    courseId?: string;
    status?: string;
    search?: string;
  } | null;
  clearPendingTaskFilter: () => void;
}

const CampusContext = createContext<CampusContextValue | null>(null);

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);

  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [pendingTaskFilter, setPendingTaskFilter] = useState<{
    courseId?: string;
    status?: string;
    search?: string;
  } | null>(null);

  // Local fallback initial state
  const [profile, setProfile] = useState<UserProfile>(() =>
    readLS<UserProfile>(LS_KEYS.profile, createDefaultProfile()),
  );
  const [courses, setCourses] = useState<Course[]>(() =>
    readLS<Course[]>(LS_KEYS.courses, createStarterCourses()),
  );
  const [tasks, setTasks] = useState<Task[]>(() =>
    readLS<Task[]>(LS_KEYS.tasks, createStarterTasks()),
  );
  const [dismissedIds, setDismissedIds] = useState<string[]>(() =>
    readLS<string[]>(LS_KEYS.dismissed, []),
  );
  const [buttonConfigs, setButtonConfigs] = useState<
    Record<ButtonActionId, ButtonConfig>
  >(() =>
    mergeButtonConfigs(
      readLS<Partial<Record<ButtonActionId, Partial<ButtonConfig>>> | null>(
        LS_KEYS.buttonConfigs,
        null,
      ),
    ),
  );
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = readLS<ThemeMode | null>(LS_KEYS.theme, null);
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastTimers = useRef<Map<string, number>>(new Map());

  const [taskModalState, setTaskModalState] = useState<{
    open: boolean;
    task: Task | null;
    defaultCourseId?: string;
    defaultDueDate?: string;
  }>({ open: false, task: null });

  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);

  const [courseModalState, setCourseModalState] = useState<{
    open: boolean;
    course: Course | null;
  }>({ open: false, course: null });

  const [confirmState, setConfirmState] = useState<ConfirmState>({
    open: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const showToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = generateSafeId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      const timer = window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
        toastTimers.current.delete(id);
      }, 3600);
      toastTimers.current.set(id, timer);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimers.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      toastTimers.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const timers = toastTimers.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);

  // Apply Tailwind v4 `.dark` class cleanly to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    writeLS(LS_KEYS.theme, theme);
  }, [theme]);

  // Persist local mode state to localStorage when signed out
  useEffect(() => {
    if (!authReady || user) return;
    writeLS(LS_KEYS.profile, profile);
  }, [authReady, user, profile]);

  useEffect(() => {
    if (!authReady || user) return;
    writeLS(LS_KEYS.courses, courses);
  }, [authReady, user, courses]);

  useEffect(() => {
    if (!authReady || user) return;
    writeLS(LS_KEYS.tasks, tasks);
  }, [authReady, user, tasks]);

  useEffect(() => {
    if (!authReady || user) return;
    writeLS(LS_KEYS.dismissed, dismissedIds);
  }, [authReady, user, dismissedIds]);

  useEffect(() => {
    if (!authReady || user) return;
    writeLS(LS_KEYS.buttonConfigs, buttonConfigs);
  }, [authReady, user, buttonConfigs]);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);
      if (!fbUser) {
        // Return smoothly to local data
        setProfile(readLS<UserProfile>(LS_KEYS.profile, createDefaultProfile()));
        setCourses(readLS<Course[]>(LS_KEYS.courses, createStarterCourses()));
        setTasks(readLS<Task[]>(LS_KEYS.tasks, createStarterTasks()));
        setDismissedIds(readLS<string[]>(LS_KEYS.dismissed, []));
        setButtonConfigs(
          mergeButtonConfigs(
            readLS<Partial<Record<ButtonActionId, Partial<ButtonConfig>>> | null>(
              LS_KEYS.buttonConfigs,
              null,
            ),
          ),
        );
        setDataLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  // Firestore real-time listeners when authenticated
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid || !user) return;
    setDataLoading(true);
    let profileLoaded = false;
    let coursesLoaded = false;
    let tasksLoaded = false;
    const markReady = () => {
      if (profileLoaded && coursesLoaded && tasksLoaded) {
        setDataLoading(false);
      }
    };

    const userDocRef = doc(db, 'users', uid);

    // Ensure profile exists on first Google login
    (async () => {
      try {
        const snap = await getDoc(userDocRef);
        if (!snap.exists()) {
          const safeName =
            sanitizeString(
              user.displayName || user.email?.split('@')[0] || 'Mahasiswa',
              SCHEMA_LIMITS.nameMax,
            ) || 'Mahasiswa';
          const safeEmail = sanitizeString(
            user.email || 'mahasiswa@kampus.ac.id',
            SCHEMA_LIMITS.emailMax,
          );
          const safePhoto = sanitizeString(
            user.photoURL || DEFAULT_AVATAR_URL,
            SCHEMA_LIMITS.photoUrlMax,
          );
          const initialTheme: ThemeMode = theme === 'dark' ? 'dark' : 'light';
          await setDoc(userDocRef, {
            uid,
            name: safeName,
            email: safeEmail,
            photoURL: safePhoto,
            programStudi: 'Sistem Informasi',
            semester: 4,
            theme: initialTheme,
            notificationsEnabled: true,
            reminderDays: [0, 1, 3],
            reminderTime: '08:00',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    })();

    const unsubProfile = onSnapshot(
      userDocRef,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          const nextProfile: UserProfile = {
            uid: String(d.uid || uid),
            name: String(d.name || 'Mahasiswa'),
            email: String(d.email || user.email || ''),
            photoURL: String(d.photoURL || DEFAULT_AVATAR_URL),
            programStudi: String(d.programStudi || ''),
            semester: Number(d.semester || 1),
            theme: d.theme === 'dark' ? 'dark' : 'light',
            notificationsEnabled: Boolean(d.notificationsEnabled ?? true),
            reminderDays: Array.isArray(d.reminderDays)
              ? d.reminderDays.map(Number).filter((n) => !Number.isNaN(n))
              : [0, 1, 3],
            reminderTime: String(d.reminderTime || '08:00'),
          };
          setProfile(nextProfile);
          setThemeState(nextProfile.theme);
        }
        profileLoaded = true;
        markReady();
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      },
    );

    const coursesPath = `users/${uid}/courses`;
    const coursesQuery = query(
      collection(db, coursesPath),
      where('ownerId', '==', uid),
      limit(100),
    );
    const unsubCourses = onSnapshot(
      coursesQuery,
      (snap) => {
        const list: Course[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: String(d.ownerId || uid),
            name: String(d.name || ''),
            code: String(d.code || ''),
            lecturer: String(d.lecturer || ''),
            schedule: String(d.schedule || ''),
            color: String(d.color || '#4F46E5'),
            credits: Number(d.credits || 2),
          };
        });
        list.sort((a, b) => a.name.localeCompare(b.name, 'id'));
        setCourses(list);
        coursesLoaded = true;
        markReady();
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, coursesPath);
      },
    );

    const tasksPath = `users/${uid}/tasks`;
    const tasksQuery = query(
      collection(db, tasksPath),
      where('ownerId', '==', uid),
      limit(200),
    );
    const unsubTasks = onSnapshot(
      tasksQuery,
      (snap) => {
        const list: Task[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: String(d.ownerId || uid),
            title: String(d.title || ''),
            courseId: String(d.courseId || ''),
            courseName: String(d.courseName || ''),
            lecturer: String(d.lecturer || ''),
            description: String(d.description || ''),
            assignedDate: String(d.assignedDate || ''),
            dueDate: String(d.dueDate || ''),
            dueTime: String(d.dueTime || '23:59'),
            priority:
              d.priority === 'Tinggi' || d.priority === 'Rendah'
                ? d.priority
                : 'Sedang',
            status:
              d.status === 'Selesai' || d.status === 'Sedang Dikerjakan'
                ? d.status
                : 'Belum Dikerjakan',
            attachmentUrl: String(d.attachmentUrl || ''),
            attachmentLabel: String(d.attachmentLabel || ''),
            completedAt: String(d.completedAt || ''),
          };
        });
        setTasks(list);
        tasksLoaded = true;
        markReady();
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, tasksPath);
      },
    );

    const dismissedPath = `users/${uid}/dismissedNotifications`;
    const dismissedQuery = query(
      collection(db, dismissedPath),
      where('ownerId', '==', uid),
      limit(200),
    );
    const unsubDismissed = onSnapshot(
      dismissedQuery,
      (snap) => {
        setDismissedIds(snap.docs.map((d) => d.id));
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, dismissedPath);
      },
    );

    const btnPath = `users/${uid}/buttonConfigs`;
    const btnQuery = query(
      collection(db, btnPath),
      where('ownerId', '==', uid),
      limit(20),
    );
    const unsubButtons = onSnapshot(
      btnQuery,
      (snap) => {
        const overrides: Partial<Record<ButtonActionId, Partial<ButtonConfig>>> = {};
        snap.docs.forEach((docSnap) => {
          const id = docSnap.id as ButtonActionId;
          if (BUTTON_ORDER.includes(id)) {
            const d = docSnap.data();
            overrides[id] = {
              label: typeof d.label === 'string' ? d.label : undefined,
              icon: typeof d.icon === 'string' ? d.icon : undefined,
              color: typeof d.color === 'string' ? d.color : undefined,
              size: d.size,
              shape: d.shape,
              position: d.position,
              enabled: typeof d.enabled === 'boolean' ? d.enabled : undefined,
            };
          }
        });
        setButtonConfigs(mergeButtonConfigs(overrides));
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, btnPath);
      },
    );

    return () => {
      unsubProfile();
      unsubCourses();
      unsubTasks();
      unsubDismissed();
      unsubButtons();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, uid]);

  // ---------- Auth Handlers ----------
  const loginWithGoogle = useCallback(async () => {
    setSyncBusy(true);
    try {
      await signInWithGoogle();
      showToast(
        'success',
        'Berhasil masuk dengan Google',
        'Data tugas Anda kini tersinkronisasi di cloud.',
      );
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes('popup-closed-by-user')
          ? 'Login dibatalkan.'
          : 'Gagal masuk dengan Google. Silakan coba lagi.';
      showToast('error', 'Autentikasi Gagal', msg);
    } finally {
      setSyncBusy(false);
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    setSyncBusy(true);
    try {
      await signOutUser();
      showToast(
        'info',
        'Berhasil keluar',
        'Anda kembali ke mode penyimpanan lokal.',
      );
    } catch {
      showToast('error', 'Gagal keluar dari akun');
    } finally {
      setSyncBusy(false);
    }
  }, [showToast]);

  // ---------- Theme & Profile ----------
  const setTheme = useCallback(
    async (mode: ThemeMode) => {
      setThemeState(mode);
      setProfile((prev) => ({ ...prev, theme: mode }));
      if (uid) {
        try {
          await updateDoc(doc(db, 'users', uid), {
            theme: mode,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
        }
      }
    },
    [uid],
  );

  const toggleTheme = useCallback(async () => {
    await setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const updateProfile = useCallback(
    async (
      data: Pick<
        UserProfile,
        'name' | 'programStudi' | 'semester' | 'photoURL'
      >,
    ) => {
      const name = sanitizeString(data.name, SCHEMA_LIMITS.nameMax);
      const programStudi = sanitizeString(
        data.programStudi,
        SCHEMA_LIMITS.programStudiMax,
      );
      const semester = Math.min(
        SCHEMA_LIMITS.semesterMax,
        Math.max(SCHEMA_LIMITS.semesterMin, Math.round(Number(data.semester) || 1)),
      );
      const photoURL = sanitizeString(data.photoURL, SCHEMA_LIMITS.photoUrlMax);
      if (!name) {
        showToast('error', 'Nama tidak boleh kosong');
        return;
      }

      if (uid) {
        try {
          await updateDoc(doc(db, 'users', uid), {
            name,
            programStudi,
            semester,
            photoURL,
            updatedAt: serverTimestamp(),
          });
          showToast('success', 'Profil diperbarui', 'Perubahan tersimpan ke cloud.');
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
        }
      } else {
        setProfile((prev) => ({
          ...prev,
          name,
          programStudi,
          semester,
          photoURL,
        }));
        showToast('success', 'Profil diperbarui');
      }
    },
    [uid, showToast],
  );

  const updatePreferences = useCallback(
    async (
      data: Pick<
        UserProfile,
        'theme' | 'notificationsEnabled' | 'reminderDays' | 'reminderTime'
      >,
    ) => {
      const cleanDays = Array.from(
        new Set(
          data.reminderDays
            .map((n) => Math.round(Number(n)))
            .filter((n) => Number.isFinite(n) && n >= 0 && n <= 14),
        ),
      )
        .sort((a, b) => a - b)
        .slice(0, SCHEMA_LIMITS.reminderDaysMaxItems);
      const cleanTime = SCHEMA_LIMITS.timePattern.test(data.reminderTime)
        ? data.reminderTime
        : '08:00';
      const nextTheme: ThemeMode = data.theme === 'dark' ? 'dark' : 'light';

      setThemeState(nextTheme);
      if (uid) {
        try {
          await updateDoc(doc(db, 'users', uid), {
            theme: nextTheme,
            notificationsEnabled: Boolean(data.notificationsEnabled),
            reminderDays: cleanDays,
            reminderTime: cleanTime,
            updatedAt: serverTimestamp(),
          });
          showToast(
            'success',
            'Pengaturan disimpan',
            'Preferensi pengingat dan tampilan diperbarui.',
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
        }
      } else {
        setProfile((prev) => ({
          ...prev,
          theme: nextTheme,
          notificationsEnabled: Boolean(data.notificationsEnabled),
          reminderDays: cleanDays,
          reminderTime: cleanTime,
        }));
        showToast('success', 'Pengaturan disimpan');
      }
    },
    [uid, showToast],
  );

  // ---------- Course CRUD ----------
  const addCourse = useCallback(
    async (input: CourseInput) => {
      const id = generateSafeId('mk');
      const ownerId = uid || 'local-student';
      const clean: Course = {
        id,
        ownerId,
        name: sanitizeString(input.name, SCHEMA_LIMITS.courseNameMax),
        code: sanitizeString(input.code, SCHEMA_LIMITS.courseCodeMax).toUpperCase(),
        lecturer: sanitizeString(input.lecturer, SCHEMA_LIMITS.lecturerMax),
        schedule: sanitizeString(input.schedule, SCHEMA_LIMITS.scheduleMax),
        color: SCHEMA_LIMITS.hexColorPattern.test(input.color)
          ? input.color
          : '#4F46E5',
        credits: Math.min(
          SCHEMA_LIMITS.creditsMax,
          Math.max(SCHEMA_LIMITS.creditsMin, Math.round(Number(input.credits) || 3)),
        ),
      };
      if (uid) {
        try {
          await setDoc(doc(db, `users/${uid}/courses`, id), {
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          showToast('success', 'Mata kuliah ditambahkan', clean.name);
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.CREATE,
            `users/${uid}/courses/${id}`,
          );
        }
      } else {
        setCourses((prev) =>
          [...prev, clean].sort((a, b) => a.name.localeCompare(b.name, 'id')),
        );
        showToast('success', 'Mata kuliah ditambahkan', clean.name);
      }
    },
    [uid, showToast],
  );

  const updateCourse = useCallback(
    async (courseId: string, input: CourseInput) => {
      const name = sanitizeString(input.name, SCHEMA_LIMITS.courseNameMax);
      const code = sanitizeString(
        input.code,
        SCHEMA_LIMITS.courseCodeMax,
      ).toUpperCase();
      const lecturer = sanitizeString(input.lecturer, SCHEMA_LIMITS.lecturerMax);
      const schedule = sanitizeString(input.schedule, SCHEMA_LIMITS.scheduleMax);
      const color = SCHEMA_LIMITS.hexColorPattern.test(input.color)
        ? input.color
        : '#4F46E5';
      const credits = Math.min(
        SCHEMA_LIMITS.creditsMax,
        Math.max(SCHEMA_LIMITS.creditsMin, Math.round(Number(input.credits) || 3)),
      );

      if (uid) {
        try {
          const batch = writeBatch(db);
          batch.update(doc(db, `users/${uid}/courses`, courseId), {
            name,
            code,
            lecturer,
            schedule,
            color,
            credits,
            updatedAt: serverTimestamp(),
          });
          const linked = tasks.filter((t) => t.courseId === courseId);
          linked.forEach((t) => {
            batch.update(doc(db, `users/${uid}/tasks`, t.id), {
              courseName: name,
              lecturer: t.lecturer || lecturer,
              updatedAt: serverTimestamp(),
            });
          });
          await batch.commit();
          showToast('success', 'Mata kuliah diperbarui', name);
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.UPDATE,
            `users/${uid}/courses/${courseId}`,
          );
        }
      } else {
        setCourses((prev) =>
          prev
            .map((c) =>
              c.id === courseId
                ? { ...c, name, code, lecturer, schedule, color, credits }
                : c,
            )
            .sort((a, b) => a.name.localeCompare(b.name, 'id')),
        );
        setTasks((prev) =>
          prev.map((t) =>
            t.courseId === courseId
              ? { ...t, courseName: name, lecturer: t.lecturer || lecturer }
              : t,
          ),
        );
        showToast('success', 'Mata kuliah diperbarui', name);
      }
    },
    [uid, tasks, showToast],
  );

  const deleteCourse = useCallback(
    async (courseId: string) => {
      const target = courses.find((c) => c.id === courseId);
      const linked = tasks.filter((t) => t.courseId === courseId);
      if (uid) {
        try {
          const batch = writeBatch(db);
          linked.forEach((t) => {
            batch.delete(doc(db, `users/${uid}/tasks`, t.id));
          });
          batch.delete(doc(db, `users/${uid}/courses`, courseId));
          await batch.commit();
          showToast(
            'success',
            'Mata kuliah dihapus',
            target ? `${target.name} berhasil dihapus.` : undefined,
          );
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.DELETE,
            `users/${uid}/courses/${courseId}`,
          );
        }
      } else {
        setCourses((prev) => prev.filter((c) => c.id !== courseId));
        setTasks((prev) => prev.filter((t) => t.courseId !== courseId));
        showToast(
          'success',
          'Mata kuliah dihapus',
          target ? `${target.name} berhasil dihapus.` : undefined,
        );
      }
    },
    [uid, courses, tasks, showToast],
  );

  // ---------- Task CRUD ----------
  const addTask = useCallback(
    async (input: TaskInput) => {
      const course = courses.find((c) => c.id === input.courseId);
      if (!course) {
        showToast('error', 'Pilih mata kuliah terlebih dahulu');
        return;
      }
      const id = generateSafeId('tsk');
      const ownerId = uid || 'local-student';
      const completedAt =
        input.status === 'Selesai'
          ? new Date().toISOString().slice(0, SCHEMA_LIMITS.completedAtMax)
          : '';
      const clean: Task = {
        id,
        ownerId,
        title: sanitizeString(input.title, SCHEMA_LIMITS.taskTitleMax),
        courseId: course.id,
        courseName: sanitizeString(course.name, SCHEMA_LIMITS.courseNameMax),
        lecturer: sanitizeString(
          input.lecturer || course.lecturer,
          SCHEMA_LIMITS.lecturerMax,
        ),
        description: sanitizeString(
          input.description,
          SCHEMA_LIMITS.taskDescriptionMax,
        ),
        assignedDate: input.assignedDate,
        dueDate: input.dueDate,
        dueTime: SCHEMA_LIMITS.timePattern.test(input.dueTime)
          ? input.dueTime
          : '23:59',
        priority: input.priority,
        status: input.status,
        attachmentUrl: sanitizeString(
          input.attachmentUrl,
          SCHEMA_LIMITS.attachmentUrlMax,
        ),
        attachmentLabel: sanitizeString(
          input.attachmentLabel,
          SCHEMA_LIMITS.attachmentLabelMax,
        ),
        completedAt,
      };
      if (uid) {
        try {
          await setDoc(doc(db, `users/${uid}/tasks`, id), {
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          showToast('success', 'Tugas ditambahkan', clean.title);
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.CREATE,
            `users/${uid}/tasks/${id}`,
          );
        }
      } else {
        setTasks((prev) => [clean, ...prev]);
        showToast('success', 'Tugas ditambahkan', clean.title);
      }
    },
    [uid, courses, showToast],
  );

  const updateTask = useCallback(
    async (taskId: string, input: TaskInput) => {
      const course = courses.find((c) => c.id === input.courseId);
      if (!course) {
        showToast('error', 'Mata kuliah tidak valid');
        return;
      }
      const prevTask = tasks.find((t) => t.id === taskId);
      const completedAt =
        input.status === 'Selesai'
          ? (prevTask?.completedAt || new Date().toISOString()).slice(
              0,
              SCHEMA_LIMITS.completedAtMax,
            )
          : '';
      const patch = {
        title: sanitizeString(input.title, SCHEMA_LIMITS.taskTitleMax),
        courseId: course.id,
        courseName: sanitizeString(course.name, SCHEMA_LIMITS.courseNameMax),
        lecturer: sanitizeString(
          input.lecturer || course.lecturer,
          SCHEMA_LIMITS.lecturerMax,
        ),
        description: sanitizeString(
          input.description,
          SCHEMA_LIMITS.taskDescriptionMax,
        ),
        assignedDate: input.assignedDate,
        dueDate: input.dueDate,
        dueTime: SCHEMA_LIMITS.timePattern.test(input.dueTime)
          ? input.dueTime
          : '23:59',
        priority: input.priority,
        status: input.status,
        attachmentUrl: sanitizeString(
          input.attachmentUrl,
          SCHEMA_LIMITS.attachmentUrlMax,
        ),
        attachmentLabel: sanitizeString(
          input.attachmentLabel,
          SCHEMA_LIMITS.attachmentLabelMax,
        ),
        completedAt,
      };
      if (uid) {
        try {
          await updateDoc(doc(db, `users/${uid}/tasks`, taskId), {
            ...patch,
            updatedAt: serverTimestamp(),
          });
          showToast('success', 'Tugas diperbarui', patch.title);
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.UPDATE,
            `users/${uid}/tasks/${taskId}`,
          );
        }
      } else {
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
        );
        showToast('success', 'Tugas diperbarui', patch.title);
      }
    },
    [uid, courses, tasks, showToast],
  );

  const updateTaskStatus = useCallback(
    async (taskId: string, status: TaskStatus) => {
      const target = tasks.find((t) => t.id === taskId);
      const completedAt =
        status === 'Selesai'
          ? new Date().toISOString().slice(0, SCHEMA_LIMITS.completedAtMax)
          : '';
      if (uid) {
        try {
          await updateDoc(doc(db, `users/${uid}/tasks`, taskId), {
            status,
            completedAt,
            updatedAt: serverTimestamp(),
          });
          showToast(
            'success',
            status === 'Selesai'
              ? 'Tugas ditandai selesai'
              : `Status diubah ke ${status}`,
            target?.title,
          );
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.UPDATE,
            `users/${uid}/tasks/${taskId}`,
          );
        }
      } else {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === taskId ? { ...t, status, completedAt } : t,
          ),
        );
        showToast(
          'success',
          status === 'Selesai'
            ? 'Tugas ditandai selesai'
            : `Status diubah ke ${status}`,
          target?.title,
        );
      }
    },
    [uid, tasks, showToast],
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      const target = tasks.find((t) => t.id === taskId);
      if (uid) {
        try {
          await deleteDoc(doc(db, `users/${uid}/tasks`, taskId));
          if (detailTaskId === taskId) setDetailTaskId(null);
          showToast(
            'success',
            'Tugas dihapus',
            target?.title,
          );
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.DELETE,
            `users/${uid}/tasks/${taskId}`,
          );
        }
      } else {
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        if (detailTaskId === taskId) setDetailTaskId(null);
        showToast('success', 'Tugas dihapus', target?.title);
      }
    },
    [uid, tasks, detailTaskId, showToast],
  );

  // ---------- Seeding Helper (Explicit User Action Only) ----------
  const seedSampleData = useCallback(async () => {
    const ownerId = uid || 'local-student';
    const sampleCourses = createStarterCourses(ownerId);
    const sampleTasks = createStarterTasks(ownerId);
    if (uid) {
      setSyncBusy(true);
      try {
        const batch = writeBatch(db);
        sampleCourses.forEach((course) => {
          batch.set(doc(db, `users/${uid}/courses`, course.id), {
            ...course,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
        sampleTasks.forEach((task) => {
          batch.set(doc(db, `users/${uid}/tasks`, task.id), {
            ...task,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
        await batch.commit();
        showToast(
          'success',
          'Data contoh berhasil dimuat',
          `${sampleCourses.length} mata kuliah dan ${sampleTasks.length} tugas ditambahkan.`,
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      } finally {
        setSyncBusy(false);
      }
    } else {
      setCourses(sampleCourses);
      setTasks(sampleTasks);
      setDismissedIds([]);
      showToast(
        'success',
        'Data contoh berhasil dimuat',
        `${sampleCourses.length} mata kuliah dan ${sampleTasks.length} tugas siap digunakan.`,
      );
    }
  }, [uid, showToast]);

  const resetLocalData = useCallback(() => {
    setCourses(createStarterCourses());
    setTasks(createStarterTasks());
    setProfile(createDefaultProfile());
    setDismissedIds([]);
    showToast('info', 'Data lokal dikembalikan ke bawaan');
  }, [showToast]);

  // ---------- Deadline Reminders ----------
  const notifications = useMemo<DeadlineNotification[]>(() => {
    if (!profile.notificationsEnabled) return [];
    const daysSet = new Set(profile.reminderDays);
    const items: DeadlineNotification[] = [];

    tasks.forEach((task) => {
      if (task.status === 'Selesai') return;
      const daysLeft = getDaysUntilDue(task.dueDate);
      let tag: string | null = null;
      let urgency: 'overdue' | 'today' | 'soon' = 'soon';
      let label = '';
      let message = '';

      if (daysLeft < 0) {
        tag = 'overdue';
        urgency = 'overdue';
        label = `Terlambat ${Math.abs(daysLeft)} hari`;
        message = `Deadline telah lewat sejak ${Math.abs(daysLeft)} hari yang lalu. Segera selesaikan atau perbarui status.`;
      } else if (daysLeft === 0 && daysSet.has(0)) {
        tag = 'h0';
        urgency = 'today';
        label = 'Deadline Hari Ini';
        message = `Harus dikumpulkan hari ini pukul ${task.dueTime}.`;
      } else if (daysLeft === 1 && daysSet.has(1)) {
        tag = 'h1';
        urgency = 'soon';
        label = 'Besok (H-1)';
        message = `Deadline tersisa 1 hari lagi pukul ${task.dueTime}.`;
      } else if (
        daysLeft > 1 &&
        daysLeft <= Math.max(3, ...profile.reminderDays, 0) &&
        (daysSet.has(daysLeft) || (daysLeft <= 3 && daysSet.has(3)))
      ) {
        tag = `h${daysLeft}`;
        urgency = 'soon';
        label = `Pengingat H-${daysLeft}`;
        message = `Deadline dalam ${daysLeft} hari lagi pukul ${task.dueTime}.`;
      }

      if (tag) {
        const id = `notif-${task.id}-${tag}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
        items.push({
          id,
          taskId: task.id,
          taskTitle: task.title,
          courseName: task.courseName,
          dueDate: task.dueDate,
          dueTime: task.dueTime,
          daysLeft,
          urgency,
          label,
          message,
          dismissed: dismissedIds.includes(id),
        });
      }
    });

    return items.sort((a, b) => a.daysLeft - b.daysLeft);
  }, [tasks, profile.notificationsEnabled, profile.reminderDays, dismissedIds]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.dismissed).length,
    [notifications],
  );

  const dismissNotification = useCallback(
    async (notifId: string) => {
      if (dismissedIds.includes(notifId)) return;
      if (uid) {
        try {
          await setDoc(doc(db, `users/${uid}/dismissedNotifications`, notifId), {
            id: notifId,
            ownerId: uid,
            dismissedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.CREATE,
            `users/${uid}/dismissedNotifications/${notifId}`,
          );
        }
      } else {
        setDismissedIds((prev) => [...prev, notifId]);
      }
    },
    [uid, dismissedIds],
  );

  const markAllNotificationsRead = useCallback(async () => {
    const unread = notifications.filter((n) => !n.dismissed);
    if (unread.length === 0) return;
    if (uid) {
      try {
        const batch = writeBatch(db);
        unread.forEach((n) => {
          batch.set(doc(db, `users/${uid}/dismissedNotifications`, n.id), {
            id: n.id,
            ownerId: uid,
            dismissedAt: serverTimestamp(),
          });
        });
        await batch.commit();
        showToast('info', 'Semua notifikasi ditandai dibaca');
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.WRITE,
          `users/${uid}/dismissedNotifications`,
        );
      }
    } else {
      setDismissedIds((prev) => Array.from(new Set([...prev, ...unread.map((n) => n.id)])));
      showToast('info', 'Semua notifikasi ditandai dibaca');
    }
  }, [uid, notifications, showToast]);

  // ---------- Action Button Customization ----------
  const updateButtonConfig = useCallback(
    async (
      id: ButtonActionId,
      patch: Partial<
        Pick<
          ButtonConfig,
          'label' | 'icon' | 'color' | 'size' | 'shape' | 'position' | 'enabled'
        >
      >,
    ) => {
      const current = buttonConfigs[id] || DEFAULT_BUTTON_CONFIGS[id];
      const next: ButtonConfig = {
        ...current,
        label: sanitizeString(
          patch.label ?? current.label,
          SCHEMA_LIMITS.buttonLabelMax,
        ) || DEFAULT_BUTTON_CONFIGS[id].label,
        icon: sanitizeString(
          patch.icon ?? current.icon,
          SCHEMA_LIMITS.buttonIconMax,
        ) || DEFAULT_BUTTON_CONFIGS[id].icon,
        color:
          patch.color && SCHEMA_LIMITS.hexColorPattern.test(patch.color)
            ? patch.color.toUpperCase()
            : current.color,
        size: patch.size ?? current.size,
        shape: patch.shape ?? current.shape,
        position: patch.position ?? current.position,
        enabled:
          typeof patch.enabled === 'boolean' ? patch.enabled : current.enabled,
      };

      setButtonConfigs((prev) => ({ ...prev, [id]: next }));

      if (uid) {
        try {
          await setDoc(doc(db, `users/${uid}/buttonConfigs`, id), {
            id,
            ownerId: uid,
            label: next.label,
            icon: next.icon,
            color: next.color,
            size: next.size,
            shape: next.shape,
            position: next.position,
            enabled: next.enabled,
            updatedAt: serverTimestamp(),
          });
          showToast(
            'success',
            `Tombol "${next.name}" diperbarui`,
            'Perubahan langsung diterapkan dan tersinkronisasi.',
          );
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.WRITE,
            `users/${uid}/buttonConfigs/${id}`,
          );
        }
      } else {
        showToast(
          'success',
          `Tombol "${next.name}" diperbarui`,
          'Perubahan langsung diterapkan ke seluruh halaman.',
        );
      }
    },
    [uid, buttonConfigs, showToast],
  );

  const resetButtonConfig = useCallback(
    async (id: ButtonActionId) => {
      const def = DEFAULT_BUTTON_CONFIGS[id];
      setButtonConfigs((prev) => ({ ...prev, [id]: { ...def } }));
      if (uid) {
        try {
          await deleteDoc(doc(db, `users/${uid}/buttonConfigs`, id));
          showToast('info', `Tombol "${def.name}" dikembalikan ke default`);
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.DELETE,
            `users/${uid}/buttonConfigs/${id}`,
          );
        }
      } else {
        showToast('info', `Tombol "${def.name}" dikembalikan ke default`);
      }
    },
    [uid, showToast],
  );

  const resetAllButtonConfigs = useCallback(async () => {
    setButtonConfigs(mergeButtonConfigs(null));
    if (uid) {
      try {
        const batch = writeBatch(db);
        BUTTON_ORDER.forEach((id) => {
          batch.delete(doc(db, `users/${uid}/buttonConfigs`, id));
        });
        await batch.commit();
        showToast('success', 'Semua tombol dikembalikan ke pengaturan default');
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.DELETE,
          `users/${uid}/buttonConfigs`,
        );
      }
    } else {
      showToast('success', 'Semua tombol dikembalikan ke pengaturan default');
    }
  }, [uid, showToast]);

  // ---------- Modal Helpers ----------
  const openCreateTaskModal = useCallback(
    (opts?: { courseId?: string; dueDate?: string }) => {
      if (courses.length === 0) {
        showToast(
          'info',
          'Tambahkan mata kuliah dahulu',
          'Buat minimal satu mata kuliah sebelum menambahkan tugas.',
        );
        setCourseModalState({ open: true, course: null });
        return;
      }
      setTaskModalState({
        open: true,
        task: null,
        defaultCourseId: opts?.courseId,
        defaultDueDate: opts?.dueDate,
      });
    },
    [courses.length, showToast],
  );

  const openEditTaskModal = useCallback((task: Task) => {
    setDetailTaskId(null);
    setTaskModalState({ open: true, task });
  }, []);

  const closeTaskModal = useCallback(() => {
    setTaskModalState({ open: false, task: null });
  }, []);

  const detailTask = useMemo(
    () => (detailTaskId ? tasks.find((t) => t.id === detailTaskId) ?? null : null),
    [detailTaskId, tasks],
  );

  const openDetailTask = useCallback((task: Task) => {
    setDetailTaskId(task.id);
  }, []);

  const closeDetailTask = useCallback(() => {
    setDetailTaskId(null);
  }, []);

  const openCreateCourseModal = useCallback(() => {
    setCourseModalState({ open: true, course: null });
  }, []);

  const openEditCourseModal = useCallback((course: Course) => {
    setCourseModalState({ open: true, course });
  }, []);

  const closeCourseModal = useCallback(() => {
    setCourseModalState({ open: false, course: null });
  }, []);

  const requestConfirm = useCallback(
    (
      title: string,
      message: string,
      onConfirm: () => Promise<void> | void,
      confirmLabel = 'Hapus',
    ) => {
      setConfirmState({ open: true, title, message, onConfirm, confirmLabel });
    },
    [],
  );

  const closeConfirm = useCallback(() => {
    setConfirmState((prev) => ({ ...prev, open: false }));
  }, []);

  const navigateToTasksWithFilter = useCallback(
    (opts?: { courseId?: string; status?: string; search?: string }) => {
      setPendingTaskFilter(opts || null);
      setActivePage('tasks');
    },
    [],
  );

  const clearPendingTaskFilter = useCallback(() => {
    setPendingTaskFilter(null);
  }, []);

  const value = useMemo<CampusContextValue>(
    () => ({
      user,
      authReady,
      dataLoading,
      isCloudSynced: Boolean(user),
      syncBusy,
      activePage,
      setActivePage,
      globalSearch,
      setGlobalSearch,
      profile,
      courses,
      tasks,
      notifications,
      unreadNotificationCount,
      theme,
      toasts,
      loginWithGoogle,
      logout,
      toggleTheme,
      setTheme,
      updateProfile,
      updatePreferences,
      addTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      addCourse,
      updateCourse,
      deleteCourse,
      seedSampleData,
      resetLocalData,
      dismissNotification,
      markAllNotificationsRead,
      buttonConfigs,
      updateButtonConfig,
      resetButtonConfig,
      resetAllButtonConfigs,
      taskModalState,
      openCreateTaskModal,
      openEditTaskModal,
      closeTaskModal,
      detailTask,
      openDetailTask,
      closeDetailTask,
      courseModalState,
      openCreateCourseModal,
      openEditCourseModal,
      closeCourseModal,
      confirmState,
      requestConfirm,
      closeConfirm,
      showToast,
      dismissToast,
      navigateToTasksWithFilter,
      pendingTaskFilter,
      clearPendingTaskFilter,
    }),
    [
      user,
      authReady,
      dataLoading,
      syncBusy,
      activePage,
      globalSearch,
      profile,
      courses,
      tasks,
      notifications,
      unreadNotificationCount,
      theme,
      toasts,
      loginWithGoogle,
      logout,
      toggleTheme,
      setTheme,
      updateProfile,
      updatePreferences,
      addTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      addCourse,
      updateCourse,
      deleteCourse,
      seedSampleData,
      resetLocalData,
      dismissNotification,
      markAllNotificationsRead,
      buttonConfigs,
      updateButtonConfig,
      resetButtonConfig,
      resetAllButtonConfigs,
      taskModalState,
      openCreateTaskModal,
      openEditTaskModal,
      closeTaskModal,
      detailTask,
      openDetailTask,
      closeDetailTask,
      courseModalState,
      openCreateCourseModal,
      openEditCourseModal,
      closeCourseModal,
      confirmState,
      requestConfirm,
      closeConfirm,
      showToast,
      dismissToast,
      navigateToTasksWithFilter,
      pendingTaskFilter,
      clearPendingTaskFilter,
    ],
  );

  return (
    <CampusContext.Provider value={value}>{children}</CampusContext.Provider>
  );
}

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) {
    throw new Error('useCampus harus digunakan di dalam CampusProvider');
  }
  return ctx;
}
