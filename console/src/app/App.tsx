import { LiveAnnouncer } from '@/features/a11y/LiveAnnouncer';
import { IncidentQueue } from '@/features/incidents/components/IncidentQueue';
import { useNewP1Announcements } from '@/features/incidents/hooks/useNewP1Announcements';
import { ReconnectBanner } from '@/features/live/ReconnectBanner';
import { useLiveFeed } from '@/features/live/useLiveFeed';
import { MapView } from '@/features/map/MapView';
import { AppLayout } from './AppLayout';

export function App() {
  useLiveFeed();
  const announcement = useNewP1Announcements();

  return (
    <AppLayout
      announcer={<LiveAnnouncer announcement={announcement} />}
      banner={<ReconnectBanner />}
      queue={<IncidentQueue />}
      map={<MapView />}
    />
  );
}
