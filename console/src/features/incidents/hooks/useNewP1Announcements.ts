import { useEffect, useRef, useState } from 'react';
import { useLiveStatusStore } from '@/features/live/liveStatusStore';
import { useIncidentsStore } from '../store';

/**
 * Observes incoming incidents after the initial snapshot sync completes and returns
 * a screen-reader announcement string whenever a new open P1 incident arrives.
 */
export function useNewP1Announcements(): string | null {
  const byId = useIncidentsStore((s) => s.byId);
  const lastSyncedAt = useLiveStatusStore((s) => s.lastSyncedAt);

  const initializedRef = useRef(false);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const [announcement, setAnnouncement] = useState<string | null>(null);

  useEffect(() => {
    const ids = Object.keys(byId);

    // Wait for the initial REST snapshot to land before announcing new P1 arrivals.
    if (!initializedRef.current) {
      if (lastSyncedAt === null) {
        return;
      }
      seenIdsRef.current = new Set(ids);
      initializedRef.current = true;
      return;
    }

    const newP1 = Object.values(byId).find(
      (inc) => inc.priority === 1 && inc.status !== 'closed' && !seenIdsRef.current.has(inc.id),
    );

    for (const id of ids) {
      seenIdsRef.current.add(id);
    }

    if (newP1) {
      setAnnouncement(`New P1 incident ${newP1.id.slice(0, 8)} reported.`);
    }
  }, [byId, lastSyncedAt]);

  return announcement;
}
