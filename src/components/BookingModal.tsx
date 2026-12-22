import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { GUEST_OPTIONS, ROOM_CATEGORIES, ROOM_MAP } from '../data/hotelData';
import { CreateReservationInput } from '../hooks/useHotelStore';
import { GuestProfile, RoomCategoryId, SearchCriteria } from '../types';
import { calculateNights, formatCurrency, parseGuestCount } from '../utils/format';

interface BookingModalProps {
  roomCategoryId: RoomCategoryId | null;
  searchCriteria: SearchCriteria;
  guest: GuestProfile;
  availabilityByCategory: Record<RoomCategoryId, number>;
  mode?: 'guest' | 'walkin';
  onClose: () => void;
  onConfirm: (input: CreateReservationInput) => void;
}

export function BookingModal({
  roomCategoryId,
  searchCriteria,
  guest,
  availabilityByCategory,
  mode = 'guest',
  onClose,
  onConfirm,
}: BookingModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<RoomCategoryId>(
    roomCategoryId ?? 'deluxe-king'
  );
  const [checkIn, setCheckIn] = useState(searchCriteria.checkIn);
  const [checkOut, setCheckOut] = useState(searchCriteria.checkOut);
  const [guestsLabel, setGuestsLabel] = useState(searchCriteria.guestsLabel);
  const [guestName, setGuestName] = useState(mode === 'guest' ? guest.name : '');
  const [guestPhone, setGuestPhone] = useState(mode === 'guest' ? guest.phone : '');
  const [guestEmail, setGuestEmail] = useState(mode === 'guest' ? guest.email : '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!roomCategoryId) return;
    setSelectedCategory(roomCategoryId);
    setCheckIn(searchCriteria.checkIn);
    setCheckOut(searchCriteria.checkOut);
    setGuestsLabel(searchCriteria.guestsLabel);
    setGuestName(mode === 'guest' ? guest.name : '');
    setGuestPhone(mode === 'guest' ? guest.phone : '');
    setGuestEmail(mode === 'guest' ? guest.email : '');
    setSpecialRequests('');
    setError('');
  }, [roomCategoryId, searchCriteria, guest, mode]);

  useEffect(() => {
    if (!roomCategoryId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [roomCategoryId, onClose]);

  if (!roomCategoryId) return null;

  const room = ROOM_MAP[selectedCategory];
  const availableCount = availabilityByCategory[selectedCategory];
  const nights = calculateNights(checkIn, checkOut);
  const subtotal = room.rate * nights;
  const tax = Number((subtotal * 0.12).toFixed(2));
  const discount = mode === 'guest' ? 50 : 0;
  const estimatedTotal = Math.max(0, subtotal + tax - discount);
  const guestCount = parseGuestCount(guestsLabel);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setError('Please enter the guest full name.');
      return;
    }
    if (guestPhone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone number for SMS or WhatsApp OTP.');
      return;
    }
    if (checkOut <= checkIn) {
      setError('Check-out date must be after the check-in date.');
      return;
    }
    if (guestCount > room.maxGuests) {
      setError(`${room.name} accommodates up to ${room.maxGuests} guests. Select a larger suite.`);
      return;
    }
    if (availableCount <= 0) {
      setError(`No ${room.name} units are currently open. Please choose another category.`);
      return;
    }
    setError('');
    onConfirm({
      roomCategoryId: selectedCategory,
      checkIn,
      checkOut,
      guestsLabel,
      guestName,
      guestPhone,
      guestEmail,
      specialRequests,
      isPrimaryGuest: mode === 'guest',
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-room-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-surface-dim/85 p-3 sm:p-gutter-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-gutter-md mb-gutter-sm">
          <h3
            id="modal-room-title"
            className="font-headline text-headline-sm sm:text-headline-md text-light-on-surface"
          >
            {mode === 'walkin' ? 'New Front Desk Reservation' : `Reserve ${room.name}`}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-11 h-11 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-lg hover:bg-light-surface-container-low text-light-on-surface transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant mb-gutter-md tabular-nums">
          Rate: {formatCurrency(room.rate)} / night · {availableCount} available · Up to{' '}
          {room.maxGuests} guests
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {mode === 'walkin' && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Room Category</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as RoomCategoryId)}
                className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                {ROOM_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} — {formatCurrency(cat.rate)} / night ({availabilityByCategory[cat.id]}{' '}
                    open)
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-md text-light-on-surface">Check-in</span>
              <input
                type="date"
                value={checkIn}
                min="2026-12-17"
                onChange={(e) => setCheckIn(e.target.value)}
                required
                className="w-full min-w-0 min-h-[44px] rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-md text-light-on-surface">Check-out</span>
              <input
                type="date"
                value={checkOut}
                min={checkIn}
                onChange={(e) => setCheckOut(e.target.value)}
                required
                className="w-full min-w-0 min-h-[44px] rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Guests</span>
            <select
              value={guestsLabel}
              onChange={(e) => setGuestsLabel(e.target.value)}
              className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              {GUEST_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Guest Full Name</span>
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="e.g. Elena Rostova"
              required
              className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Phone for SMS / WhatsApp OTP
              </span>
              <input
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="+1 (415) 555-0148"
                required
                className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Email</span>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="guest@domain.com"
                className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">
              Arrival Note (Optional)
            </span>
            <input
              type="text"
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="Early check-in, high floor, airport pickup..."
              className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <div className="rounded-lg bg-light-surface-container-low p-gutter-md flex flex-col gap-1 font-body text-body-sm tabular-nums">
            <div className="flex justify-between text-light-on-surface">
              <span>
                {nights} {nights === 1 ? 'night' : 'nights'} × {formatCurrency(room.rate)}
              </span>
              <span className="font-mono">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-light-on-surface-variant">
              <span>City Occupancy &amp; VAT (12%)</span>
              <span className="font-mono">{formatCurrency(tax)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-light-success">
                <span>Returning Guest Credit</span>
                <span className="font-mono">{formatCurrency(-discount)}</span>
              </div>
            )}
            <div className="flex justify-between font-title text-title-sm text-light-on-surface pt-1.5 mt-1 border-t border-light-outline-variant">
              <span>Estimated Total</span>
              <span className="font-mono">{formatCurrency(estimatedTotal)}</span>
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-light-error-container text-light-on-error-container px-3 py-2 font-body text-body-sm">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-[44px] px-gutter-md py-2.5 rounded-lg border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] px-gutter-md py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors whitespace-nowrap"
            >
              {mode === 'walkin' ? 'Create Reservation' : 'Continue to OTP & Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
