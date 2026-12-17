interface StatusBadgeProps {
  label: string;
  tone: 'info' | 'success' | 'warning' | 'error' | 'neutral' | 'gold' | 'sage' | 'primary';
  className?: string;
}

const TONE_CLASSES: Record<StatusBadgeProps['tone'], string> = {
  info: 'bg-light-info-container text-light-on-info-container',
  success: 'bg-light-success-container text-light-on-success-container',
  warning: 'bg-light-warning-container text-light-on-warning-container',
  error: 'bg-light-error-container text-light-on-error-container',
  neutral: 'bg-light-surface-container-low text-light-on-surface-variant',
  gold: 'bg-light-gold-container text-light-on-gold-container',
  sage: 'bg-light-secondary-container text-light-on-secondary-container',
  primary: 'bg-light-primary-tint text-light-primary-container',
};

export function StatusBadge({ label, tone, className = '' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${TONE_CLASSES[tone]} ${className}`}
    >
      {label}
    </span>
  );
}

export function getReservationTone(status: string): StatusBadgeProps['tone'] {
  switch (status) {
    case 'Checked In':
      return 'info';
    case 'Confirmed':
      return 'success';
    case 'Cancelled':
      return 'error';
    default:
      return 'neutral';
  }
}

export function getServiceTone(status: string): StatusBadgeProps['tone'] {
  switch (status) {
    case 'Preparing':
    case 'Requested':
      return 'warning';
    case 'Assigned':
      return 'info';
    case 'Delivered':
    case 'Completed':
      return 'success';
    case 'Cancelled':
      return 'error';
    default:
      return 'neutral';
  }
}
