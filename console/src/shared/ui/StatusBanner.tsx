import { AlertTriangleIcon, BeaconIcon, CheckCircleIcon } from './Icons';

export interface StatusBannerProps {
  readonly tone: 'info' | 'warning' | 'error';
  readonly message: string;
  readonly onDismiss?: () => void;
}

/**
 * Shared accessible banner component used for live-feed reconnect status and claim errors.
 */
export function StatusBanner({ tone, message, onDismiss }: StatusBannerProps) {
  return (
    <div
      className={`status-banner status-banner--${tone}`}
      role={tone === 'error' ? 'alert' : 'status'}
      data-tone={tone}
    >
      <span className="status-banner__content">
        {tone === 'error' ? (
          <AlertTriangleIcon />
        ) : tone === 'warning' ? (
          <BeaconIcon />
        ) : (
          <CheckCircleIcon />
        )}
        <span className="status-banner__message">{message}</span>
      </span>
      {onDismiss ? (
        <button
          type="button"
          className="status-banner__dismiss"
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          Dismiss
        </button>
      ) : null}
    </div>
  );
}
