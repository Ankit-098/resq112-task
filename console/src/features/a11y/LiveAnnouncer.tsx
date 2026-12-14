export interface LiveAnnouncerProps {
  readonly announcement: string | null;
}

/**
 * Visually hidden `aria-live="assertive"` region announcing newly arriving P1 incidents.
 */
export function LiveAnnouncer({ announcement }: LiveAnnouncerProps) {
  return (
    <div
      data-testid="p1-live-announcer"
      className="sr-only"
      aria-live="assertive"
      aria-atomic="true"
    >
      {announcement ?? ''}
    </div>
  );
}
