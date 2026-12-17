import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Search } from 'lucide-react';
import {
  CHAUFFEUR_ROSTER,
  PAYMENT_METHODS,
  ROOM_CATEGORIES,
  ROOM_MAP,
  TOTAL_HOTEL_ROOMS,
} from '../data/hotelData';
import {
  ErpTab,
  Reservation,
  ReservationStatus,
  RoomCategoryId,
  ServiceCategory,
  ServiceRequest,
  ServiceStatus,
} from '../types';
import { calculateInvoiceBreakdown, formatCurrency, formatDateRange } from '../utils/format';
import { getReservationTone, getServiceTone, StatusBadge } from './StatusBadge';

interface StaffERPProps {
  reservations: Reservation[];
  serviceRequests: ServiceRequest[];
  availabilityByCategory: Record<RoomCategoryId, number>;
  occupiedRoomsCount: number;
  onOpenHome: () => void;
  onOpenPortal: () => void;
  onOpenWalkInBooking: () => void;
  onOpenReceipt: (reservation: Reservation) => void;
  onUpdateReservationStatus: (id: string, status: ReservationStatus) => void;
  onMarkPaid: (id: string, method: string) => void;
  onUpdateServiceStatus: (id: string, status: ServiceStatus, assignedTo?: string) => void;
  onResetDemoData: () => void;
}

const ERP_TABS: { id: ErpTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'reservations', label: 'Reservations' },
  { id: 'services', label: 'Service Desk' },
];

const RES_FILTERS: ('All' | ReservationStatus)[] = [
  'All',
  'Checked In',
  'Confirmed',
  'Completed',
  'Cancelled',
];

const SVC_FILTERS: { id: 'all' | ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Desks' },
  { id: 'dining', label: 'In-Room Dining' },
  { id: 'housekeeping', label: 'Housekeeping' },
  { id: 'transport', label: 'Chauffeur' },
];

