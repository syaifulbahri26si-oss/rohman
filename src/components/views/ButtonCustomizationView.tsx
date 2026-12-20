import { useMemo, useState } from 'react';
import { ArrowLeft, Pencil, RotateCcw } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { BUTTON_ORDER, isButtonConfigModified } from '../../lib/buttonConfig';
import { ButtonConfig } from '../../types/campus';
import { ActionButtonPreview } from '../common/ActionButton';
import { ButtonEditModal } from '../modals/ButtonEditModal';

const SIZE_LABELS: Record<ButtonConfig['size'], string> = {
  sm: 'Kecil',
  md: 'Sedang',
  lg: 'Besar',
};

const SHAPE_LABELS: Record<ButtonConfig['shape'], string> = {
  rounded: 'Rounded',
  pill: 'Pill',
  square: 'Square',
};

const POSITION_LABELS: Record<ButtonConfig['position'], string> = {
  left: 'Kiri',
  center: 'Tengah',
  right: 'Kanan',
};

export function ButtonCustomizationView() {
  const {
    buttonConfigs,
    updateButtonConfig,
    resetButtonConfig,
    resetAllButtonConfigs,
    requestConfirm,
    setActivePage,
  } = useCampus();

  const [editingId, setEditingId] = useState<ButtonConfig['id'] | null>(null);

  const orderedButtons = useMemo(
    () => BUTTON_ORDER.map((id) => buttonConfigs[id]),
    [buttonConfigs],
  );

  const activeCount = orderedButtons.filter((b) => b.enabled).length;
  const modifiedCount = orderedButtons.filter((b) => isButtonConfigModified(b)).length;

  const handleResetAll = () => {
    requestConfirm(
      'Reset Semua Tombol ke Default?',
      'Seluruh 11 tombol aksi akan dikembalikan ke label, ikon, warna, ukuran, bentuk, posisi, dan status bawaan CampusTask.',
      resetAllButtonConfigs,
      'Reset Semua',
    );
  };

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => setActivePage('settings')}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Pengaturan
          </button>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Kustomisasi Tombol
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Ubah tampilan, label, ikon, ukuran, bentuk, dan posisi tombol aksi di seluruh halaman tanpa mengubah fungsinya.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetAll}
          disabled={modifiedCount === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111c33] hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap self-start"
        >
          <RotateCcw className="h-4 w-4" />
          Reset ke Default
        </button>
      </div>

      {/* Compact Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 px-5 py-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Tombol
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {orderedButtons.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 px-5 py-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Status Aktif
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {activeCount} / {orderedButtons.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 px-5 py-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Sudah Dikustomisasi
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
            {modifiedCount}
          </p>
        </div>
      </div>

      {/* Button Configuration Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {orderedButtons.map((cfg) => {
          const modified = isButtonConfigModified(cfg);
          return (
            <article
              key={cfg.id}
              className="flex flex-col rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200/80 dark:border-slate-800 overflow-hidden transition-all hover:border-indigo-300 dark:hover:border-indigo-700/70"
            >
              {/* Live Button Preview Area */}
              <div className="flex h-28 items-center justify-center bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 px-5">
                <ActionButtonPreview
                  config={cfg}
                  badgeCount={cfg.id === 'notification' ? 2 : undefined}
                />
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {cfg.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      Label tampil: &ldquo;{cfg.label}&rdquo;
                      {modified ? ' · Diubah' : ''}
                    </p>
                  </div>

                  {/* Quick Enable/Disable Switch */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={cfg.enabled}
                    aria-label={`${cfg.enabled ? 'Nonaktifkan' : 'Aktifkan'} tombol ${cfg.name}`}
                    onClick={() => updateButtonConfig(cfg.id, { enabled: !cfg.enabled })}
                    className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                      cfg.enabled ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                        cfg.enabled ? 'translate-x-5.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* Spec Summary (Zero-pill clean text separators) */}
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs border-t border-slate-100 dark:border-slate-800 pt-3.5">
                  <div>
                    <dt className="text-slate-400 dark:text-slate-500">Ikon</dt>
                    <dd className="mt-0.5 font-mono font-medium text-slate-700 dark:text-slate-200 truncate">
                      {cfg.icon}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 dark:text-slate-500">Warna</dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 font-mono font-medium text-slate-700 dark:text-slate-200">
                      <span
                        className="h-3 w-3 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: cfg.color }}
                      />
                      {cfg.color.toUpperCase()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 dark:text-slate-500">Ukuran &amp; Bentuk</dt>
                    <dd className="mt-0.5 font-medium text-slate-700 dark:text-slate-200">
                      {SIZE_LABELS[cfg.size]} · {SHAPE_LABELS[cfg.shape]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 dark:text-slate-500">Status &amp; Posisi</dt>
                    <dd
                      className={`mt-0.5 font-medium ${
                        cfg.enabled
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {cfg.enabled ? 'Aktif' : 'Nonaktif'} · {POSITION_LABELS[cfg.position]}
                    </dd>
                  </div>
                </dl>

                {/* Card Actions */}
                <div className="mt-auto flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(cfg.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0f2147] dark:bg-indigo-600 hover:bg-[#163063] dark:hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  {modified && (
                    <button
                      type="button"
                      onClick={() => resetButtonConfig(cfg.id)}
                      title={`Kembalikan ${cfg.name} ke default`}
                      aria-label={`Kembalikan ${cfg.name} ke default`}
                      className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <ButtonEditModal
        config={editingId ? buttonConfigs[editingId] : null}
        onClose={() => setEditingId(null)}
      />
    </div>
  );
}
