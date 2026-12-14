import { CheckCircleIcon, ShieldCheckIcon } from '@/shared/ui/Icons';

export interface ClaimButtonProps {
  readonly incidentId: string;
  readonly version: number;
  readonly disabled?: boolean;
  readonly isClaiming?: boolean;
  readonly onClaim: (id: string, version: number) => void;
}

/**
 * Action button for claiming an open incident using its current version.
 */
export function ClaimButton({
  incidentId,
  version,
  disabled = false,
  isClaiming = false,
  onClaim,
}: ClaimButtonProps) {
  return (
    <button
      type="button"
      className="claim-button"
      disabled={disabled || isClaiming}
      aria-label={`Claim incident ${incidentId}`}
      onClick={(event) => {
        event.stopPropagation();
        onClaim(incidentId, version);
      }}
      onKeyDown={(event) => {
        // Prevent Enter/Space on the button from bubbling to the listbox keyboard handler.
        event.stopPropagation();
      }}
    >
      {disabled ? <CheckCircleIcon width={13} height={13} /> : <ShieldCheckIcon width={13} height={13} />}
      <span>{isClaiming ? 'Claiming…' : disabled ? 'Claimed' : 'Claim'}</span>
    </button>
  );
}
