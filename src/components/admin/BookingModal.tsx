import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { calcNights, useHotel } from '../../context/HotelContext';
import { BookingStatus, RoomBooking } from '../../types/hotel';
import { modalBackdrop, modalPanel } from '../motion';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  editingBooking?: RoomBooking | null;
  defaultRoomId?: string;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  open,
  onClose,
  editingBooking,
  defaultRoomId,
}) => {
  const { rooms, isRoomBookableForRange, createBooking, updateBooking } = useHotel();

  const activeRooms = useMemo(() => rooms.filter((r) => !r.archived), [rooms]);

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [roomId, setRoomId] = useState('');
  const [checkIn, setCheckIn] = useState('2026-12-16');
  const [checkOut, setCheckOut] = useState('2026-12-18');
  const [guestsSummary, setGuestsSummary] = useState('2 Adults, 0 Children');
  const [discountOrExtra, setDiscountOrExtra] = useState('0');
  const [advancePayment, setAdvancePayment] = useState('150');
  const [status, setStatus] = useState<BookingStatus>('Confirmed');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    if (editingBooking) {
      setGuestName(editingBooking.guestName);
      setGuestPhone(editingBooking.guestPhone);
      setGuestEmail(editingBooking.guestEmail ?? '');
      setRoomId(editingBooking.roomId);
      setCheckIn(editingBooking.checkIn);
      setCheckOut(editingBooking.checkOut);
      setGuestsSummary(editingBooking.guestsSummary);
      setDiscountOrExtra(String(editingBooking.discountOrExtra));
      setAdvancePayment(String(editingBooking.paidAmount));
      setStatus(editingBooking.status);
      setNotes(editingBooking.notes ?? '');
    } else {
      const firstAvail =
        activeRooms.find((r) => r.id === defaultRoomId) ??
        activeRooms.find((r) => r.status === 'Available') ??
        activeRooms[0];
      setGuestName('');
      setGuestPhone('');
      setGuestEmail('');
      setRoomId(firstAvail?.id ?? '');
      setCheckIn('2026-12-16');
      setCheckOut('2026-12-18');
      setGuestsSummary('2 Adults, 0 Children');
      setDiscountOrExtra('0');
      setAdvancePayment('150.00');
      setStatus('Confirmed');
      setNotes('');
    }
  }, [open, editingBooking, defaultRoomId, activeRooms]);

  const selectedRoom = useMemo(
    () => activeRooms.find((r) => r.id === roomId),
    [activeRooms, roomId]
  );

  const availabilityCheck = useMemo(() => {
    if (!roomId || !checkIn || !checkOut) return { bookable: true };
    return isRoomBookableForRange(roomId, checkIn, checkOut, editingBooking?.id);
  }, [roomId, checkIn, checkOut, editingBooking?.id, isRoomBookableForRange]);

  const estimatedTotal = useMemo(() => {
    if (!selectedRoom) return 0;
    const nights = calcNights(checkIn, checkOut);
    const adj = Number(discountOrExtra) || 0;
    return Math.max(0, nights * selectedRoom.pricePerNight + adj);
  }, [selectedRoom, checkIn, checkOut, discountOrExtra]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBooking) {
      const res = updateBooking(editingBooking.id, {
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        guestEmail: guestEmail.trim(),
        roomId,
        checkIn,
        checkOut,
        guestsSummary,
        discountOrExtra: Number(discountOrExtra) || 0,
        paidAmount: Math.max(0, Number(advancePayment) || 0),
        status,
        notes: notes.trim(),
      });
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Could not update booking.');
        return;
      }
      onClose();
    } else {
      const res = createBooking({
        guestName,
        guestPhone,
        guestEmail,
        roomId,
        checkIn,
        checkOut,
        guestsSummary,
        discountOrExtra: Number(discountOrExtra) || 0,
        advancePayment: Number(advancePayment) || 0,
        status,
        notes: notes.trim(),
      });
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Could not create booking.');
        return;
      }
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="booking-modal-backdrop"
          variants={modalBackdrop}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-50 bg-deep-navy/50 flex items-center justify-center p-gutter-md"
          onClick={onClose}
        >
          <motion.div
            key="booking-modal-panel"
            variants={modalPanel}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md max-w-2xl w-full p-gutter-lg shadow-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
        <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            {editingBooking ? `Edit Booking ${editingBooking.id}` : 'Create Manual Room Booking'}
          </h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {(errorMsg || !availabilityCheck.bookable) && (
          <div className="p-gutter-sm rounded bg-error-container text-on-error-container text-body-sm font-body flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-md">error</span>
            <span>{errorMsg || availabilityCheck.reason}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <div className="sm:col-span-2">
            <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
              Customer Name
            </label>
            <input
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Full guest name"
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs text-body-md"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              placeholder="+1 (415) 555-0100"
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs text-body-md tabular-nums"
            />
          </div>

          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
              Room Selection
            </label>
            <select
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs text-body-md"
            >
              {activeRooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.number} — {r.type} (${r.pricePerNight}/nt)
                  {r.status === 'Maintenance' ? ' [MAINT]' : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
              Check-in Date
            </label>
            <input
              type="date"
              required
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs text-body-md tabular-nums"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
              Check-out Date
            </label>
            <input
              type="date"
              required
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs text-body-md tabular-nums"
            />
          </div>

          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
              Adults / Children
            </label>
            <input
              type="text"
              value={guestsSummary}
              onChange={(e) => setGuestsSummary(e.target.value)}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs text-body-md"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
              Additional / Discount ($)
            </label>
            <input
              type="number"
              step="0.01"
              value={discountOrExtra}
              onChange={(e) => setDiscountOrExtra(e.target.value)}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs text-body-md tabular-nums"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
              {editingBooking ? 'Paid Amount ($)' : 'Advance Payment ($)'}
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={advancePayment}
              onChange={(e) => setAdvancePayment(e.target.value)}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs text-body-md tabular-nums"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
              Special Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Airport transfer, late arrival, dietary notes..."
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs text-body-md"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
              Reservation Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as BookingStatus)}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs text-body-md"
            >
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Checked In">Checked In</option>
              {editingBooking && <option value="Checked Out">Checked Out</option>}
              {editingBooking && <option value="Cancelled">Cancelled</option>}
            </select>
          </div>

          <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              Estimated Total: <span className="font-bold">${estimatedTotal.toFixed(2)}</span> (
              {calcNights(checkIn, checkOut)} nights)
            </div>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!availabilityCheck.bookable}
                className="px-gutter-lg py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md disabled:opacity-50"
              >
                {editingBooking ? 'Save Changes' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
