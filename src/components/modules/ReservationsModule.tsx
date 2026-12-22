import { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, List, LogIn, LogOut, Plus, Search } from 'lucide-react';
import type { Booking, BookingStatus, Room } from '../../types/erp';
import { formatCurrency, formatShortDateRange } from '../../utils/format';
import { StatusBadge } from '../StatusBadge';

interface ReservationsModuleProps {
  bookings: Booking[];
  rooms: Room[];
  onBack: () => void;
  onOpenNewBooking: () => void;
  onSelectBooking: (id: string) => void;
  onUpdateStatus: (id: string, status: BookingStatus) => void;
}

const STATUS_OPTIONS: ('All' | BookingStatus)[] = [
  'All',
  'Checked In',
  'Confirmed',
  'Pending OTP',
  'Checked Out',
  'Cancelled',
];

const CALENDAR_DAYS = [
  { iso: '2026-12-16', short: 'Wed 16' },
  { iso: '2026-12-17', short: 'Thu 17' },
  { iso: '2026-12-18', short: 'Fri 18' },
  { iso: '2026-12-19', short: 'Sat 19' },
  { iso: '2026-12-20', short: 'Sun 20' },
  { iso: '2026-12-21', short: 'Mon 21' },
  { iso: '2026-12-22', short: 'Tue 22' },
];

