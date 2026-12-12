export interface LiveAnnouncerProps {
  readonly announcement: string | null;
}

/** TODO: implement aria-live region for P1 incident announcements */
export function LiveAnnouncer({ announcement }: LiveAnnouncerProps) {
  return (
    <div aria-live="assertive" aria-atomic="true">
      {announcement ?? 'TODO: LiveAnnouncer'}
    </div>
  );
}
