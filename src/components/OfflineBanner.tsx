import { WifiOff } from 'lucide-react';

export function OfflineBanner({ online }: { online: boolean }) {
  if (online) return null;
  return (
    <div className="offline-banner" role="status">
      <WifiOff size={17} aria-hidden="true" />
      <span>You are offline. Everything you do is saved on this device.</span>
    </div>
  );
}
