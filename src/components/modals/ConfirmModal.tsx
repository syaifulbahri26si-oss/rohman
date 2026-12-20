import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { ActionButton } from '../common/ActionButton';

export function ConfirmModal() {
  const { confirmState, closeConfirm } = useCampus();
  const [busy, setBusy] = useState(false);

  if (!confirmState.open) return null;

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await confirmState.onConfirm();
      closeConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 shadow-2xl p-6 animate-modal-enter">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={closeConfirm}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Tutup dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3
          id="confirm-modal-title"
          className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white"
        >
          {confirmState.title}
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {confirmState.message}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <ActionButton
            actionId="cancel"
            forceShow
            onClick={closeConfirm}
            disabled={busy}
          />
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            className="rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Memproses...' : confirmState.confirmLabel || 'Hapus'}
          </button>
        </div>
      </div>
    </div>
  );
}
