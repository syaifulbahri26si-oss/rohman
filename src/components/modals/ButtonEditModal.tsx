import { useEffect, useState } from 'react';
import { RotateCcw, Save, X } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import {
  BUTTON_COLOR_PRESETS,
  BUTTON_ICON_NAMES,
  DEFAULT_BUTTON_CONFIGS,
} from '../../lib/buttonConfig';
import {
  ButtonConfig,
  ButtonPosition,
  ButtonShape,
  ButtonSize,
  SCHEMA_LIMITS,
} from '../../types/campus';
import { ActionButtonPreview, DynamicButtonIcon } from '../common/ActionButton';

interface ButtonEditModalProps {
  config: ButtonConfig | null;
  onClose: () => void;
}

const SIZE_OPTIONS: { id: ButtonSize; label: string }[] = [
  { id: 'sm', label: 'Kecil' },
  { id: 'md', label: 'Sedang' },
  { id: 'lg', label: 'Besar' },
];

const SHAPE_OPTIONS: { id: ButtonShape; label: string }[] = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'pill', label: 'Pill' },
  { id: 'square', label: 'Square' },
];

const POSITION_OPTIONS: { id: ButtonPosition; label: string }[] = [
  { id: 'left', label: 'Kiri' },
  { id: 'center', label: 'Tengah' },
  { id: 'right', label: 'Kanan' },
];

export function ButtonEditModal({ config, onClose }: ButtonEditModalProps) {
  const { updateButtonConfig, resetButtonConfig } = useCampus();

  const [draft, setDraft] = useState<ButtonConfig | null>(null);
  const [labelError, setLabelError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (config) {
      setDraft({ ...config });
      setLabelError('');
    } else {
      setDraft(null);
    }
  }, [config]);

  if (!config || !draft) return null;

  const def = DEFAULT_BUTTON_CONFIGS[config.id];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLabel = draft.label.trim();
    if (!cleanLabel) {
      setLabelError('Nama / label tombol wajib diisi.');
      return;
    }
    if (cleanLabel.length > SCHEMA_LIMITS.buttonLabelMax) {
      setLabelError(`Maksimal ${SCHEMA_LIMITS.buttonLabelMax} karakter.`);
      return;
    }
    const cleanColor = SCHEMA_LIMITS.hexColorPattern.test(draft.color)
      ? draft.color.toUpperCase()
      : def.color;

    setSaving(true);
    try {
      await updateButtonConfig(config.id, {
        label: cleanLabel,
        icon: draft.icon,
        color: cleanColor,
        size: draft.size,
        shape: draft.shape,
        position: draft.position,
        enabled: draft.enabled,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleResetSingle = async () => {
    setSaving(true);
    try {
      await resetButtonConfig(config.id);
      setDraft({ ...def });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="btn-edit-modal-title"
    >
      <div className="my-auto w-full max-w-xl rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-modal-enter">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3
              id="btn-edit-modal-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              Edit Tombol: {config.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {config.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Live Preview Stage */}
          <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-5">
            <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mb-3 text-center">
              Preview Langsung
            </p>
            <div
              className={`flex items-center w-full ${
                draft.position === 'left'
                  ? 'justify-start'
                  : draft.position === 'center'
                    ? 'justify-center'
                    : 'justify-end'
              }`}
            >
              <ActionButtonPreview
                config={draft}
                badgeCount={config.id === 'notification' ? 3 : undefined}
              />
            </div>
            {!draft.enabled && (
              <p className="mt-2.5 text-center text-[11px] text-amber-600 dark:text-amber-400">
                Tombol ini sedang dinonaktifkan dan akan disembunyikan di halaman terkait.
              </p>
            )}
          </div>

          {/* Label Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nama / Label Tombol
              </label>
              <span className="font-mono text-[11px] tabular-nums text-slate-400">
                {draft.label.length}/{SCHEMA_LIMITS.buttonLabelMax}
              </span>
            </div>
            <input
              type="text"
              value={draft.label}
              onChange={(e) => {
                setDraft({ ...draft, label: e.target.value });
                setLabelError('');
              }}
              maxLength={SCHEMA_LIMITS.buttonLabelMax}
              placeholder={def.label}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {labelError && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{labelError}</p>
            )}
          </div>

          {/* Color Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Warna Tombol
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {BUTTON_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  title={preset.name}
                  onClick={() => setDraft({ ...draft, color: preset.hex })}
                  className={`h-8 w-8 rounded-full transition-transform cursor-pointer ${
                    draft.color.toUpperCase() === preset.hex.toUpperCase()
                      ? 'scale-110 ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-[#111c33]'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: preset.hex }}
                  aria-label={`Pilih warna ${preset.name}`}
                />
              ))}
              <label
                title="Pilih warna kustom"
                className="flex h-8 items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 px-2.5 text-[11px] font-mono text-slate-600 dark:text-slate-300 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <input
                  type="color"
                  value={
                    SCHEMA_LIMITS.hexColorPattern.test(draft.color)
                      ? draft.color
                      : def.color
                  }
                  onChange={(e) => setDraft({ ...draft, color: e.target.value.toUpperCase() })}
                  className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                />
                <span>{draft.color.toUpperCase()}</span>
              </label>
            </div>
          </div>

          {/* Icon Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Ikon Tombol <span className="font-mono text-slate-400 font-normal">({draft.icon})</span>
            </label>
            <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/50 p-2.5 max-h-36 overflow-y-auto">
              {BUTTON_ICON_NAMES.map((iconName) => {
                const active = draft.icon === iconName;
                return (
                  <button
                    key={iconName}
                    type="button"
                    title={iconName}
                    onClick={() => setDraft({ ...draft, icon: iconName })}
                    aria-label={`Pilih ikon ${iconName}`}
                    className={`flex h-9 w-full items-center justify-center rounded-lg transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0f2147] dark:bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    <DynamicButtonIcon name={iconName} className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size, Shape & Position Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Ukuran
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
                {SIZE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, size: opt.id })}
                    className={`rounded-lg py-1.5 text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      draft.size === opt.id
                        ? 'bg-white dark:bg-[#1a2947] text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Bentuk
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
                {SHAPE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, shape: opt.id })}
                    className={`rounded-lg py-1.5 text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      draft.shape === opt.id
                        ? 'bg-white dark:bg-[#1a2947] text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Posisi
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
                {POSITION_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, position: opt.id })}
                    className={`rounded-lg py-1.5 text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      draft.position === opt.id
                        ? 'bg-white dark:bg-[#1a2947] text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Enable / Disable Toggle */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Status Tombol
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {draft.enabled
                  ? 'Aktif dan tampil di seluruh halaman terkait.'
                  : 'Nonaktif (disembunyikan sementara tanpa menghapus fungsinya).'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={draft.enabled}
              onClick={() => setDraft({ ...draft, enabled: !draft.enabled })}
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                draft.enabled ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                  draft.enabled ? 'translate-x-5.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handleResetSingle}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset ke Default
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f2147] dark:bg-indigo-600 hover:bg-[#163063] dark:hover:bg-indigo-500 px-5 py-2 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
