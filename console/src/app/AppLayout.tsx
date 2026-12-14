import { useMemo, type ReactNode } from 'react';
import { selectAmbulanceViews } from '@/features/ambulances/model/selectors';
import { useAmbulancesStore } from '@/features/ambulances/store';
import { selectOpenIncidentQueue } from '@/features/incidents/model/selectors';
import { useIncidentsStore } from '@/features/incidents/store';
import { useLiveStatusStore } from '@/features/live/liveStatusStore';
import { useNow } from '@/shared/hooks/useNow';

import { BeaconIcon } from '@/shared/ui/Icons';

export interface AppLayoutProps {
  readonly banner: ReactNode;
  readonly queue: ReactNode;
  readonly map: ReactNode;
  readonly announcer: ReactNode;
}

/**
 * Top-level split layout combining the live status header, banner, queue sidebar, and map pane.
 */
export function AppLayout({ banner, queue, map, announcer }: AppLayoutProps) {
  const connectionState = useLiveStatusStore((s) => s.connectionState);
  const incidentsById = useIncidentsStore((s) => s.byId);
  const ambulancesById = useAmbulancesStore((s) => s.byId);
  const nowMs = useNow(1000);

  const openIncidents = useMemo(
    () => selectOpenIncidentQueue({ byId: incidentsById }),
    [incidentsById],
  );
  const p1Count = useMemo(
    () => openIncidents.filter((inc) => inc.priority === 1).length,
    [openIncidents],
  );
  const staleUnits = useMemo(
    () => selectAmbulanceViews({ byId: ambulancesById }, nowMs).filter((a) => a.isStale).length,
    [ambulancesById, nowMs],
  );

  const connectionLabel =
    connectionState === 'connected'
      ? 'Live'
      : connectionState === 'reconnecting'
        ? 'Reconnecting…'
        : connectionState === 'connecting'
          ? 'Connecting…'
          : 'Disconnected';

  return (
    <div className="console-shell">
      {announcer}
      <header className="console-header">
        <div className="console-header__brand">
          <span className="console-header__badge">
            <BeaconIcon width={14} height={14} /> 112
          </span>
          <h1 className="console-header__title">ResQ112 Dispatch Console</h1>
        </div>

        <div className="console-header__metrics">
          <span className="metric-pill">
            Open <strong>{openIncidents.length}</strong>
          </span>
          <span className="metric-pill metric-pill--p1">
            P1 <strong>{p1Count}</strong>
          </span>
          <span className="metric-pill metric-pill--stale">
            Stale units <strong>{staleUnits}</strong>
          </span>
          <span className={`connection-pill connection-pill--${connectionState}`}>
            <span className="connection-pill__dot" aria-hidden="true" />
            {connectionLabel}
          </span>
        </div>
      </header>
      {banner}
      <main className="console-main">
        {queue}
        <section className="console-map-pane">{map}</section>
      </main>
    </div>
  );
}
