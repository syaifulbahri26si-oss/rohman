import { useEffect, useState } from 'react';
import {
  Bell,
  Cloud,
  Database,
  HardDrive,
  LogOut,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sun,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { DEFAULT_AVATAR_URL, SCHEMA_LIMITS, ThemeMode } from '../../types/campus';
import { ActionButton } from '../common/ActionButton';
import { PWAInstallButton } from '../common/PWAInstallButton';

const REMINDER_OPTIONS = [
  { day: 3, label: '3 hari sebelum deadline (H-3)' },
  { day: 1, label: '1 hari sebelum deadline (H-1)' },
  { day: 0, label: 'Pada hari deadline (Hari H)' },
];

export function SettingsView() {
  const {
    profile,
    user,
    isCloudSynced,
    syncBusy,
    theme,
    loginWithGoogle,
    logout,
    updateProfile,
    updatePreferences,
    seedSampleData,
    resetLocalData,
    requestConfirm,
    setActivePage,
  } = useCampus();

  const [name, setName] = useState(profile.name);
  const [programStudi, setProgramStudi] = useState(profile.programStudi);
  const [semester, setSemester] = useState(profile.semester);
  const [photoURL, setPhotoURL] = useState(profile.photoURL);
  const [avatarError, setAvatarError] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [notificationsEnabled, setNotificationsEnabled] = useState(
    profile.notificationsEnabled,
  );
  const [reminderDays, setReminderDays] = useState<number[]>(profile.reminderDays);
  const [reminderTime, setReminderTime] = useState(profile.reminderTime);
  const [selectedTheme, setSelectedTheme] = useState<ThemeMode>(theme);
  const [savingPrefs, setSavingPrefs] = useState(false);

  useEffect(() => {
    setName(profile.name);
    setProgramStudi(profile.programStudi);
    setSemester(profile.semester);
    setPhotoURL(profile.photoURL);
    setNotificationsEnabled(profile.notificationsEnabled);
    setReminderDays(profile.reminderDays);
    setReminderTime(profile.reminderTime);
    setSelectedTheme(theme);
    setAvatarError(false);
  }, [profile, theme]);

  const toggleDay = (day: number) => {
    setReminderDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b),
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        name,
        programStudi,
        semester,
        photoURL: photoURL.trim() || DEFAULT_AVATAR_URL,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      await updatePreferences({
        theme: selectedTheme,
        notificationsEnabled,
        reminderDays,
        reminderTime,
      });
    } finally {
      setSavingPrefs(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all';

  const initials = (name || 'M')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6 max-w-4xl animate-page-enter">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Profil & Pengaturan
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Kelola identitas mahasiswa, sinkronisasi akun, tema tampilan, dan waktu pengingat.
        </p>
      </div>

      {/* Cloud Account & Sync Card */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                isCloudSynced
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {isCloudSynced ? (
                <Cloud className="h-5 w-5" />
              ) : (
                <HardDrive className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {isCloudSynced
                  ? 'Terhubung ke Cloud Firebase'
                  : 'Penyimpanan Lokal Aktif'}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                {isCloudSynced
                  ? `Masuk sebagai ${user?.email}. Data tugas & mata kuliah tersinkronisasi otomatis antarperangkat.`
                  : 'Data saat ini disimpan di browser ini. Masuk dengan Google untuk mencadangkan dan menyinkronkan ke semua perangkat.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isCloudSynced ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    requestConfirm(
                      'Muat Data Contoh?',
                      'Aksi ini akan menambahkan 5 mata kuliah contoh dan 10 tugas contoh ke akun cloud Anda.',
                      seedSampleData,
                      'Muat Data',
                    )
                  }
                  disabled={syncBusy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  <Database className="h-3.5 w-3.5" />
                  Muat Contoh
                </button>
                <button
                  type="button"
                  onClick={logout}
                  disabled={syncBusy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() =>
                    requestConfirm(
                      'Reset Data Lokal?',
                      'Seluruh data lokal akan dikembalikan ke daftar mata kuliah dan tugas bawaan.',
                      resetLocalData,
                      'Reset Data',
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Lokal
                </button>
                <button
                  type="button"
                  onClick={loginWithGoogle}
                  disabled={syncBusy}
                  className="rounded-xl bg-[#0f2147] dark:bg-indigo-600 hover:bg-[#163063] dark:hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {syncBusy ? 'Menghubungkan...' : 'Masuk dengan Google'}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          {avatarError ? (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#0f2147] dark:bg-indigo-600 text-lg font-bold text-white">
              {initials}
            </div>
          ) : (
            <img
              src={photoURL || DEFAULT_AVATAR_URL}
              alt={name}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="h-16 w-16 shrink-0 rounded-full object-cover bg-slate-200 dark:bg-slate-700"
            />
          )}
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Profil Mahasiswa
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {profile.email} · {programStudi || 'Program Studi'} · Semester {semester}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Nama Lengkap Mahasiswa
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={SCHEMA_LIMITS.nameMax}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Email Akun
            </label>
            <input
              type="email"
              value={profile.email}
              disabled
              className={`${inputClass} opacity-65 cursor-not-allowed`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Program Studi
            </label>
            <input
              type="text"
              value={programStudi}
              onChange={(e) => setProgramStudi(e.target.value)}
              maxLength={SCHEMA_LIMITS.programStudiMax}
              placeholder="Contoh: Sistem Informasi"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Semester Saat Ini
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(Number(e.target.value))}
              className={inputClass}
            >
              {Array.from({ length: 14 }, (_, i) => i + 1).map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            URL Foto Profil <span className="text-slate-400 font-normal">(opsional)</span>
          </label>
          <input
            type="url"
            value={photoURL}
            onChange={(e) => {
              setPhotoURL(e.target.value);
              setAvatarError(false);
            }}
            maxLength={SCHEMA_LIMITS.photoUrlMax}
            placeholder="https://..."
            className={inputClass}
          />
        </div>

        <div className="flex justify-end pt-2">
          <ActionButton
            actionId="save"
            type="submit"
            disabled={savingProfile}
            overrideLabel={savingProfile ? 'Menyimpan...' : undefined}
          />
        </div>
      </form>

      {/* Customize Action Buttons Shortcut */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Kustomisasi Tombol Aksi
              </h2>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                Ubah label, ikon, warna, ukuran, bentuk, posisi, dan status aktif seluruh tombol aksi di CampusTask.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('buttons')}
            className="inline-flex items-center justify-center rounded-xl bg-[#0f2147] dark:bg-indigo-600 hover:bg-[#163063] dark:hover:bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Buka Kustomisasi Tombol
          </button>
        </div>
      </section>

      {/* Install PWA App Card */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Aplikasi CampusTask (PWA)
              </h2>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                Pasang CampusTask di layar utama HP atau desktop agar dapat dibuka lebih cepat dan tetap berjalan saat offline.
              </p>
            </div>
          </div>
          <div className="shrink-0">
            <PWAInstallButton />
          </div>
        </div>
      </section>

      {/* Theme & Reminder Settings */}
      <form
        onSubmit={handleSavePreferences}
        className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 p-6 space-y-6"
      >
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Tampilan & Pengingat Otomatis
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Atur preferensi mode tema serta jadwal notifikasi sebelum deadline.
          </p>
        </div>

        {/* Theme Switch */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              {
                id: 'light',
                label: 'Mode Terang',
                desc: 'Tampilan bersih & cerah untuk belajar siang hari.',
                icon: Sun,
              },
              {
                id: 'dark',
                label: 'Mode Gelap',
                desc: 'Nuansa biru navy gelap yang nyaman di malam hari.',
                icon: Moon,
              },
            ] as const
          ).map(({ id, label, desc, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedTheme(id)}
              className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                selectedTheme === id
                  ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <Icon
                className={`h-5 w-5 mt-0.5 shrink-0 ${
                  selectedTheme === id
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-400'
                }`}
              />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {label}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {desc}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Notifications Toggle */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Bell className="h-5 w-5 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Aktifkan Notifikasi Pengingat Deadline
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tampilkan pengingat otomatis di ikon lonceng navbar untuk tugas mendekati atau melewati deadline.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notificationsEnabled}
              onClick={() => setNotificationsEnabled((v) => !v)}
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                notificationsEnabled
                  ? 'bg-indigo-600'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                  notificationsEnabled ? 'translate-x-5.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <div className={notificationsEnabled ? 'space-y-4' : 'space-y-4 opacity-50 pointer-events-none'}>
            <div className="space-y-2 pl-8">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Jadwal Pengingat
              </p>
              {REMINDER_OPTIONS.map((opt) => (
                <label
                  key={opt.day}
                  className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={reminderDays.includes(opt.day)}
                    onChange={() => toggleDay(opt.day)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>

            <div className="pl-8 max-w-xs">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Waktu Pengingat Harian
              </label>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <ActionButton
            actionId="save"
            type="submit"
            disabled={savingPrefs}
            overrideLabel={savingPrefs ? 'Menyimpan...' : undefined}
          />
        </div>
      </form>
    </div>
  );
}
