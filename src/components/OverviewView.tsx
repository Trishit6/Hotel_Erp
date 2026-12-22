import { useState } from 'react';
import { Building2, Clock, CreditCard, Luggage } from 'lucide-react';
import { CHART_SERIES } from '../data/seed';
import type { Booking, ModuleId, PropertyId, PropertyOverviewBaseline, RoomOperationalStatus } from '../types/erp';
import { formatCurrency } from '../utils/format';
import { OccupancyChart } from './OccupancyChart';
import { StatusBadge } from './StatusBadge';

interface OverviewViewProps {
  propertyId: PropertyId;
  kpis: PropertyOverviewBaseline;
  bookings: Booking[];
  onNavigate: (module: ModuleId) => void;
  onNavigateRoomsWithFilter: (status: RoomOperationalStatus | 'All') => void;
  onSelectBooking: (bookingId: string) => void;
}

type OverviewFilter = 'all' | 'Checked In' | 'Confirmed';

export function OverviewView({
  propertyId,
  kpis,
  bookings,
  onNavigate,
  onNavigateRoomsWithFilter,
  onSelectBooking,
}: OverviewViewProps) {
  const [filter, setFilter] = useState<OverviewFilter>('all');
  const chart = CHART_SERIES[propertyId];

  const visibleBookings = bookings
    .filter((b) => (filter === 'all' ? b.status !== 'Cancelled' && b.status !== 'Checked Out' : b.status === filter))
    .slice(0, filter === 'all' ? 4 : 8);

  const occupiedPlusReserved = kpis.occupied + kpis.reserved;

  return (
    <div className="flex flex-col gap-gutter-lg animate-surface-in">
      {/* Tinted KPI Strip */}
      <section aria-label="Key property metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
        <button
          type="button"
          onClick={() => onNavigate('rooms')}
          className="text-left rounded-xl border border-light-outline-variant bg-light-primary-tint p-gutter-md hover:border-light-primary/40 transition-colors"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-label text-label-sm text-light-primary-container">Occupied / Total</span>
            <Building2 className="w-[18px] h-[18px] text-light-primary-container shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
            {occupiedPlusReserved} / {kpis.totalRooms}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {kpis.available} Available · {kpis.maintenance} Maintenance
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reservations')}
          className="text-left rounded-xl border border-light-outline-variant bg-light-gold-container p-gutter-md hover:border-light-gold transition-colors"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-label text-label-sm text-light-on-gold-container">Today&apos;s Movements</span>
            <Luggage className="w-[18px] h-[18px] text-light-on-gold-container shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
            {kpis.checkInsToday} In · {kpis.checkOutsToday} Out
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {kpis.upcomingReservations} Upcoming Reservations
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('billing')}
          className="text-left rounded-xl border border-light-outline-variant bg-light-secondary-container p-gutter-md hover:border-light-secondary/40 transition-colors"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-label text-label-sm text-light-on-secondary-container">Monthly Revenue</span>
            <CreditCard className="w-[18px] h-[18px] text-light-on-secondary-container shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
            {formatCurrency(kpis.monthlyRevenue, false)}
          </p>
          <p className="font-body text-body-sm text-light-on-success-container">{kpis.revenueDeltaText}</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('room-service')}
          className="text-left rounded-xl border border-light-outline-variant bg-light-surface-container-low p-gutter-md hover:border-light-outline transition-colors"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-label text-label-sm text-light-on-warning-container">Pending Actions</span>
            <Clock className="w-[18px] h-[18px] text-light-on-warning-container shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
            {kpis.pendingBookings} Bookings · {kpis.pendingRequests} Req.
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {formatCurrency(kpis.pendingPaymentsAmount, false)} Pending Payments
          </p>
        </button>
      </section>

      {/* Occupancy & Revenue Chart + Room Operational Status */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <OccupancyChart sevenDay={chart.sevenDay} fourteenDay={chart.fourteenDay} />

        <article className="lg:col-span-4 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-gutter-md sm:p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface mb-1">Room Operational Status</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Live housekeeping &amp; availability breakdown
            </p>
          </div>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigateRoomsWithFilter('Available')}
              className="text-left rounded-lg bg-light-surface-container-lowest p-3 border border-light-outline-variant hover:border-light-success/50 transition-colors"
            >
              <p className="font-label text-label-sm text-light-success">Available</p>
              <p className="font-title text-title-lg text-light-on-surface tabular-nums">{kpis.available}</p>
            </button>
            <button
              type="button"
              onClick={() => onNavigateRoomsWithFilter('Occupied')}
              className="text-left rounded-lg bg-light-surface-container-lowest p-3 border border-light-outline-variant hover:border-light-primary/50 transition-colors"
            >
              <p className="font-label text-label-sm text-light-primary">Occupied</p>
              <p className="font-title text-title-lg text-light-on-surface tabular-nums">{kpis.occupied}</p>
            </button>
            <button
              type="button"
              onClick={() => onNavigateRoomsWithFilter('Reserved')}
              className="text-left rounded-lg bg-light-surface-container-lowest p-3 border border-light-outline-variant hover:border-light-info/50 transition-colors"
            >
              <p className="font-label text-label-sm text-light-info">Reserved</p>
              <p className="font-title text-title-lg text-light-on-surface tabular-nums">{kpis.reserved}</p>
            </button>
            <button
              type="button"
              onClick={() => onNavigateRoomsWithFilter('Cleaning / Insp.')}
              className="text-left rounded-lg bg-light-surface-container-lowest p-3 border border-light-outline-variant hover:border-light-warning/50 transition-colors"
            >
              <p className="font-label text-label-sm text-light-warning">Cleaning / Insp.</p>
              <p className="font-title text-title-lg text-light-on-surface tabular-nums">{kpis.maintenance}</p>
            </button>
          </div>
          <button
            type="button"
            onClick={() => onNavigateRoomsWithFilter('All')}
            className="w-full min-h-[44px] sm:min-h-0 py-2 px-4 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-md hover:bg-light-primary-tint transition-colors whitespace-nowrap"
          >
            Open Room Status Board
          </button>
        </article>
      </section>

      {/* Today's Arrivals & Recent Bookings Table */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Today&apos;s Arrivals &amp; Recent Bookings
          </h2>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter recent bookings">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'Checked In', label: 'Checked In' },
                { id: 'Confirmed', label: 'Confirmed' },
              ] as const
            ).map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(btn.id)}
                  className={`min-h-[36px] sm:min-h-0 px-3 py-1 rounded-sm border font-label text-label-sm transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-light-primary bg-light-primary-tint text-light-primary-container'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Card List */}
        <div className="md:hidden flex flex-col gap-gutter-sm">
          {visibleBookings.length === 0 ? (
            <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
              No bookings match the selected status.
            </div>
          ) : (
            visibleBookings.map((booking) => (
              <button
                key={booking.id}
                type="button"
                onClick={() => onSelectBooking(booking.id)}
                className="w-full text-left rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex flex-col gap-2 active:bg-light-surface transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-md text-light-primary">{booking.ref}</span>
                  <StatusBadge label={booking.status} />
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-title text-title-sm text-light-on-surface truncate">
                    {booking.guestName}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                    {formatCurrency(booking.amount)}
                  </span>
                </div>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Room {booking.roomNumber} · {booking.roomCategory}
                </span>
              </button>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block w-full overflow-x-auto rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Booking Ref
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Guest
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Room
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">
                  Status
                </th>
                <th scope="col" className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {visibleBookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                    No bookings match the selected status.
                  </td>
                </tr>
              ) : (
                visibleBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    onClick={() => onSelectBooking(booking.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectBooking(booking.id);
                      }
                    }}
                    tabIndex={0}
                    className="hover:bg-light-surface cursor-pointer transition-colors"
                  >
                    <td className="px-gutter-md py-3 font-mono text-mono-md text-light-primary whitespace-nowrap">
                      {booking.ref}
                    </td>
                    <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface whitespace-nowrap">
                      {booking.guestName}
                    </td>
                    <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                      {booking.roomNumber} · {booking.roomCategory}
                    </td>
                    <td className="px-gutter-md py-3 whitespace-nowrap">
                      <StatusBadge label={booking.status} />
                    </td>
                    <td className="px-gutter-md py-3 text-right font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                      {formatCurrency(booking.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
