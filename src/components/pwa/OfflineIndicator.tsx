import React, { useState, useEffect } from 'react';
import { WifiOff, ShieldCheck } from 'lucide-react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-16 sm:bottom-6 left-1/2 -translate-x-1/2 z-[90] flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-600/90 backdrop-blur-lg text-white font-bold text-xs shadow-2xl border border-amber-400/40 animate-fade-in">
      <WifiOff className="w-4 h-4 animate-pulse text-amber-200" />
      <span>وضع عدم الاتصال — يتم استخدام البيانات المحفوظة محلياً (PWA Cache).</span>
    </div>
  );
};
