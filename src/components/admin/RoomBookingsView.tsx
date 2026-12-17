import React, { useMemo, useState } from 'react';
import { calcNights, useHotel } from '../../context/HotelContext';
import { BookingStatus, PaymentRecord, RoomBooking } from '../../types/hotel';
import { Modal, Pagination } from './AdminUi';

const BOOKINGS_PAGE_SIZE = 10;

interface RoomBookingsViewProps {
  onOpenNewBooking: () => void;
  onEditBooking: (booking: RoomBooking) => void;
}

const WEEK_PRESETS = [
  {
    label: 'December 14 – 20, 2026',
    days: [
      { date: '2026-12-14', label: 'Mon 14' },
      { date: '2026-12-15', label: 'Tue 15' },
      { date: '2026-12-16', label: 'Wed 16 (Today)', isToday: true },
      { date: '2026-12-17', label: 'Thu 17' },
      { date: '2026-12-18', label: 'Fri 18' },
      { date: '2026-12-19', label: 'Sat 19' },
      { date: '2026-12-20', label: 'Sun 20' },
    ],
  },
  {
    label: 'December 21 – 27, 2026',
    days: [
      { date: '2026-12-21', label: 'Mon 21' },
      { date: '2026-12-22', label: 'Tue 22' },
      { date: '2026-12-23', label: 'Wed 23' },
      { date: '2026-12-24', label: 'Thu 24' },
      { date: '2026-12-25', label: 'Fri 25' },
      { date: '2026-12-26', label: 'Sat 26' },
      { date: '2026-12-27', label: 'Sun 27' },
    ],
  },
];

