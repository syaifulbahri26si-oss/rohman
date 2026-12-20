import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-4 left-4 z-[75] flex items-center gap-2 rounded-xl bg-amber-600 text-white px-4 py-2 text-xs font-semibold shadow-lg animate-toast-enter"
      role="status"
      aria-live="polite"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>Mode Offline — Menggunakan data tersimpan</span>
    </div>
  );
}
