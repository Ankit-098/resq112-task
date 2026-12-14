import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useIncidentsStore } from '@/features/incidents/store';
import { useSelectionStore } from '@/features/selection/store';
import { makeIncident } from '@/test/fixtures';
import * as incidentsApi from '../api/incidentsApi';
import { IncidentQueue } from './IncidentQueue';

describe('IncidentQueue', () => {
  beforeEach(() => {
    useIncidentsStore.setState({ byId: {} });
    useSelectionStore.setState({ selectedIncidentId: null });
    vi.restoreAllMocks();
  });

  it('renders P1 incidents first and oldest incidents first within the same priority', () => {
    useIncidentsStore.getState().applySnapshot([
      makeIncident({ id: 'p3-old', priority: 3, createdAt: 1000 }),
      makeIncident({ id: 'p1-new', priority: 1, createdAt: 3000 }),
      makeIncident({ id: 'p1-old', priority: 1, createdAt: 1000 }),
      makeIncident({ id: 'p2-mid', priority: 2, createdAt: 2000 }),
    ]);

    render(<IncidentQueue />);
    const options = screen.getAllByRole('option');
    expect(options.map((el) => el.getAttribute('data-incident-id'))).toEqual([
      'p1-old',
      'p1-new',
      'p2-mid',
      'p3-old',
    ]);
  });

  it('hides closed incidents from the queue', () => {
    useIncidentsStore.getState().applySnapshot([
      makeIncident({ id: 'open-1', status: 'new', priority: 2 }),
      makeIncident({ id: 'closed-1', status: 'closed', priority: 1 }),
    ]);

    render(<IncidentQueue />);
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(1);
    expect(options[0]?.getAttribute('data-incident-id')).toBe('open-1');
  });

  it('supports keyboard navigation and selection', () => {
    useIncidentsStore.getState().applySnapshot([
      makeIncident({ id: 'inc-a', priority: 1, createdAt: 1000 }),
      makeIncident({ id: 'inc-b', priority: 2, createdAt: 2000 }),
    ]);

    render(<IncidentQueue />);
    const listbox = screen.getByRole('listbox', { name: /incident queue/i });

    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    expect(useSelectionStore.getState().selectedIncidentId).toBe('inc-a');

    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    expect(useSelectionStore.getState().selectedIncidentId).toBe('inc-b');

    fireEvent.keyDown(listbox, { key: 'ArrowUp' });
    expect(useSelectionStore.getState().selectedIncidentId).toBe('inc-a');
  });

  it('shows a clear message when claim returns 412 precondition failed', async () => {
    useIncidentsStore.getState().applySnapshot([
      makeIncident({ id: 'inc-412', version: 1, priority: 1, status: 'new' }),
    ]);

    vi.spyOn(incidentsApi, 'claimIncident').mockResolvedValue({
      kind: 'changed',
      title: 'Incident changed since you loaded it',
      version: 2,
    });
    vi.spyOn(incidentsApi, 'fetchIncidents').mockResolvedValue([
      makeIncident({ id: 'inc-412', version: 2, priority: 1, status: 'claimed', claimedBy: 'op-9' }),
    ]);

    render(<IncidentQueue />);
    const claimBtn = screen.getByRole('button', { name: /claim incident inc-412/i });
    fireEvent.click(claimBtn);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/changed since you loaded it/i);
    });
  });

  it('shows who claimed the incident when claim returns 409 conflict', async () => {
    useIncidentsStore.getState().applySnapshot([
      makeIncident({ id: 'inc-409', version: 1, priority: 1, status: 'new' }),
    ]);

    vi.spyOn(incidentsApi, 'claimIncident').mockResolvedValue({
      kind: 'alreadyClaimed',
      title: 'Already claimed',
      claimedBy: 'operator-7',
    });
    vi.spyOn(incidentsApi, 'fetchIncidents').mockResolvedValue([
      makeIncident({
        id: 'inc-409',
        version: 2,
        priority: 1,
        status: 'claimed',
        claimedBy: 'operator-7',
      }),
    ]);

    render(<IncidentQueue />);
    fireEvent.click(screen.getByRole('button', { name: /claim incident inc-409/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/operator-7/i);
    });
  });
});
