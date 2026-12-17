import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useHotel } from '../../context/HotelContext';
import { AdminModule } from '../../types/hotel';
import { EASE_OUT, staggerContainer, staggerItem } from '../motion';

interface DashboardViewProps {
  onNavigate: (mod: AdminModule) => void;
  onOpenPublicSite: () => void;
}

const MONTHLY_HISTORY = [
  { month: 'Jul', rooms: 26400, foodFleet: 8200 },
  { month: 'Aug', rooms: 31200, foodFleet: 10800 },
  { month: 'Sep', rooms: 25800, foodFleet: 9100 },
  { month: 'Oct', rooms: 32500, foodFleet: 12100 },
  { month: 'Nov', rooms: 31900, foodFleet: 11200 },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onOpenPublicSite,
}) => {
  const {
    rooms,
    bookings,
    vehicles,
    vehicleBookings,
    foodItems,
    foodOrders,
    payments,
    expenses,
    website,
  } = useHotel();

  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const activeRooms = rooms.filter((r) => !r.archived);
    const availableRooms = activeRooms.filter((r) => r.status === 'Available').length;
    const occupiedRooms = activeRooms.filter((r) => r.status === 'Occupied').length;
    const reservedRooms = activeRooms.filter((r) => r.status === 'Reserved').length;
    const maintRooms = activeRooms.filter(
      (r) => r.status === 'Maintenance' || r.status === 'Cleaning'
    ).length;

    const todayBookings = bookings.filter(
      (b) => b.checkIn === '2026-12-16' || b.checkOut === '2026-12-16'
    ).length;
    const checkInsToday = bookings.filter(
      (b) => b.checkIn === '2026-12-16' && b.status !== 'Cancelled'
    ).length;
    const checkOutsToday = bookings.filter(
      (b) => b.checkOut === '2026-12-16' && b.status !== 'Cancelled'
    ).length;

    const availVehicles = vehicles.filter((v) => v.status === 'Available').length;
    const bookedVehicles = vehicles.filter((v) => v.status === 'Booked').length;
    const lowStockCount = foodItems.filter(
      (f) => f.stock > 0 && f.stock <= f.minStock
    ).length;

    const pendingBalances = bookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + Math.max(0, b.totalAmount - b.paidAmount), 0);

    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    const isCurrentMonth = (date: string) => date.startsWith('2026-12');
    const roomRev = bookings
      .filter((b) => b.status !== 'Cancelled' && isCurrentMonth(b.checkIn))
      .reduce((s, b) => s + b.totalAmount, 0);
    const fbRev = foodOrders
      .filter((o) => o.status !== 'Cancelled' && isCurrentMonth(o.createdAt))
      .reduce((s, o) => s + o.totalAmount, 0);
    const fleetRev = vehicleBookings
      .filter((v) => v.status !== 'Cancelled' && isCurrentMonth(v.startDate))
      .reduce((s, v) => s + v.totalAmount, 0);
    const totalMonthlyRev = roomRev + fbRev + fleetRev;

    const occupancyPct = activeRooms.length
      ? Math.round(((occupiedRooms + reservedRooms) / activeRooms.length) * 100)
      : 0;

    return {
      totalRooms: activeRooms.length,
      availableRooms,
      occupiedRooms,
      reservedRooms,
      maintRooms,
      todayBookings,
      checkInsToday,
      checkOutsToday,
      availVehicles,
      totalVehicles: vehicles.length,
      bookedVehicles,
      lowStockCount,
      pendingBalances,
      totalExpenses,
      roomRev,
      fbRev,
      fleetRev,
      totalMonthlyRev,
      occupancyPct,
    };
  }, [rooms, bookings, vehicles, vehicleBookings, foodItems, foodOrders, expenses]);

  const recentBookings = useMemo(() => bookings.slice(0, 4), [bookings]);
  const latestPayment = payments[0];
  const activeFoodOrder = foodOrders.find((o) => o.status === 'Preparing') ?? foodOrders[0];
  const lowStockItem =
    foodItems.find((f) => f.stock > 0 && f.stock <= f.minStock) ?? foodItems[4];

  const chartMonths = [
    ...MONTHLY_HISTORY.map((m) => ({ ...m, isCurrent: false })),
    {
      month: 'Dec',
      rooms: metrics.roomRev,
      foodFleet: metrics.fbRev + metrics.fleetRev,
      isCurrent: true,
    },
  ];
  const maxMonthTotal = Math.max(
    ...chartMonths.map((item) => item.rooms + item.foodFleet),
    1
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Hotel Operations Overview
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Wednesday, December 16, 2026 · Live local inventory &amp; financial summary
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onOpenPublicSite}
            className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded font-label text-label-sm transition-colors ${
              website.published
                ? 'bg-success-container text-on-success-container'
                : 'bg-warning-container text-on-warning-container'
            }`}
          >
            <span className="material-symbols-outlined text-body-sm">
              {website.published ? 'public' : 'visibility_off'}
            </span>
            <span>{website.published ? 'Public Website Published' : 'Website Draft Mode'}</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Grid (4 Financial & Operations Cards) */}
      <motion.section
        aria-label="Key metrics"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
      >
        <motion.article
          variants={staggerItem}
          whileHover={{ y: -3 }}
          onClick={() => onNavigate('rooms')}
          className="cursor-pointer bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full hover:border-light-secondary transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Available / Total Rooms
            </span>
            <span className="material-symbols-outlined text-light-secondary dark:text-dark-secondary">
              bed
            </span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {metrics.availableRooms} / {metrics.totalRooms}
          </p>
          <div className="flex flex-wrap items-center gap-gutter-sm text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            <span>{metrics.occupiedRooms} Occupied</span>
            <span>·</span>
            <span>{metrics.reservedRooms} Reserved</span>
            <span>·</span>
            <span className="text-error">{metrics.maintRooms} Maint.</span>
          </div>
        </motion.article>

        <motion.article
          variants={staggerItem}
          whileHover={{ y: -3 }}
          onClick={() => onNavigate('room-bookings')}
          className="cursor-pointer bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full hover:border-light-secondary transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Today&apos;s Bookings
            </span>
            <span className="material-symbols-outlined text-light-primary dark:text-dark-primary">
              event_available
            </span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {metrics.todayBookings}
          </p>
          <div className="flex items-center gap-gutter-sm text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            <span>{metrics.checkInsToday} Check-ins</span>
            <span>·</span>
            <span>{metrics.checkOutsToday} Check-outs</span>
          </div>
        </motion.article>

        <motion.article
          variants={staggerItem}
          whileHover={{ y: -3 }}
          onClick={() => onNavigate('food')}
          className="cursor-pointer bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full hover:border-light-secondary transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Vehicles &amp; Kitchen Stock
            </span>
            <span className="material-symbols-outlined text-warm-champagne">directions_car</span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {metrics.availVehicles} / {metrics.totalVehicles} Fleet
          </p>
          <div className="flex items-center gap-gutter-sm text-body-sm tabular-nums">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {metrics.bookedVehicles} Booked
            </span>
            <span>·</span>
            <span className="text-warning font-label">
              {metrics.lowStockCount} Low Stock Items
            </span>
          </div>
        </motion.article>

        <motion.article
          variants={staggerItem}
          whileHover={{ y: -3 }}
          onClick={() => onNavigate('payments')}
          className="cursor-pointer bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full hover:border-light-secondary transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Monthly Revenue
            </span>
            <span className="material-symbols-outlined text-success">payments</span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            ${metrics.totalMonthlyRev.toLocaleString()}
          </p>
          <div className="flex items-center gap-gutter-sm text-body-sm tabular-nums">
            <span className="text-warning font-label">
              ${metrics.pendingBalances.toLocaleString()} Pending
            </span>
            <span>·</span>
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ${metrics.totalExpenses.toLocaleString()} Exp.
              </span>
            </div>
        </motion.article>
      </motion.section>

      {/* Charts Row */}
      <section
        aria-label="Analytics charts"
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch"
      >
        {/* Monthly Revenue Chart */}
        <article className="lg:col-span-8 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Revenue Overview (Last 6 Months)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Combined Rooms, Food &amp; Beverage, and Vehicle Rentals
              </p>
            </div>
            <div className="flex items-center gap-gutter-md text-body-sm">
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-2.5 h-2.5 rounded-sm bg-light-primary dark:bg-dark-primary" />
                Rooms
              </span>
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-2.5 h-2.5 rounded-sm bg-light-secondary dark:bg-dark-secondary" />
                Food &amp; Fleet
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-gutter-md items-end h-44 pt-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
            {chartMonths.map((item, index) => {
              const roomPct = Math.max(2, (item.rooms / maxMonthTotal) * 100);
              const fleetPct = Math.max(1, (item.foodFleet / maxMonthTotal) * 100);
              return (
                <div
                  key={item.month}
                  onMouseEnter={() => setHoveredMonth(item.month)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="relative flex flex-col items-center gap-gutter-xs h-full justify-end cursor-pointer"
                >
                  {hoveredMonth === item.month && (
                    <div className="absolute -top-2 bg-light-primary text-light-on-primary px-2 py-1 rounded text-label-sm font-mono tabular-nums whitespace-nowrap shadow-sm z-10">
                      ${(item.rooms + item.foodFleet).toLocaleString()}
                    </div>
                  )}
                  <div className="w-full max-w-10 flex flex-col gap-0.5 justify-end h-32">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${fleetPct}%` }}
                      transition={{ duration: 0.55, ease: EASE_OUT, delay: index * 0.05 }}
                      className={`w-full flex-none ${
                        item.isCurrent
                          ? 'bg-warm-champagne'
                          : 'bg-light-secondary dark:bg-dark-secondary'
                      } rounded-t-sm transition-opacity`}
                    />
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${roomPct}%` }}
                      transition={{ duration: 0.55, ease: EASE_OUT, delay: index * 0.05 + 0.05 }}
                      className="w-full flex-none bg-light-primary dark:bg-dark-primary rounded-b-sm"
                    />
                  </div>
                  <span
                    className={`font-label text-label-sm ${
                      item.isCurrent
                        ? 'text-light-primary dark:text-dark-primary font-bold'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
        </article>

        {/* Occupancy & Revenue Split */}
        <article className="lg:col-span-4 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <div>
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Room Occupancy &amp; Mix
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Current physical inventory utilization
            </p>
          </div>

          <div className="flex items-center justify-center py-gutter-sm">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  className="text-light-outline-variant dark:text-dark-outline-variant"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />
                <motion.circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  className="text-[#238C85] dark:text-[#3FB8AF]"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: Math.min(1, metrics.occupancyPct / 100) }}
                  transition={{ duration: 0.9, ease: EASE_OUT }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {metrics.occupancyPct}%
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Live Occupancy
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs text-body-sm border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Room Revenue
              </span>
              <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                ${metrics.roomRev.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Food &amp; Beverage
              </span>
              <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                ${metrics.fbRev.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Vehicle Rentals
              </span>
              <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                ${metrics.fleetRev.toLocaleString()}
              </span>
            </div>
          </div>
        </article>
      </section>

      {/* Recent Activity Tables */}
      <section aria-label="Recent operations" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
        <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              Recent Bookings &amp; Check-ins
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('room-bookings')}
              className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline"
            >
              View All
            </button>
          </div>

          <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                    Booking
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                    Guest
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                    Room
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                    Status
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md text-right">
                    Balance
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {recentBookings.map((b) => {
                  const balance = Math.max(0, b.totalAmount - b.paidAmount);
                  const badgeStyle =
                    b.status === 'Checked In'
                      ? 'bg-success-container text-on-success-container'
                      : b.status === 'Confirmed'
                        ? 'bg-accent-container text-on-accent-container'
                        : b.status === 'Checked Out'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-light-surface-container text-light-on-surface-variant';
                  return (
                    <tr
                      key={b.id}
                      onClick={() => onNavigate('room-bookings')}
                      className="cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
                    >
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {b.id}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                        {b.guestName}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {b.roomLabel}
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <span
                          className={`inline-flex px-gutter-sm py-gutter-xs rounded font-label text-label-sm whitespace-nowrap ${badgeStyle}`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        ${balance.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payments & Inventory Alerts */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              Payments &amp; Inventory Alerts
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('payments')}
              className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline"
            >
              Ledger
            </button>
          </div>
          <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {latestPayment && (
              <div
                onClick={() => onNavigate('payments')}
                className="cursor-pointer p-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
              >
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-success">check_circle</span>
                  <div>
                    <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                      {latestPayment.category} · {latestPayment.referenceId}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {latestPayment.method} · {latestPayment.timestamp}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-mono-md text-success tabular-nums">
                  +${latestPayment.amount.toFixed(2)}
                </span>
              </div>
            )}

            {activeFoodOrder && (
              <div
                onClick={() => onNavigate('food-orders')}
                className="cursor-pointer p-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
              >
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-secondary dark:text-dark-secondary">
                    room_service
                  </span>
                  <div>
                    <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                      Room Service · {activeFoodOrder.roomNumber}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {activeFoodOrder.items.map((i) => `${i.qty}x ${i.name}`).join(', ')} ·{' '}
                      {activeFoodOrder.status}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  ${activeFoodOrder.totalAmount.toFixed(2)}
                </span>
              </div>
            )}

            {lowStockItem && (
              <div
                onClick={() => onNavigate('food')}
                className="cursor-pointer p-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
              >
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-warning">inventory_2</span>
                  <div>
                    <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                      Low Stock: {lowStockItem.name}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {lowStockItem.stock} {lowStockItem.unit} remaining (Min:{' '}
                      {lowStockItem.minStock} {lowStockItem.unit})
                    </p>
                  </div>
                </div>
                <span className="inline-flex px-gutter-sm py-gutter-xs rounded bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
                  Low Stock
                </span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