export function ReservationsModule({
  bookings,
  rooms,
  onBack,
  onOpenNewBooking,
  onSelectBooking,
  onUpdateStatus,
}: ReservationsModuleProps) {
  const [view, setView] = useState<'queue' | 'calendar'>('queue');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.ref.toLowerCase().includes(q) ||
        b.guestName.toLowerCase().includes(q) ||
        b.roomNumber.toLowerCase().includes(q) ||
        b.roomCategory.toLowerCase().includes(q)
      );
    });
  }, [bookings, query, statusFilter]);

  const activeBookings = useMemo(
    () => bookings.filter((b) => b.status !== 'Cancelled' && b.status !== 'Checked Out'),
    [bookings],
  );

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Reservations &amp; Calendar</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            All reservations, advance bookings, check-in/out &amp; calendar queue
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="inline-flex rounded-sm border border-light-outline-variant bg-light-surface p-0.5">
            <button
              type="button"
              onClick={() => setView('queue')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-sm font-label text-label-sm whitespace-nowrap transition-colors ${
                view === 'queue'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-2xs'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              Queue
            </button>
            <button
              type="button"
              onClick={() => setView('calendar')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-sm font-label text-label-sm whitespace-nowrap transition-colors ${
                view === 'calendar'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-2xs'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
              Calendar
            </button>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="px-3 py-1.5 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
          >
            Back to Overview
          </button>
        </div>
      </div>

      {view === 'queue' ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
              {STATUS_OPTIONS.map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    aria-pressed={active}
                    className={`min-h-[36px] sm:min-h-0 px-3 py-1 rounded-sm border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'border-light-primary bg-light-primary-tint text-light-primary-container'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
            <div className="relative flex items-center w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-2.5 text-light-on-surface-variant" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter ref, guest, room..."
                aria-label="Filter reservations"
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface pl-8 pr-3 py-1.5 text-body-sm text-light-on-surface placeholder:text-light-outline"
              />
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden flex flex-col gap-gutter-sm">
            {filtered.length === 0 ? (
              <div className="rounded-lg border border-light-outline-variant px-gutter-md py-10 text-center">
                <p className="font-body text-body-md text-light-on-surface-variant mb-3">
                  No reservations match your current search or filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('All');
                    setQuery('');
                  }}
                  className="min-h-[40px] px-3 py-1.5 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-primary-tint"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              filtered.map((b) => (
                <div
                  key={b.id}
                  onClick={() => onSelectBooking(b.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectBooking(b.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-2 active:bg-light-surface-container-low cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-md text-light-primary">{b.ref}</span>
                    <StatusBadge label={b.status} />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-title text-title-sm text-light-on-surface truncate">{b.guestName}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Room {b.roomNumber} · {b.roomCategory}
                      </p>
                    </div>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                      {formatCurrency(b.amount)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {formatShortDateRange(b.checkIn, b.checkOut)} · {b.nights}n
                    </span>
                    <div onClick={(e) => e.stopPropagation()}>
                      {b.status === 'Pending OTP' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(b.id, 'Confirmed')}
                          className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-light-success-container text-light-on-success-container font-label text-label-sm"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Verify OTP
                        </button>
                      )}
                      {b.status === 'Confirmed' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(b.id, 'Checked In')}
                          className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm"
                        >
                          <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                          Check In
                        </button>
                      )}
                      {b.status === 'Checked In' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(b.id, 'Checked Out')}
                          className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm"
                        >
                          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                          Check Out
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="hidden md:block overflow-x-auto rounded-lg border border-light-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Ref</th>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Guest</th>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Room</th>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Dates</th>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
                  <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">
                    Total
                  </th>
                  <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-gutter-md py-10 text-center">
                      <p className="font-body text-body-md text-light-on-surface-variant mb-3">
                        No reservations match your current search or filter.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter('All');
                          setQuery('');
                        }}
                        className="px-3 py-1.5 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-primary-tint"
                      >
                        Clear filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  filtered.map((b) => (
                    <tr
                      key={b.id}
                      onClick={() => onSelectBooking(b.id)}
                      className="hover:bg-light-surface cursor-pointer transition-colors"
                    >
                      <td className="px-gutter-md py-3 font-mono text-mono-md text-light-primary whitespace-nowrap">
                        {b.ref}
                      </td>
                      <td className="px-gutter-md py-3 whitespace-nowrap">
                        <p className="font-body text-body-md text-light-on-surface">{b.guestName}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">{b.source}</p>
                      </td>
                      <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                        {b.roomNumber} · {b.roomCategory}
                      </td>
                      <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface whitespace-nowrap tabular-nums">
                        {formatShortDateRange(b.checkIn, b.checkOut)}
                        <span className="text-body-sm text-light-on-surface-variant"> · {b.nights}n</span>
                      </td>
                      <td className="px-gutter-md py-3 whitespace-nowrap">
                        <StatusBadge label={b.status} />
                      </td>
                      <td className="px-gutter-md py-3 text-right font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                        {formatCurrency(b.amount)}
                      </td>
                      <td
                        className="px-gutter-md py-3 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {b.status === 'Pending OTP' && (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(b.id, 'Confirmed')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-light-success-container text-light-on-success-container font-label text-label-sm hover:opacity-90"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Verify OTP
                          </button>
                        )}
                        {b.status === 'Confirmed' && (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(b.id, 'Checked In')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                          >
                            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                            Check In
                          </button>
                        )}
                        {b.status === 'Checked In' && (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(b.id, 'Checked Out')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low"
                          >
                            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                            Check Out
                          </button>
                        )}
                        {(b.status === 'Checked Out' || b.status === 'Cancelled') && (
                          <span className="font-body text-body-sm text-light-outline">Closed</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm text-light-on-surface-variant">
            <span>
              Select any reservation block to inspect details.
              <span className="md:hidden"> Swipe horizontally to view all days.</span>
            </span>
            <button
              type="button"
              onClick={onOpenNewBooking}
              className="min-h-[36px] sm:min-h-0 inline-flex items-center gap-1 px-3 py-1 rounded-sm bg-light-primary-tint text-light-primary-container font-label text-label-sm hover:bg-light-primary hover:text-light-on-primary transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add to Tape
            </button>
          </div>
          <div className="overflow-x-auto rounded-lg border border-light-outline-variant">
            <table className="w-full min-w-[740px] text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="sticky left-0 z-10 bg-light-surface-container-low w-32 sm:w-44 px-3 py-2.5 font-label text-label-md text-light-on-surface-variant border-r border-light-outline-variant">
                    Room
                  </th>
                  {CALENDAR_DAYS.map((day) => (
                    <th
                      key={day.iso}
                      className={`px-2 py-2.5 text-center font-mono text-mono-sm border-r last:border-r-0 border-light-outline-variant ${
                        day.iso === '2026-12-17'
                          ? 'bg-light-gold-container text-light-on-gold-container'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {day.short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {rooms.map((room) => (
                  <tr key={room.id}>
                    <td className="sticky left-0 z-10 px-3 py-2.5 border-r border-light-outline-variant bg-light-surface-container-lowest">
                      <p className="font-mono text-mono-md text-light-on-surface">{room.number}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate max-w-[6.5rem] sm:max-w-none">{room.category}</p>
                    </td>
                    {CALENDAR_DAYS.map((day) => {
                      const booking = activeBookings.find(
                        (b) => b.roomNumber === room.number && day.iso >= b.checkIn && day.iso < b.checkOut,
                      );
                      const isStart = booking && booking.checkIn === day.iso;
                      const isFirstVisible = booking && day.iso === CALENDAR_DAYS[0].iso && booking.checkIn < day.iso;
                      const bgClass =
                        booking?.status === 'Checked In'
                          ? 'bg-light-info-container text-light-on-info-container border-light-info/30'
                          : booking?.status === 'Pending OTP'
                            ? 'bg-light-warning-container text-light-on-warning-container border-light-warning/30'
                            : 'bg-light-success-container text-light-on-success-container border-light-success/30';

                      return (
                        <td
                          key={day.iso}
                          className={`p-1 border-r last:border-r-0 border-light-outline-variant align-middle ${
                            day.iso === '2026-12-17' ? 'bg-light-gold-container/25' : ''
                          }`}
                        >
                          {booking ? (
                            <button
                              type="button"
                              onClick={() => onSelectBooking(booking.id)}
                              title={`${booking.guestName} (${booking.ref}) — ${booking.status}`}
                              className={`w-full h-9 px-2 rounded-sm border text-left font-label text-label-sm truncate transition-opacity hover:opacity-85 ${bgClass}`}
                            >
                              {isStart || isFirstVisible ? booking.guestName.split(' ')[0] : '·'}
                            </button>
                          ) : (
                            <div className="h-9 rounded-sm" aria-hidden="true" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
