export interface ClaimButtonProps {
  readonly incidentId: string;
  readonly version: number;
  readonly disabled?: boolean;
  readonly onClaim: (id: string, version: number) => void;
}

/** TODO: implement claim button component */
export function ClaimButton({ incidentId }: ClaimButtonProps) {
  return (
    <button type="button" disabled>
      TODO: ClaimButton ({incidentId})
    </button>
  );
}