export function StaffERP({
  reservations,
  serviceRequests,
  availabilityByCategory,
  occupiedRoomsCount,
  onOpenHome,
  onOpenPortal,
  onOpenWalkInBooking,
  onOpenReceipt,
  onUpdateReservationStatus,
  onMarkPaid,
  onUpdateServiceStatus,
  onResetDemoData,
}: StaffERPProps) {
  const [activeTab, setActiveTab] = useState<ErpTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [resFilter, setResFilter] = useState<'All' | ReservationStatus>('All');
  const [svcFilter, setSvcFilter] = useState<'all' | ServiceCategory>('all');
  const [driverDrafts, setDriverDrafts] = useState<Record<string, string>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  const occupancyPct = Math.round((occupiedRoomsCount / TOTAL_HOTEL_ROOMS) * 100);

  const checkedInCount = useMemo(
    () => reservations.filter((r) => r.status === 'Checked In').length,
    [reservations]
  );

  const openServicesCount = useMemo(
    () =>
      serviceRequests.filter(
        (sr) => sr.status === 'Requested' || sr.status === 'Preparing' || sr.status === 'Assigned'
      ).length,
    [serviceRequests]
  );

  const collectedFolioTotal = useMemo(() => {
    return reservations
      .filter((r) => r.paymentStatus === 'Paid')
      .reduce((sum, r) => {
        const includeTax = r.id !== 'RES-2026-0842' && r.id !== 'RES-2026-0511';
        return sum + calculateInvoiceBreakdown(r, includeTax).total;
      }, 0);
  }, [reservations]);

  const filteredReservations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reservations.filter((r) => {
      const matchesStatus = resFilter === 'All' || r.status === resFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      const room = ROOM_MAP[r.roomCategoryId];
      return (
        r.id.toLowerCase().includes(q) ||
        r.guestName.toLowerCase().includes(q) ||
        room.name.toLowerCase().includes(q) ||
        (r.roomNumber || '').toLowerCase().includes(q)
      );
    });
  }, [reservations, resFilter, searchQuery]);

  const filteredServices = useMemo(() => {
    return serviceRequests.filter((sr) => svcFilter === 'all' || sr.category === svcFilter);
  }, [serviceRequests, svcFilter]);

  const openServiceQueue = useMemo(
    () =>
      serviceRequests.filter(
        (sr) => sr.status === 'Requested' || sr.status === 'Preparing' || sr.status === 'Assigned'
      ),
    [serviceRequests]
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-lg min-w-0">
            <button
              type="button"
              onClick={onOpenHome}
              className="flex items-center gap-2 font-headline text-headline-sm text-light-on-surface whitespace-nowrap shrink-0 rounded"
            >
              <span className="w-2 h-2 rounded-full bg-light-gold shrink-0" aria-hidden="true" />
              <span>Grandview Staff ERP</span>
            </button>

            <nav aria-label="Staff ERP navigation" className="hidden md:flex items-center gap-1">
              {ERP_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`px-3.5 py-1.5 rounded-lg font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-light-primary-tint text-light-primary-container'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onOpenHome}
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary font-label text-label-sm whitespace-nowrap shrink-0"
            >
              Hotel Website
            </button>
            <button
              type="button"
              onClick={onOpenPortal}
              className="inline-flex items-center px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container font-label text-label-sm whitespace-nowrap shrink-0"
            >
              Guest Portal
            </button>
          </div>
        </div>

        {/* Mobile Tabs */}
        <nav
          aria-label="Mobile ERP navigation"
          className="md:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-1.5 flex items-center gap-1 overflow-x-auto"
        >
          {ERP_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-label text-label-md whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-light-primary-tint text-light-primary-container'
                    : 'text-light-on-surface-variant'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-md lg:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Heading Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
              Front Desk Operations
            </span>
            <h1 className="font-display text-display-sm-mobile md:text-display-sm text-light-on-surface">
              Property &amp; Service Console
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            {confirmReset ? (
              <div className="inline-flex items-center gap-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5">
                <span className="font-body text-body-sm text-light-on-surface">
                  Reset sample data?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetDemoData();
                    setConfirmReset(false);
                  }}
                  className="font-label text-label-sm text-light-error hover:underline"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="font-label text-label-sm text-light-on-surface-variant hover:underline"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface font-label text-label-md whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reset Data</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenWalkInBooking}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>New Walk-In Booking</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg">
            <p className="font-label text-label-sm text-light-on-surface-variant">Room Occupancy</p>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
              {occupiedRoomsCount} / {TOTAL_HOTEL_ROOMS}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {occupancyPct}% occupied today
            </p>
          </div>
          <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg">
            <p className="font-label text-label-sm text-light-on-surface-variant">
              Tracked Check-Ins
            </p>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
              {checkedInCount}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {reservations.filter((r) => r.status === 'Confirmed').length} upcoming arrivals
            </p>
          </div>
          <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg">
            <p className="font-label text-label-sm text-light-on-surface-variant">
              Open Service Tickets
            </p>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
              {openServicesCount}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              Synced live with Guest Portal
            </p>
          </div>
          <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg">
            <p className="font-label text-label-sm text-light-on-surface-variant">
              Collected Folio
            </p>
            <p className="font-mono text-title-lg text-light-on-surface tabular-nums mt-2">
              {formatCurrency(collectedFolioTotal)}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {reservations.filter((r) => r.paymentStatus === 'Pending' && r.status !== 'Cancelled').length}{' '}
              folios awaiting settlement
            </p>
          </div>
        </section>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Inventory & Active Reservations */}
            <section className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg">
                <h2 className="font-headline text-headline-md text-light-on-surface mb-gutter-md">
                  Inventory by Suite Category
                </h2>
                <div className="divide-y divide-light-outline-variant">
                  {ROOM_CATEGORIES.map((room) => {
                    const available = availabilityByCategory[room.id];
                    const occupied = room.totalUnits - available;
                    return (
                      <div
                        key={room.id}
                        className="py-3 flex items-center justify-between gap-gutter-md"
                      >
                        <div>
                          <p className="font-title text-title-sm text-light-on-surface">
                            {room.name}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                            {formatCurrency(room.rate)} / night · {occupied} of {room.totalUnits}{' '}
                            occupied
                          </p>
                        </div>
                        <StatusBadge
                          label={`${available} open`}
                          tone={
                            available === 0
                              ? 'error'
                              : available <= room.lowStockThreshold
                                ? 'gold'
                                : 'sage'
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg">
                <div className="flex items-center justify-between gap-2 mb-gutter-md">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    In-House &amp; Upcoming Guests
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reservations')}
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    View All
                  </button>
                </div>
                <div className="divide-y divide-light-outline-variant">
                  {reservations
                    .filter((r) => r.status === 'Checked In' || r.status === 'Confirmed')
                    .slice(0, 5)
                    .map((res) => {
                      const room = ROOM_MAP[res.roomCategoryId];
                      return (
                        <div
                          key={res.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-gutter-md"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                                {res.id}
                              </span>
                              <StatusBadge
                                label={res.status}
                                tone={getReservationTone(res.status)}
                              />
                            </div>
                            <p className="font-title text-title-sm text-light-on-surface">
                              {res.guestName} · {res.roomNumber ? `Room ${res.roomNumber} · ` : ''}
                              {room.shortName}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                              {formatDateRange(res.checkIn, res.checkOut)} · {res.paymentStatus}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {res.status === 'Confirmed' && (
                              <button
                                type="button"
                                onClick={() => onUpdateReservationStatus(res.id, 'Checked In')}
                                className="px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap"
                              >
                                Check In
                              </button>
                            )}
                            {res.status === 'Checked In' && (
                              <button
                                type="button"
                                onClick={() => onUpdateReservationStatus(res.id, 'Completed')}
                                className="px-3 py-1.5 rounded-lg border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-sm whitespace-nowrap"
                              >
                                Check Out
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </section>

            {/* Open Service Queue */}
            <aside className="lg:col-span-5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Open Service Queue
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('services')}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  Manage All
                </button>
              </div>
              {openServiceQueue.length === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant">
                  All guest service tickets are completed.
                </p>
              ) : (
                <div className="flex flex-col gap-gutter-sm">
                  {openServiceQueue.map((sr) => (
                    <div
                      key={sr.id}
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-sm text-light-on-surface">
                          {sr.title}
                        </span>
                        <StatusBadge label={sr.status} tone={getServiceTone(sr.status)} />
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {sr.guestName} · Room {sr.roomNumber} · {sr.summary}
                      </p>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateServiceStatus(
                              sr.id,
                              sr.category === 'dining' ? 'Delivered' : 'Completed'
                            )
                          }
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          {sr.category === 'dining' ? 'Mark Delivered' : 'Mark Completed'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </aside>
          </div>
        )}

        {/* Reservations Tab */}
        {activeTab === 'reservations' && (
          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div className="relative w-full md:max-w-xs">
                <Search
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search guest, room, or RES ID..."
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-light-surface-container-low overflow-x-auto">
                {RES_FILTERS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setResFilter(status)}
                    className={`px-3 py-1.5 rounded-md font-label text-label-sm whitespace-nowrap transition-colors ${
                      resFilter === status
                        ? 'bg-light-surface-container-lowest text-light-primary-container shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto -mx-gutter-lg px-gutter-lg">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                    <th className="py-2.5 pr-4">Reservation</th>
                    <th className="py-2.5 pr-4">Guest</th>
                    <th className="py-2.5 pr-4">Suite</th>
                    <th className="py-2.5 pr-4">Dates</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 pr-4 text-right">Folio</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                  {filteredReservations.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-8 text-center text-light-on-surface-variant font-body text-body-md"
                      >
                        No reservations match your search filter.
                      </td>
                    </tr>
                  ) : (
                    filteredReservations.map((res) => {
                      const room = ROOM_MAP[res.roomCategoryId];
                      const includeTax = res.id !== 'RES-2026-0842' && res.id !== 'RES-2026-0511';
                      const { total } = calculateInvoiceBreakdown(res, includeTax);
                      return (
                        <tr key={res.id} className="hover:bg-light-surface">
                          <td className="py-3 pr-4 font-mono text-mono-sm text-light-primary tabular-nums whitespace-nowrap">
                            {res.id}
                          </td>
                          <td className="py-3 pr-4">
                            <p className="font-title text-title-sm text-light-on-surface">
                              {res.guestName}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                              {res.guestPhone}
                            </p>
                          </td>
                          <td className="py-3 pr-4 whitespace-nowrap">
                            {res.roomNumber ? `Rm ${res.roomNumber} · ` : ''}
                            {room.shortName}
                          </td>
                          <td className="py-3 pr-4 tabular-nums whitespace-nowrap text-body-sm text-light-on-surface-variant">
                            {formatDateRange(res.checkIn, res.checkOut)}
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-1.5">
                              <StatusBadge
                                label={res.status}
                                tone={getReservationTone(res.status)}
                              />
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-right font-mono text-mono-sm tabular-nums whitespace-nowrap">
                            <div>{formatCurrency(total)}</div>
                            <div
                              className={`font-body text-body-sm ${
                                res.paymentStatus === 'Paid'
                                  ? 'text-light-success'
                                  : 'text-light-warning'
                              }`}
                            >
                              {res.paymentStatus}
                            </div>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              {res.status === 'Confirmed' && (
                                <button
                                  type="button"
                                  onClick={() => onUpdateReservationStatus(res.id, 'Checked In')}
                                  className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                                >
                                  Check In
                                </button>
                              )}
                              {res.status === 'Checked In' && (
                                <button
                                  type="button"
                                  onClick={() => onUpdateReservationStatus(res.id, 'Completed')}
                                  className="px-2.5 py-1 rounded border border-light-outline-variant text-light-on-surface font-label text-label-sm"
                                >
                                  Check Out
                                </button>
                              )}
                              {res.paymentStatus === 'Pending' && res.status !== 'Cancelled' && (
                                <button
                                  type="button"
                                  onClick={() => onMarkPaid(res.id, PAYMENT_METHODS[2])}
                                  className="font-label text-label-sm text-light-primary hover:underline"
                                >
                                  Mark Paid
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => onOpenReceipt(res)}
                                className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface hover:underline"
                              >
                                Folio
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Service Desk Tab */}
        {activeTab === 'services' && (
          <section className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-light-surface-container-low w-fit overflow-x-auto">
              {SVC_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSvcFilter(f.id)}
                  className={`px-3 py-1.5 rounded-md font-label text-label-sm whitespace-nowrap transition-colors ${
                    svcFilter === f.id
                      ? 'bg-light-surface-container-lowest text-light-primary-container shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {filteredServices.map((sr) => {
                const selectedDriver = driverDrafts[sr.id] ?? sr.assignedTo ?? CHAUFFEUR_ROSTER[0];
                const isDone =
                  sr.status === 'Delivered' ||
                  sr.status === 'Completed' ||
                  sr.status === 'Cancelled';

                return (
                  <article
                    key={sr.id}
                    className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-title text-title-md text-light-on-surface">
                          {sr.title}
                        </span>
                        <StatusBadge label={sr.status} tone={getServiceTone(sr.status)} />
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {sr.guestName} · Room {sr.roomNumber} · Logged {sr.createdAtLabel}
                      </p>
                      <p className="font-body text-body-md text-light-on-surface mt-2 tabular-nums">
                        {sr.summary}
                      </p>
                      {sr.details && (
                        <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                          {sr.details}
                        </p>
                      )}
                    </div>

                    {!isDone && (
                      <div className="pt-3 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                        {sr.category === 'transport' && sr.status === 'Requested' ? (
                          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                            <select
                              aria-label={`Assign driver for ${sr.id}`}
                              value={selectedDriver}
                              onChange={(e) =>
                                setDriverDrafts((prev) => ({ ...prev, [sr.id]: e.target.value }))
                              }
                              className="rounded-lg border border-light-outline-variant bg-light-surface px-2.5 py-1.5 text-body-sm text-light-on-surface"
                            >
                              {CHAUFFEUR_ROSTER.map((driver) => (
                                <option key={driver} value={driver}>
                                  {driver}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateServiceStatus(sr.id, 'Assigned', selectedDriver)
                              }
                              className="px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap"
                            >
                              Assign Driver
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            {sr.category === 'dining' && sr.status === 'Requested' && (
                              <button
                                type="button"
                                onClick={() => onUpdateServiceStatus(sr.id, 'Preparing')}
                                className="px-3 py-1.5 rounded-lg border border-light-outline-variant text-light-on-surface font-label text-label-sm whitespace-nowrap"
                              >
                                Start Preparing
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateServiceStatus(
                                  sr.id,
                                  sr.category === 'dining' ? 'Delivered' : 'Completed'
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap"
                            >
                              {sr.category === 'dining' ? 'Mark Delivered' : 'Mark Completed'}
                            </button>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => onUpdateServiceStatus(sr.id, 'Cancelled')}
                          className="font-label text-label-sm text-light-error hover:underline"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
