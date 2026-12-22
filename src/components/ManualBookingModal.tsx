import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { CreateBookingInput } from '../store/useErpStore';
import type { PaymentStatus, Room } from '../types/erp';
import { diffNights, formatCurrency } from '../utils/format';

interface ManualBookingModalProps {
  open: boolean;
  rooms: Room[];
  preselectedRoomNumber?: string;
  onClose: () => void;
  onSave: (input: CreateBookingInput) => void;
}

export function ManualBookingModal({
  open,
  rooms,
  preselectedRoomNumber,
  onClose,
  onSave,
}: ManualBookingModalProps) {
  const selectableRooms = useMemo(() => {
    const preferred = rooms.filter((r) => r.status === 'Available');
    return preferred.length > 0 ? preferred : rooms;
  }, [rooms]);

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [roomNumber, setRoomNumber] = useState(
    preselectedRoomNumber ?? selectableRooms[0]?.number ?? '',
  );
  const [checkIn, setCheckIn] = useState('2026-12-17');
  const [checkOut, setCheckOut] = useState('2026-12-19');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Advance Paid');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (preselectedRoomNumber) {
      setRoomNumber(preselectedRoomNumber);
    } else if (selectableRooms.length > 0 && !selectableRooms.some((r) => r.number === roomNumber)) {
      setRoomNumber(selectableRooms[0].number);
    }
  }, [open, preselectedRoomNumber, selectableRooms, roomNumber]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const selectedRoom = rooms.find((r) => r.number === roomNumber) ?? selectableRooms[0];
  const nights = diffNights(checkIn, checkOut);
  const estimatedTotal = selectedRoom ? nights * selectedRoom.nightlyRate : 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestPhone.trim() || !selectedRoom) return;
    onSave({
      guestName,
      guestPhone,
      roomNumber: selectedRoom.number,
      roomCategory: selectedRoom.category,
      nightlyRate: selectedRoom.nightlyRate,
      checkIn,
      checkOut,
      paymentStatus,
      notes,
      source: 'Manual Desk',
    });
    setGuestName('');
    setGuestPhone('');
    setNotes('');
    setPaymentStatus('Advance Paid');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="manual-booking-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-surface-dim/80 p-3 sm:p-gutter-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl animate-surface-in my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-gutter-md">
          <h3 id="manual-booking-title" className="font-headline text-headline-sm text-light-on-surface">
            Create Manual Booking
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-sm text-light-on-surface hover:bg-light-surface-container-low shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Customer Name</span>
            <input
              type="text"
              required
              autoFocus
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Full name"
              className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Phone Number (SMS/WhatsApp OTP)</span>
            <input
              type="tel"
              required
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              placeholder="+1 (415) 555-0100"
              className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Check-In Date</span>
            <input
              type="date"
              required
              value={checkIn}
              onChange={(e) => {
                const next = e.target.value;
                setCheckIn(next);
                if (next >= checkOut) {
                  const d = new Date(`${next}T00:00:00`);
                  d.setDate(d.getDate() + 1);
                  setCheckOut(d.toISOString().slice(0, 10));
                }
              }}
              className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md font-mono"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Check-Out Date</span>
            <input
              type="date"
              required
              min={checkIn}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md font-mono"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Room Category &amp; Number</span>
            <select
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
            >
              {selectableRooms.map((r) => (
                <option key={r.id} value={r.number}>
                  {r.number} · {r.category} (₹{r.nightlyRate}/night)
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Payment Status</span>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
              className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
            >
              <option value="Advance Paid">Advance Paid</option>
              <option value="Pending Payment">Pending Payment</option>
              <option value="Paid in Full">Paid in Full</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="font-label text-label-md text-light-on-surface">Special Notes (Optional)</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Arrival time, pillow preference, transfer requests..."
              className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
            />
          </label>

          <div className="sm:col-span-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {nights} night{nights > 1 ? 's' : ''} · {selectedRoom ? `${selectedRoom.category} (${formatCurrency(selectedRoom.nightlyRate, false)}/night)` : ''}
            </span>
            <span className="font-headline text-headline-sm text-light-on-surface tabular-nums">
              {formatCurrency(estimatedTotal)}
            </span>
          </div>

          <div className="sm:col-span-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-sm border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              Save Booking
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
