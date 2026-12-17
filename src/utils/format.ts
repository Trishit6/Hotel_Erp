import { Reservation } from '../types';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Legacy admin ERP image maps (root-relative URLs resolved by the Vite asset-copy plugin).
export const HERO_LOBBY_IMAGE = '/src/assets/images/grandview_hero_lobby_1797516404340.jpg';

export const ROOM_CATEGORY_IMAGES: Record<string, string> = {
  'Deluxe King': '/src/assets/images/room_deluxe_king_1797516405086.jpg',
  'Garden Double': '/src/assets/images/room_deluxe_king_1797516405086.jpg',
  'Executive Suite': '/src/assets/images/room_executive_suite_1797516405934.jpg',
  Penthouse: '/src/assets/images/room_penthouse_suite_1797516406385.jpg',
};

export function formatCurrency(amount: number, showDecimals = true): string {
  const abs = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  return amount < 0 ? `-$${abs}` : `$${abs}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatShortDate(iso: string, includeYear = true): string {
  const date = parseIsoDate(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const month = MONTHS_SHORT[date.getMonth()];
  const day = String(date.getDate()).padStart(2, '0');
  return includeYear ? `${month} ${day}, ${date.getFullYear()}` : `${month} ${day}`;
}

export function formatDateRange(checkIn: string, checkOut: string, includeYear = true): string {
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${checkIn} – ${checkOut}`;
  }
  const sameYear = start.getFullYear() === end.getFullYear();
  const startStr = formatShortDate(checkIn, includeYear && !sameYear);
  const endStr = formatShortDate(checkOut, includeYear);
  return `${startStr} – ${endStr}`;
}

export function formatCompactRange(checkIn: string, checkOut: string): string {
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${checkIn}–${checkOut}`;
  }
  if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
    return `${MONTHS_SHORT[start.getMonth()]} ${start.getDate()}–${end.getDate()}`;
  }
  return `${MONTHS_SHORT[start.getMonth()]} ${start.getDate()}–${MONTHS_SHORT[end.getMonth()]} ${end.getDate()}`;
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  const diffMs = end.getTime() - start.getTime();
  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return Number.isFinite(nights) && nights > 0 ? nights : 1;
}

export function calculateInvoiceBreakdown(reservation: Reservation, includeTax = true) {
  const nights = calculateNights(reservation.checkIn, reservation.checkOut);
  const subtotal = reservation.nightlyRate * nights;
  const tax = includeTax ? Number((subtotal * 0.12).toFixed(2)) : 0;
  const discount = reservation.discount;
  const total = Number(Math.max(0, subtotal + tax - discount).toFixed(2));
  return { nights, subtotal, tax, discount, total };
}

export function parseGuestCount(guestsLabel: string): number {
  const matches = guestsLabel.match(/\d+/g);
  if (!matches) return 2;
  return matches.reduce((sum, n) => sum + Number(n), 0);
}

export function formatCurrentTime(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function diffNights(checkIn: string, checkOut: string): number {
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const ms = end.getTime() - start.getTime();
  return Math.max(1, Math.round(ms / (1000 * 60 * 60 * 24)));
}

export function formatShortDateRange(checkIn: string, checkOut: string): string {
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return `${checkIn} – ${checkOut}`;
  const startMonth = start.toLocaleString('en-US', { month: 'short' });
  const endMonth = end.toLocaleString('en-US', { month: 'short' });
  if (startMonth === endMonth) {
    return `${startMonth} ${start.getDate()}–${end.getDate()}`;
  }
  return `${startMonth} ${start.getDate()}–${endMonth} ${end.getDate()}`;
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (cell: string | number): string => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadReceiptText(reservation: Reservation, roomName: string) {
  const { nights, subtotal, tax, discount, total } = calculateInvoiceBreakdown(
    reservation,
    reservation.id !== 'RES-2026-0842' && reservation.id !== 'RES-2026-0511' ? true : false
  );
  const lines = [
    '================================================',
    '           GRANDVIEW HOTEL & SUITES             ',
    '        420 Harbor Boulevard, Suite 100         ',
    '          Concierge: +1 (415) 555-0192          ',
    '================================================',
    '',
    `Receipt / Invoice : #${reservation.invoiceId}`,
    `Reservation ID    : ${reservation.id}`,
    `Guest Name        : ${reservation.guestName}`,
    `Phone             : ${reservation.guestPhone}`,
    `Status            : ${reservation.status} (${reservation.paymentStatus})`,
    `Verification      : ${reservation.otpVerified ? `${reservation.otpChannel} OTP Verified` : 'Pending OTP'}`,
    '',
    'STAY DETAILS',
    '------------------------------------------------',
    `Accommodation     : ${reservation.roomNumber ? `Room ${reservation.roomNumber} · ` : ''}${roomName}`,
    `Check-in          : ${formatShortDate(reservation.checkIn)}`,
    `Check-out         : ${formatShortDate(reservation.checkOut)}`,
    `Duration          : ${nights} ${nights === 1 ? 'Night' : 'Nights'}`,
    `Guests            : ${reservation.guestsLabel}`,
    '',
    'CHARGES',
    '------------------------------------------------',
    `${roomName} (${nights} × ${formatCurrency(reservation.nightlyRate)}) : ${formatCurrency(subtotal)}`,
  ];

  if (tax > 0) {
    lines.push(`City Occupancy & VAT (12%)             : ${formatCurrency(tax)}`);
  }
  if (discount > 0) {
    lines.push(`Returning Guest Discount               : ${formatCurrency(-discount)}`);
  }
  lines.push(
    '------------------------------------------------',
    `TOTAL                                  : ${formatCurrency(total)}`,
    reservation.paymentMethod ? `Payment Method    : ${reservation.paymentMethod}` : '',
    reservation.paidAt ? `Settled On        : ${reservation.paidAt}` : '',
    '',
    'Thank you for staying with Grandview Hotel & Suites.',
    ''
  );

  const blob = new Blob([lines.filter(Boolean).join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `Grandview-${reservation.invoiceId}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
