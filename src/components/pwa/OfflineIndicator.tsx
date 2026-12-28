import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-5 z-40 flex items-center gap-2 rounded-xl border border-[#2C3835] bg-[#111417]/95 dark:bg-[#182A24]/95 px-3.5 py-2 text-[12px] font-medium text-[#F1F5F3] shadow-lg backdrop-blur-sm"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#89C2AE] shrink-0" />
      <span>Offline mode · Saved locally</span>
    </div>
  );
};
