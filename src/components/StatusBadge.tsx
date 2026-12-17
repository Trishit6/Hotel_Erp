interface StatusBadgeProps {
  label: string;
  tone?: 'info' | 'success' | 'warning' | 'error' | 'neutral' | 'gold' | 'sage' | 'primary';
  className?: string;
}

type BadgeTone = NonNullable<StatusBadgeProps['tone']>;

const TONE_CLASSES: Record<BadgeTone, string> = {
  info: 'bg-light-info-container text-light-on-info-container',
  success: 'bg-light-success-container text-light-on-success-container',
  warning: 'bg-light-warning-container text-light-on-warning-container',
  error: 'bg-light-error-container text-light-on-error-container',
  neutral: 'bg-light-surface-container-low text-light-on-surface-variant',
  gold: 'bg-light-gold-container text-light-on-gold-container',
  sage: 'bg-light-secondary-container text-light-on-secondary-container',
  primary: 'bg-light-primary-tint text-light-primary-container',
};

/**
 * Fallback tone inference for callers that pass only a label (legacy admin ERP).
 * New code should pass an explicit `tone` or use getReservationTone/getServiceTone.
 */
export function inferStatusTone(label: string): BadgeTone {
  const normalized = label.toLowerCase();
  if (
    normalized.includes('cancel') ||
    normalized.includes('refund') ||
    normalized.includes('error') ||
    normalized.includes('urgent') ||
    normalized.includes('failed') ||
    normalized.includes('out of stock') ||
    normalized.includes('off duty') ||
    normalized.includes('overdue') ||
    normalized.includes('unpaid')
  ) {
    return 'error';
  }
  if (
    normalized.includes('pending') ||
    normalized.includes('advance') ||
    normalized.includes('partial') ||
    normalized.includes('clean') ||
    normalized.includes('inspection') ||
    normalized.includes('in progress') ||
    normalized.includes('reserved') ||
    normalized.includes('maintenance') ||
    normalized.includes('warning') ||
    normalized.includes('preparing') ||
    normalized.includes('break') ||
    normalized.includes('due')
  ) {
    return 'warning';
  }
  if (
    normalized.includes('checked in') ||
    normalized.includes('assigned') ||
    normalized.includes('new') ||
    normalized.includes('info') ||
    normalized.includes('requested') ||
    normalized.includes('en route') ||
    normalized.includes('occupied')
  ) {
    return 'info';
  }
  if (
    normalized.includes('confirmed') ||
    normalized.includes('available') ||
    normalized.includes('paid') ||
    normalized.includes('approved') ||
    normalized.includes('cleaned') ||
    normalized.includes('verified') ||
    normalized.includes('delivered') ||
    normalized.includes('completed') ||
    normalized.includes('in stock') ||
    normalized.includes('on duty') ||
    normalized.includes('active') ||
    normalized.includes('success')
  ) {
    return 'success';
  }
  return 'neutral';
}

export function StatusBadge({ label, tone, className = '' }: StatusBadgeProps) {
  const resolvedTone = tone ?? inferStatusTone(label);
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${TONE_CLASSES[resolvedTone]} ${className}`}
    >
      {label}
    </span>
  );
}

export function getReservationTone(status: string): BadgeTone {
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

export function getServiceTone(status: string): BadgeTone {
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
