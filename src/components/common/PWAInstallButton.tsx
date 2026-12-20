import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  fullWidth?: boolean;
}

export function PWAInstallButton({
  compact = false,
  fullWidth = false,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  // In non-compact Settings card or when installable/iOS, always provide clear install flow
  if (!isInstallable && !isIOS && compact) return null;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors cursor-pointer whitespace-nowrap ${
          compact
            ? 'bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300 px-3 py-2 text-xs'
            : 'bg-[#0f2147] dark:bg-indigo-600 hover:bg-[#163063] dark:hover:bg-indigo-500 text-white px-4 py-2.5 text-sm shadow-sm'
        } ${fullWidth ? 'w-full' : ''}`}
      >
        {isIOS && !isInstallable ? (
          <Smartphone className="h-4 w-4 shrink-0" />
        ) : (
          <Download className="h-4 w-4 shrink-0" />
        )}
        <span>{compact ? 'Install App' : 'Install CampusTask'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl animate-modal-enter">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                <Share className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Tutup panduan"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h3
              id="pwa-guide-title"
              className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              {isIOS
                ? 'Install di iPhone / iPad'
                : 'Cara Install CampusTask'}
            </h3>
            {isIOS ? (
              <ol className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed list-decimal list-inside">
                <li>
                  Ketuk tombol <strong>Bagikan (Share)</strong> di bilah Safari.
                </li>
                <li>
                  Gulir ke bawah lalu pilih{' '}
                  <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.
                </li>
                <li>Ketuk <strong>Tambah</strong> di pojok kanan atas.</li>
              </ol>
            ) : (
              <ol className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed list-decimal list-inside">
                <li>
                  Buka aplikasi ini melalui Google Chrome atau Microsoft Edge.
                </li>
                <li>
                  Klik ikon <strong>Install</strong> di sisi kanan kolom alamat
                  browser, atau buka menu titik tiga →{' '}
                  <strong>Install CampusTask</strong>.
                </li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-xl bg-[#0f2147] dark:bg-indigo-600 hover:bg-[#163063] dark:hover:bg-indigo-500 py-2.5 text-sm font-semibold text-white cursor-pointer transition-colors"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
