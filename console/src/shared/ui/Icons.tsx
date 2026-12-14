import type { SVGProps } from 'react';

type IconProps = Readonly<SVGProps<SVGSVGElement>>;

function BaseIcon({ children, ...props }: IconProps) {
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="inline-icon"
      {...props}
    >
      {children}
    </svg>
  );
}

/** Emergency pulse / siren beacon icon. */
export function BeaconIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 2v3" />
      <path d="M4.93 4.93l2.12 2.12" />
      <path d="M19.07 4.93l-2.12 2.12" />
      <path d="M7 18a5 5 0 0 1 10 0" />
      <path d="M5 18h14" />
    </BaseIcon>
  );
}

/** Clock icon for incident age. */
export function ClockIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </BaseIcon>
  );
}

/** User icon for claimed/unclaimed status. */
export function UserIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </BaseIcon>
  );
}

/** Checkmark circle icon for claimed/confirmed states. */
export function CheckCircleIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 12 2 2 4-4" />
    </BaseIcon>
  );
}

/** Alert triangle icon for warnings and claim conflicts. */
export function AlertTriangleIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m10.29 3.86-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.71-3.14l-8-14a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </BaseIcon>
  );
}

/** Shield-check icon for claiming an incident. */
export function ShieldCheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </BaseIcon>
  );
}
