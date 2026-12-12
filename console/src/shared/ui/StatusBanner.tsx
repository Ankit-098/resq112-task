export interface StatusBannerProps {
  readonly tone: 'info' | 'warning' | 'error';
  readonly message: string;
  readonly onDismiss?: () => void;
}

/** TODO: implement shared status banner used by ReconnectBanner and claim errors */
export function StatusBanner({ tone, message }: StatusBannerProps) {
  return (
    <div role="status" data-tone={tone}>
      TODO: StatusBanner ({message})
    </div>
  );
}
