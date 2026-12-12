import type { ReactNode } from 'react';

export interface AppLayoutProps {
  readonly banner: ReactNode;
  readonly queue: ReactNode;
  readonly map: ReactNode;
  readonly announcer: ReactNode;
}

/** TODO: implement dispatch console split layout */
export function AppLayout({ banner, queue, map, announcer }: AppLayoutProps) {
  return (
    <div>
      {announcer}
      {banner}
      <main>
        {queue}
        {map}
      </main>
    </div>
  );
}
