import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useNewP1Announcements } from '@/features/incidents/hooks/useNewP1Announcements';
import { useIncidentsStore } from '@/features/incidents/store';
import { useLiveStatusStore } from '@/features/live/liveStatusStore';
import { makeIncident } from '@/test/fixtures';
import { LiveAnnouncer } from './LiveAnnouncer';

function AnnouncerHarness() {
  const announcement = useNewP1Announcements();
  return <LiveAnnouncer announcement={announcement} />;
}

describe('LiveAnnouncer', () => {
  beforeEach(() => {
    useIncidentsStore.setState({ byId: {} });
    useLiveStatusStore.setState({
      connectionState: 'connecting',
      lastSyncedAt: null,
      errorMessage: null,
    });
  });

  it('does not announce P1 incidents loaded in the initial snapshot', () => {
    render(<AnnouncerHarness />);

    act(() => {
      useIncidentsStore.getState().applySnapshot([
        makeIncident({ id: 'p1-initial', priority: 1, status: 'new' }),
      ]);
      useLiveStatusStore.getState().setLastSyncedAt(1000);
    });

    const region = screen.getByTestId('p1-live-announcer');
    expect(region).toHaveTextContent('');
  });

  it('announces a newly arriving P1 incident through the aria-live region', () => {
    render(<AnnouncerHarness />);

    act(() => {
      useIncidentsStore.getState().applySnapshot([
        makeIncident({ id: 'p1-initial', priority: 1, status: 'new' }),
      ]);
      useLiveStatusStore.getState().setLastSyncedAt(1000);
    });

    act(() => {
      useIncidentsStore.getState().upsertIncident(
        makeIncident({ id: 'p1-fresh-999', priority: 1, status: 'new' }),
      );
    });

    const region = screen.getByTestId('p1-live-announcer');
    expect(region).toHaveAttribute('aria-live', 'assertive');
    expect(region).toHaveTextContent(/new p1 incident/i);
    expect(region).toHaveTextContent(/p1-fresh/i);
  });
});