export const RoomBookingsView: React.FC<RoomBookingsViewProps> = ({
  onOpenNewBooking,
  onEditBooking,
}) => {
  const { rooms, bookings, updateBookingStatus, recordBookingPayment } = useHotel();

  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [weekIdx, setWeekIdx] = useState(0);
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [receiptBooking, setReceiptBooking] = useState<RoomBooking | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentRecord['method']>('Card');

  const currentWeek = WEEK_PRESETS[weekIdx];

  // Featured calendar rows: show key rooms + any room with bookings in this week
  const calendarRooms = useMemo(() => {
    const active = rooms.filter((r) => !r.archived);
    const featuredIds = new Set(['rm-104', 'rm-208', 'rm-301', 'rm-302', 'rm-401']);
    bookings.forEach((b) => {
      if (b.status !== 'Cancelled') featuredIds.add(b.roomId);
    });
    return active.filter((r) => featuredIds.has(r.id)).slice(0, 8);
  }, [rooms, bookings]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return `${b.id} ${b.guestName} ${b.guestPhone} ${b.roomLabel} ${b.roomNumber}`
        .toLowerCase()
        .includes(q);
    });
  }, [bookings, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / BOOKINGS_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedBookings = filteredBookings.slice(
    (currentPage - 1) * BOOKINGS_PAGE_SIZE,
    currentPage * BOOKINGS_PAGE_SIZE
  );

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'Checked In':
        return 'bg-success-container text-on-success-container';
      case 'Confirmed':
        return 'bg-accent-container text-on-accent-container';
      case 'Pending':
        return 'bg-warning-container text-on-warning-container';
      case 'Checked Out':
        return 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant';
      case 'Cancelled':
        return 'bg-error-container text-on-error-container';
    }
  };

  const openReceipt = (b: RoomBooking) => {
    const due = Math.max(0, b.totalAmount - b.paidAmount);
    setPayAmount(due > 0 ? due.toFixed(2) : '');
    setReceiptBooking(b);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptBooking) return;
    const amt = Number(payAmount);
    if (isNaN(amt) || amt <= 0) return;
    recordBookingPayment(receiptBooking.id, amt, payMethod);
    setReceiptBooking((prev) =>
      prev
        ? { ...prev, paidAmount: Math.min(prev.totalAmount, prev.paidAmount + amt) }
        : null
    );
    setPayAmount('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Room Bookings Calendar &amp; List
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Manual front-desk reservations with overlap protection and maintenance blocking.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <div className="inline-flex rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`px-gutter-md py-gutter-xs rounded font-label text-label-md transition-colors whitespace-nowrap ${
                viewMode === 'calendar'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              Calendar
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-gutter-md py-gutter-xs rounded font-label text-label-md transition-colors whitespace-nowrap ${
                viewMode === 'list'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              List
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenNewBooking}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">Create Manual Booking</span>
          </button>
        </div>
      </div>

      {/* Visual Room Booking Calendar */}
      {viewMode === 'calendar' && (
        <section
          aria-label="Room booking calendar"
          className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm"
        >
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                aria-label="Previous week"
                disabled={weekIdx === 0}
                onClick={() => setWeekIdx((w) => Math.max(0, w - 1))}
                className="inline-flex items-center justify-center w-7 h-7 rounded border border-light-outline-variant dark:border-dark-outline-variant disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-title-md">chevron_left</span>
              </button>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                {currentWeek.label}
              </h2>
              <button
                type="button"
                aria-label="Next week"
                disabled={weekIdx === WEEK_PRESETS.length - 1}
                onClick={() => setWeekIdx((w) => Math.min(WEEK_PRESETS.length - 1, w + 1))}
                className="inline-flex items-center justify-center w-7 h-7 rounded border border-light-outline-variant dark:border-dark-outline-variant disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-title-md">chevron_right</span>
              </button>
              <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container">
                Overlap Guard Active
              </span>
            </div>
            <div className="flex items-center gap-gutter-md text-body-sm">
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-2.5 h-2.5 rounded-sm bg-success" />
                Checked In
              </span>
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-2.5 h-2.5 rounded-sm bg-warm-champagne" />
                Confirmed
              </span>
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-2.5 h-2.5 rounded-sm bg-error" />
                Maintenance
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[840px]">
              {/* Calendar Header */}
              <div className="grid grid-cols-8 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-center font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <div className="p-gutter-sm text-left border-r border-light-outline-variant dark:border-dark-outline-variant">
                  Room
                </div>
                {currentWeek.days.map((d) => (
                  <div
                    key={d.date}
                    className={`p-gutter-sm border-r last:border-r-0 border-light-outline-variant dark:border-dark-outline-variant tabular-nums ${
                      d.isToday
                        ? 'bg-light-primary-container/60 dark:bg-dark-primary-container text-light-primary dark:text-dark-primary font-bold'
                        : ''
                    }`}
                  >
                    {d.label}
                  </div>
                ))}
              </div>

              {/* Room Rows */}
              {calendarRooms.map((room) => {
                const weekStart = currentWeek.days[0].date;
                const weekEnd = currentWeek.days[6].date;
                const roomBookings = bookings.filter(
                  (b) =>
                    b.roomId === room.id &&
                    b.status !== 'Cancelled' &&
                    b.checkIn <= weekEnd &&
                    b.checkOut >= weekStart
                );

                return (
                  <div
                    key={room.id}
                    className="grid grid-cols-8 border-b last:border-b-0 border-light-outline-variant dark:border-dark-outline-variant items-center text-body-sm relative min-h-[48px]"
                  >
                    <div
                      className={`p-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md tabular-nums truncate ${
                        room.status === 'Maintenance'
                          ? 'text-error'
                          : 'text-light-primary dark:text-dark-primary'
                      }`}
                    >
                      {room.number} {room.type === 'Family Room' ? 'Family' : room.type}
                    </div>

                    {room.status === 'Maintenance' ? (
                      <div className="col-span-4 p-gutter-xs">
                        <div className="px-gutter-sm py-gutter-xs rounded bg-error-container text-on-error-container font-label text-label-sm truncate">
                          {room.maintenanceNote || 'Maintenance Hold — Not Bookable'}
                        </div>
                      </div>
                    ) : (
                      currentWeek.days.map((day) => {
                        const activeOnDay = roomBookings.find(
                          (b) => b.checkIn <= day.date && day.date < b.checkOut
                        );
                        const checkoutToday = roomBookings.find((b) => b.checkOut === day.date);
                        const displayBooking = activeOnDay ?? checkoutToday;
                        if (!displayBooking) {
                          return (
                            <div
                              key={day.date}
                              className="p-gutter-xs h-full border-r last:border-r-0 border-light-outline-variant/40 dark:border-dark-outline-variant/40"
                            />
                          );
                        }

                        const isStart =
                          displayBooking.checkIn === day.date || day.date === weekStart;
                        const tone =
                          displayBooking.status === 'Checked In'
                            ? 'bg-success-container text-on-success-container'
                            : displayBooking.status === 'Checked Out'
                              ? 'bg-warning-container text-on-warning-container'
                              : 'bg-accent-container text-on-accent-container';

                        return (
                          <div key={day.date} className="p-gutter-xs">
                            <button
                              type="button"
                              onClick={() => onEditBooking(displayBooking)}
                              title={`${displayBooking.id} • ${displayBooking.guestName} (${displayBooking.checkIn} to ${displayBooking.checkOut})`}
                              className={`w-full text-left px-1.5 py-gutter-xs rounded font-label text-label-sm truncate ${tone}`}
                            >
                              {isStart
                                ? `${displayBooking.id} · ${displayBooking.guestName.split(' ')[0]}`
                                : '·'}
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Bookings List & Filters */}
      <section aria-label="Room bookings list" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            All Reservations ({filteredBookings.length})
          </h2>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Search reservations"
              placeholder="Search guest, room, booking #..."
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface text-body-sm px-gutter-sm py-gutter-xs w-56"
            />
            <select
              aria-label="Filter bookings by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | BookingStatus);
                setPage(1);
              }}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface text-body-sm px-gutter-sm py-gutter-xs"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Checked In">Checked In</option>
              <option value="Checked Out">Checked Out</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                  Booking ID
                </th>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                  Guest &amp; Phone
                </th>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                  Room
                </th>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                  Stay Dates
                </th>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md text-right">
                  Total / Balance
                </th>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                  Status
                </th>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {pagedBookings.map((b) => {
                const nights = calcNights(b.checkIn, b.checkOut);
                const balance = Math.max(0, b.totalAmount - b.paidAmount);
                return (
                  <tr
                    key={b.id}
                    className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/60"
                  >
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                      {b.id}
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                        {b.guestName}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {b.guestPhone}
                      </p>
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      {b.roomLabel}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {b.checkIn} – {b.checkOut} ({nights} {nights === 1 ? 'night' : 'nights'})
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums">
                      <span className="block text-light-on-surface dark:text-dark-on-surface">
                        ${b.totalAmount.toFixed(2)}
                      </span>
                      <span
                        className={`block text-body-sm ${
                          balance === 0 ? 'text-success' : 'text-warning'
                        }`}
                      >
                        {balance === 0 ? 'Paid in full' : `$${balance.toFixed(2)} due`}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <span
                        className={`inline-flex px-gutter-sm py-gutter-xs rounded font-label text-label-sm whitespace-nowrap ${getStatusBadge(
                          b.status
                        )}`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right font-label text-label-md whitespace-nowrap">
                      {b.status === 'Confirmed' && (
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, 'Checked In')}
                          className="text-success hover:underline mr-gutter-sm"
                        >
                          Check In
                        </button>
                      )}
                      {b.status === 'Checked In' && (
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, 'Checked Out')}
                          className="text-warning hover:underline mr-gutter-sm"
                        >
                          Check Out
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openReceipt(b)}
                        className="text-light-primary dark:text-dark-primary hover:underline mr-gutter-sm"
                      >
                        Receipt
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditBooking(b)}
                        className="text-light-secondary dark:text-dark-secondary hover:underline mr-gutter-sm"
                      >
                        Edit
                      </button>
                      {(b.status === 'Pending' || b.status === 'Confirmed') && (
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, 'Cancelled')}
                          className="text-error hover:underline"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
          <Pagination
            page={currentPage}
            pageSize={BOOKINGS_PAGE_SIZE}
            total={filteredBookings.length}
            onPageChange={setPage}
          />
        </div>
      </section>

      {/* Receipt & Payment Settlement Modal */}
      <Modal
        open={Boolean(receiptBooking)}
        onClose={() => setReceiptBooking(null)}
        maxWidth="max-w-lg"
      >
        {receiptBooking && (
          <>
            <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Guest Folio · {receiptBooking.id}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Aurelia Grand Hotel · Official Reservation Receipt
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptBooking(null)}
                className="text-light-on-surface-variant hover:text-light-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs text-body-md">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Guest</span>
                <span className="font-label">{receiptBooking.guestName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Room</span>
                <span>{receiptBooking.roomLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Stay</span>
                <span className="tabular-nums">
                  {receiptBooking.checkIn} to {receiptBooking.checkOut}
                </span>
              </div>
              <div className="flex justify-between pt-gutter-xs border-t border-light-outline-variant">
                <span className="text-light-on-surface-variant">Total Charges</span>
                <span className="font-mono tabular-nums">
                  ${receiptBooking.totalAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Paid to Date</span>
                <span className="font-mono text-success tabular-nums">
                  ${receiptBooking.paidAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Balance Due</span>
                <span className="font-mono tabular-nums">
                  ${Math.max(0, receiptBooking.totalAmount - receiptBooking.paidAmount).toFixed(2)}
                </span>
              </div>
            </div>

            {receiptBooking.totalAmount - receiptBooking.paidAmount > 0 && (
              <form
                onSubmit={handleRecordPayment}
                className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm"
              >
                <p className="font-label text-label-md">Record Balance Payment</p>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder="Amount ($)"
                    className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface"
                  />
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as PaymentRecord['method'])}
                    className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface"
                  >
                    <option value="Card">Card</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Post Payment
                </button>
              </form>
            )}

            <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant font-label text-label-md inline-flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-title-md">print</span>
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                onClick={() => setReceiptBooking(null)}
                className="px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Close
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};
