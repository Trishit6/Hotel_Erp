import { useEffect } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { ROOM_MAP } from '../data/hotelData';
import { Reservation } from '../types';
import {
  calculateInvoiceBreakdown,
  downloadReceiptText,
  formatCurrency,
  formatShortDate,
} from '../utils/format';
import { getReservationTone, StatusBadge } from './StatusBadge';

interface ReceiptModalProps {
  reservation: Reservation | null;
  onClose: () => void;
}

export function ReceiptModal({ reservation, onClose }: ReceiptModalProps) {
  useEffect(() => {
    if (!reservation) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [reservation, onClose]);

  if (!reservation) return null;

  const room = ROOM_MAP[reservation.roomCategoryId];
  const includeTax = reservation.id !== 'RES-2026-0842' && reservation.id !== 'RES-2026-0511';
  const { nights, subtotal, tax, discount, total } = calculateInvoiceBreakdown(
    reservation,
    includeTax
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-surface-dim/85 p-3 sm:p-gutter-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="print-only-surface w-full max-w-lg rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
          <div>
            <p className="font-label text-label-sm uppercase tracking-widest text-light-on-gold-container">
              Itemized Folio &amp; Receipt
            </p>
            <h3
              id="receipt-modal-title"
              className="font-headline text-headline-md text-light-on-surface"
            >
              Grandview Hotel &amp; Suites
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              420 Harbor Boulevard, Suite 100 · +1 (415) 555-0192
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="no-print w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-light-surface-container-low text-light-on-surface transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="py-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm sm:gap-gutter-md border-b border-light-outline-variant text-body-sm">
          <div>
            <p className="font-label text-label-sm text-light-on-surface-variant">Receipt Number</p>
            <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
              #{reservation.invoiceId}
            </p>
          </div>
          <div>
            <p className="font-label text-label-sm text-light-on-surface-variant">Reservation</p>
            <p className="font-mono text-mono-md text-light-primary tabular-nums">
              {reservation.id}
            </p>
          </div>
          <div>
            <p className="font-label text-label-sm text-light-on-surface-variant">Guest</p>
            <p className="font-title text-title-sm text-light-on-surface">
              {reservation.guestName}
            </p>
            <p className="text-light-on-surface-variant">{reservation.guestPhone}</p>
          </div>
          <div>
            <p className="font-label text-label-sm text-light-on-surface-variant mb-1">Status</p>
            <div className="flex flex-wrap gap-1.5">
              <StatusBadge label={reservation.status} tone={getReservationTone(reservation.status)} />
              <StatusBadge
                label={reservation.paymentStatus}
                tone={
                  reservation.paymentStatus === 'Paid'
                    ? 'success'
                    : reservation.paymentStatus === 'Refunded'
                      ? 'neutral'
                      : 'warning'
                }
              />
            </div>
          </div>
        </div>

        <div className="py-gutter-md border-b border-light-outline-variant flex flex-col gap-2 font-body text-body-md">
          <div className="flex justify-between gap-gutter-md">
            <span className="text-light-on-surface">
              {reservation.roomNumber ? `Room ${reservation.roomNumber} · ` : ''}
              {room.name} ({nights} {nights === 1 ? 'night' : 'nights'})
            </span>
            <span className="font-mono text-mono-md tabular-nums whitespace-nowrap">
              {formatCurrency(subtotal)}
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {formatShortDate(reservation.checkIn)} – {formatShortDate(reservation.checkOut)} ·{' '}
            {reservation.guestsLabel}
          </p>
          {tax > 0 && (
            <div className="flex justify-between gap-gutter-md text-light-on-surface-variant">
              <span>City Occupancy &amp; VAT (12%)</span>
              <span className="font-mono text-mono-md tabular-nums">{formatCurrency(tax)}</span>
            </div>
          )}
          {discount > 0 && (
            <div className="flex justify-between gap-gutter-md text-light-success">
              <span>Returning Guest Discount</span>
              <span className="font-mono text-mono-md tabular-nums">
                {formatCurrency(-discount)}
              </span>
            </div>
          )}
          <div className="flex justify-between gap-gutter-md font-title text-title-md text-light-on-surface pt-2 border-t border-light-outline-variant">
            <span>{reservation.paymentStatus === 'Paid' ? 'Total Paid' : 'Amount Due'}</span>
            <span className="font-mono text-mono-md tabular-nums">{formatCurrency(total)}</span>
          </div>
        </div>

        {reservation.paymentMethod && (
          <p className="pt-gutter-sm font-body text-body-sm text-light-on-surface-variant">
            Settled via {reservation.paymentMethod}
            {reservation.paidAt ? ` on ${reservation.paidAt}` : ''}.
          </p>
        )}

        <div className="no-print flex flex-col-reverse sm:flex-row flex-wrap sm:justify-end gap-gutter-sm pt-gutter-lg">
          <button
            type="button"
            onClick={() => downloadReceiptText(reservation, room.name)}
            className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-lg border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download (.txt)</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
