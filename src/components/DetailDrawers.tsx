import { useEffect, type ReactNode } from 'react';
import { CheckCircle2, CreditCard, Download, LogIn, LogOut, X, XCircle } from 'lucide-react';
import type {
  Booking,
  BookingStatus,
  Guest,
  HousekeepingState,
  Invoice,
  Room,
  RoomOperationalStatus,
} from '../types/erp';
import { downloadCsv, formatCurrency, formatShortDateRange, ROOM_CATEGORY_IMAGES } from '../utils/format';
import { SafeImage } from './SafeImage';
import { StatusBadge } from './StatusBadge';

interface DrawerFrameProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

function DrawerFrame({ title, subtitle, onClose, children }: DrawerFrameProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex justify-end bg-light-surface-dim/70"
      onClick={onClose}
    >
      <aside
        className="w-full sm:max-w-md h-dvh bg-light-surface-container-lowest border-l border-light-outline-variant shadow-2xl flex flex-col animate-drawer-in pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-gutter-md sm:px-gutter-lg py-4 border-b border-light-outline-variant flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-headline text-headline-sm sm:text-headline-md text-light-on-surface truncate">{title}</h3>
            {subtitle && (
              <p className="font-mono text-mono-sm text-light-on-surface-variant truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="w-10 h-10 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-sm text-light-on-surface hover:bg-light-surface-container-low shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">{children}</div>
      </aside>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               BOOKING DRAWER                               */
/* -------------------------------------------------------------------------- */

interface BookingDrawerProps {
  booking: Booking;
  invoice?: Invoice;
  onClose: () => void;
  onUpdateStatus: (id: string, status: BookingStatus) => void;
  onOpenInvoice: (invoiceId: string) => void;
}

export function BookingDrawer({
  booking,
  invoice,
  onClose,
  onUpdateStatus,
  onOpenInvoice,
}: BookingDrawerProps) {
  return (
    <DrawerFrame title={booking.guestName} subtitle={booking.ref} onClose={onClose}>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge label={booking.status} />
        <StatusBadge label={booking.paymentStatus} />
        <span className="font-body text-body-sm text-light-on-surface-variant">· {booking.source}</span>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm sm:gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md">
        <div>
          <dt className="font-label text-label-sm text-light-on-surface-variant">Room</dt>
          <dd className="font-mono text-mono-md text-light-on-surface">
            {booking.roomNumber} · {booking.roomCategory}
          </dd>
        </div>
        <div>
          <dt className="font-label text-label-sm text-light-on-surface-variant">Stay Dates</dt>
          <dd className="font-body text-body-md text-light-on-surface">
            {formatShortDateRange(booking.checkIn, booking.checkOut)} ({booking.nights}n)
          </dd>
        </div>
        <div>
          <dt className="font-label text-label-sm text-light-on-surface-variant">Phone</dt>
          <dd className="font-mono text-mono-sm text-light-on-surface">{booking.guestPhone}</dd>
        </div>
        <div>
          <dt className="font-label text-label-sm text-light-on-surface-variant">Total Amount</dt>
          <dd className="font-mono text-mono-md text-light-on-surface tabular-nums">
            {formatCurrency(booking.amount)}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="font-label text-label-sm text-light-on-surface-variant">Email</dt>
          <dd className="font-body text-body-md text-light-on-surface break-all">{booking.guestEmail}</dd>
        </div>
      </dl>

      {booking.notes && (
        <div className="rounded-lg border border-light-outline-variant bg-light-gold-container/50 p-gutter-md">
          <p className="font-label text-label-sm text-light-on-gold-container mb-1">Guest Notes</p>
          <p className="font-body text-body-md text-light-on-surface">{booking.notes}</p>
        </div>
      )}

      <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
        <p className="font-label text-label-sm text-light-on-surface-variant">Reservation Actions</p>
        <div className="flex flex-wrap gap-gutter-sm">
          {booking.status === 'Pending OTP' && (
            <button
              type="button"
              onClick={() => onUpdateStatus(booking.id, 'Confirmed')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              <CheckCircle2 className="w-4 h-4" />
              Verify OTP &amp; Confirm
            </button>
          )}
          {booking.status === 'Confirmed' && (
            <button
              type="button"
              onClick={() => onUpdateStatus(booking.id, 'Checked In')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              <LogIn className="w-4 h-4" />
              Check In Guest
            </button>
          )}
          {booking.status === 'Checked In' && (
            <button
              type="button"
              onClick={() => onUpdateStatus(booking.id, 'Checked Out')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              <LogOut className="w-4 h-4" />
              Complete Check-Out
            </button>
          )}
          {(booking.status === 'Confirmed' || booking.status === 'Pending OTP') && (
            <button
              type="button"
              onClick={() => onUpdateStatus(booking.id, 'Cancelled')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-light-error/40 text-light-error font-label text-label-md hover:bg-light-error-container"
            >
              <XCircle className="w-4 h-4" />
              Cancel Booking
            </button>
          )}
        </div>
        {invoice && (
          <button
            type="button"
            onClick={() => onOpenInvoice(invoice.id)}
            className="mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
          >
            <CreditCard className="w-4 h-4 text-light-primary" />
            Open Folio ({invoice.invoiceCode})
          </button>
        )}
      </div>
    </DrawerFrame>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 ROOM DRAWER                                */
/* -------------------------------------------------------------------------- */

interface RoomDrawerProps {
  room: Room;
  onClose: () => void;
  onUpdateRoom: (id: string, patch: { status?: RoomOperationalStatus; housekeeping?: HousekeepingState }) => void;
  onBookRoom: (roomNumber: string) => void;
}

export function RoomDrawer({ room, onClose, onUpdateRoom, onBookRoom }: RoomDrawerProps) {
  return (
    <DrawerFrame title={`Room ${room.number}`} subtitle={`${room.category} · ${room.floor} Floor · ${room.wing} Wing`} onClose={onClose}>
      <div className="overflow-hidden rounded-lg border border-light-outline-variant aspect-[4/3]">
        <SafeImage
          src={ROOM_CATEGORY_IMAGES[room.category]}
          alt={`${room.category} interior for Room ${room.number}`}
          fallbackTitle={room.category}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex items-center justify-between">
        <StatusBadge label={room.status} />
        <span className="font-mono text-title-md text-light-on-surface tabular-nums">
          {formatCurrency(room.nightlyRate, false)} / night
        </span>
      </div>

      <p className="font-body text-body-sm text-light-on-surface-variant">
        {room.sizeSqFt} sq ft · Up to {room.maxGuests} guests
        {room.currentGuest ? ` · Current guest: ${room.currentGuest}` : ''}
      </p>

      <div className="grid grid-cols-1 gap-gutter-sm">
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-on-surface-variant">Operational Status</span>
          <select
            value={room.status}
            onChange={(e) => onUpdateRoom(room.id, { status: e.target.value as RoomOperationalStatus })}
            className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
          >
            {(['Available', 'Occupied', 'Reserved', 'Cleaning / Insp.', 'Maintenance'] as const).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-on-surface-variant">Housekeeping State</span>
          <select
            value={room.housekeeping}
            onChange={(e) => onUpdateRoom(room.id, { housekeeping: e.target.value as HousekeepingState })}
            className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
          >
            {(['Approved', 'Cleaned', 'In Progress', 'Inspection Req.', 'Pending'] as const).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div>
        <p className="font-label text-label-sm text-light-on-surface-variant mb-1.5">Amenities</p>
        <p className="font-body text-body-md text-light-on-surface">{room.amenities.join(' · ')}</p>
      </div>

      {room.notes && (
        <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3">
          <p className="font-label text-label-sm text-light-on-surface-variant mb-1">Operational Note</p>
          <p className="font-body text-body-sm text-light-on-surface">{room.notes}</p>
        </div>
      )}

      {room.status === 'Available' && (
        <button
          type="button"
          onClick={() => {
            onClose();
            onBookRoom(room.number);
          }}
          className="mt-auto w-full py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
        >
          Book Room {room.number}
        </button>
      )}
    </DrawerFrame>
  );
}

/* -------------------------------------------------------------------------- */
/*                                GUEST DRAWER                                */
/* -------------------------------------------------------------------------- */

interface GuestDrawerProps {
  guest: Guest;
  bookings: Booking[];
  onClose: () => void;
  onSelectBooking: (id: string) => void;
}

export function GuestDrawer({ guest, bookings, onClose, onSelectBooking }: GuestDrawerProps) {
  const history = bookings.filter((b) => b.guestName.toLowerCase() === guest.name.toLowerCase());
  return (
    <DrawerFrame title={guest.name} subtitle={`${guest.tier} Tier · ${guest.stays} stays`} onClose={onClose}>
      <div className="flex items-center gap-2">
        <StatusBadge label={guest.otpStatus} />
        <StatusBadge label={guest.tier} tone={guest.tier === 'Standard' ? 'neutral' : 'gold'} />
      </div>

      <dl className="grid grid-cols-1 gap-3 rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md">
        <div>
          <dt className="font-label text-label-sm text-light-on-surface-variant">Phone</dt>
          <dd className="font-mono text-mono-md">{guest.phone}</dd>
        </div>
        <div>
          <dt className="font-label text-label-sm text-light-on-surface-variant">Email</dt>
          <dd className="font-body text-body-md">{guest.email}</dd>
        </div>
        <div>
          <dt className="font-label text-label-sm text-light-on-surface-variant">Lifetime Spend</dt>
          <dd className="font-mono text-mono-md tabular-nums">{formatCurrency(guest.lifetimeSpend)}</dd>
        </div>
        <div>
          <dt className="font-label text-label-sm text-light-on-surface-variant">Preferences</dt>
          <dd className="font-body text-body-md text-light-on-surface">{guest.preferences}</dd>
        </div>
      </dl>

      <div className="flex flex-col gap-2">
        <p className="font-label text-label-sm text-light-on-surface-variant">Linked Reservations ({history.length})</p>
        {history.length === 0 ? (
          <p className="font-body text-body-sm text-light-on-surface-variant">No reservations found.</p>
        ) : (
          history.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onSelectBooking(b.id)}
              className="text-left rounded-lg border border-light-outline-variant bg-light-surface p-3 hover:border-light-primary/50 flex items-center justify-between gap-2"
            >
              <div>
                <p className="font-mono text-mono-sm text-light-primary">{b.ref}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Room {b.roomNumber} · {formatShortDateRange(b.checkIn, b.checkOut)}
                </p>
              </div>
              <StatusBadge label={b.status} />
            </button>
          ))
        )}
      </div>
    </DrawerFrame>
  );
}

/* -------------------------------------------------------------------------- */
/*                               INVOICE DRAWER                               */
/* -------------------------------------------------------------------------- */

interface InvoiceDrawerProps {
  invoice: Invoice;
  onClose: () => void;
  onRecordPayment: (id: string, method: NonNullable<Invoice['method']>) => void;
}

export function InvoiceDrawer({ invoice, onClose, onRecordPayment }: InvoiceDrawerProps) {
  const balance = Math.max(0, invoice.amount - invoice.paidAmount);

  const handleDownload = () => {
    downloadCsv(
      `${invoice.invoiceCode.toLowerCase()}.csv`,
      ['Item', 'Amount'],
      [
        ...invoice.lineItems.map((l) => [l.label, l.amount.toFixed(2)]),
        ['Subtotal (excl. tax)', invoice.subtotal.toFixed(2)],
        ['Occupancy Tax & VAT (12%)', invoice.tax.toFixed(2)],
        ['Total', invoice.amount.toFixed(2)],
        ['Paid', invoice.paidAmount.toFixed(2)],
        ['Balance Due', balance.toFixed(2)],
      ],
    );
  };

  return (
    <DrawerFrame title={invoice.invoiceCode} subtitle={`${invoice.bookingRef} · ${invoice.guestName}`} onClose={onClose}>
      <div className="flex items-center justify-between">
        <StatusBadge label={invoice.status} />
        <span className="font-mono text-mono-sm text-light-on-surface-variant">Issued {invoice.issuedDate}</span>
      </div>

      <div className="rounded-lg border border-light-outline-variant bg-light-surface divide-y divide-light-outline-variant">
        {invoice.lineItems.map((item, i) => (
          <div key={`${item.label}-${i}`} className="px-3.5 py-2.5 flex items-start justify-between gap-3">
            <span className="font-body text-body-md text-light-on-surface">{item.label}</span>
            <span className="font-mono text-mono-md tabular-nums shrink-0">{formatCurrency(item.amount)}</span>
          </div>
        ))}
        <div className="px-3.5 py-2.5 flex items-center justify-between text-body-sm text-light-on-surface-variant">
          <span>Subtotal (excl. tax)</span>
          <span className="font-mono tabular-nums">{formatCurrency(invoice.subtotal)}</span>
        </div>
        <div className="px-3.5 py-2.5 flex items-center justify-between text-body-sm text-light-on-surface-variant">
          <span>Occupancy Tax &amp; VAT (12%)</span>
          <span className="font-mono tabular-nums">{formatCurrency(invoice.tax)}</span>
        </div>
        <div className="px-3.5 py-3 flex items-center justify-between bg-light-surface-container-low">
          <span className="font-label text-label-md text-light-on-surface">Total Folio</span>
          <span className="font-headline text-headline-sm text-light-on-surface tabular-nums">
            {formatCurrency(invoice.amount)}
          </span>
        </div>
        <div className="px-3.5 py-2.5 flex items-center justify-between text-body-sm">
          <span className="text-light-on-surface-variant">Amount Paid</span>
          <span className="font-mono text-light-success tabular-nums">{formatCurrency(invoice.paidAmount)}</span>
        </div>
        <div className="px-3.5 py-2.5 flex items-center justify-between text-body-sm">
          <span className="font-label text-light-on-surface">Balance Due</span>
          <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{formatCurrency(balance)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2 mt-auto pt-3 border-t border-light-outline-variant">
        {balance > 0 && (
          <button
            type="button"
            onClick={() => onRecordPayment(invoice.id, 'Card')}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
          >
            <CreditCard className="w-4 h-4" />
            Record Payment ({formatCurrency(balance)})
          </button>
        )}
        <button
          type="button"
          onClick={handleDownload}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-sm border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
        >
          <Download className="w-4 h-4 text-light-primary" />
          Download Statement CSV
        </button>
      </div>
    </DrawerFrame>
  );
}
