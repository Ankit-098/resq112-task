import { StatusBanner } from '@/shared/ui/StatusBanner';
import { useLiveStatusStore } from './liveStatusStore';

/**
 * Displays a visible warning/error banner whenever the live WebSocket feed drops or fails to sync.
 */
export function ReconnectBanner() {
  const connectionState = useLiveStatusStore((s) => s.connectionState);
  const errorMessage = useLiveStatusStore((s) => s.errorMessage);

  if (connectionState === 'reconnecting') {
    return (
      <StatusBanner
        tone="warning"
        message="Reconnecting to live dispatch feed… Resyncing snapshot on recovery."
      />
    );
  }

  if (errorMessage) {
    return <StatusBanner tone="error" message={`Live sync error: ${errorMessage}`} />;
  }

  return null;
}
