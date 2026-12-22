import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCheck, Download, RotateCcw, Search } from 'lucide-react';
import type {
  AuditLogEntry,
  Booking,
  FnbOrder,
  HousekeepingTask,
  Invoice,
  ModuleId,
  NotificationItem,
  PropertyOverviewBaseline,
  PropertySettings,
  Room,
} from '../../types/erp';
import { downloadCsv, formatCurrency } from '../../utils/format';
import { StatusBadge } from '../StatusBadge';

/* -------------------------------------------------------------------------- */
/*                               REPORTS MODULE                               */
/* -------------------------------------------------------------------------- */

interface ReportsModuleProps {
  kpis: PropertyOverviewBaseline;
  bookings: Booking[];
  rooms: Room[];
  invoices: Invoice[];
  fnbOrders: FnbOrder[];
  housekeepingTasks: HousekeepingTask[];
  onBack: () => void;
  onExportToast: (label: string) => void;
}

export function ReportsModule({
  kpis,
  bookings,
  rooms,
  invoices,
  fnbOrders,
  housekeepingTasks,
  onBack,
  onExportToast,
}: ReportsModuleProps) {
  const occPct = Math.round(((kpis.occupied + kpis.reserved) / Math.max(1, kpis.totalRooms)) * 1000) / 10;

  const categoryBreakdown = [
    { label: 'Deluxe King', pct: 84, color: '#287C72' },
    { label: 'Executive Suite', pct: 78, color: '#4A6150' },
    { label: 'Penthouse', pct: 68, color: '#C5A46D' },
    { label: 'Garden Double', pct: 72, color: '#2B6CB0' },
  ];

  const revenueMix = [
    { label: 'Room Accommodations', amount: Math.round(kpis.monthlyRevenue * 0.78), pct: 78, color: '#287C72' },
    { label: 'Food & Beverage', amount: Math.round(kpis.monthlyRevenue * 0.15), pct: 15, color: '#C5A46D' },
    { label: 'Transfers & Concierge', amount: Math.round(kpis.monthlyRevenue * 0.07), pct: 7, color: '#4A6150' },
  ];

  const handleExportBookings = () => {
    downloadCsv(
      'grandview-reservations-dec-2026.csv',
      ['Ref', 'Guest', 'Room', 'Category', 'Check-In', 'Check-Out', 'Status', 'Payment', 'Amount'],
      bookings.map((b) => [
        b.ref,
        b.guestName,
        b.roomNumber,
        b.roomCategory,
        b.checkIn,
        b.checkOut,
        b.status,
        b.paymentStatus,
        b.amount.toFixed(2),
      ]),
    );
    onExportToast('Reservations CSV downloaded.');
  };

  const handleExportInvoices = () => {
    downloadCsv(
      'grandview-revenue-summary-dec-2026.csv',
      ['Invoice', 'Booking', 'Guest', 'Room', 'Status', 'Subtotal', 'Tax', 'Total', 'Paid'],
      invoices.map((i) => [
        i.invoiceCode,
        i.bookingRef,
        i.guestName,
        i.roomNumber,
        i.status,
        i.subtotal.toFixed(2),
        i.tax.toFixed(2),
        i.amount.toFixed(2),
        i.paidAmount.toFixed(2),
      ]),
    );
    onExportToast('Revenue & Invoices CSV downloaded.');
  };

  const handleExportHousekeeping = () => {
    downloadCsv(
      'grandview-housekeeping-dec-2026.csv',
      ['Room', 'Category', 'Assignee', 'Task', 'Priority', 'Status', 'Updated'],
      housekeepingTasks.map((h) => [
        h.roomNumber,
        h.roomCategory,
        h.assignee,
        h.task,
        h.priority,
        h.status,
        h.updatedAt,
      ]),
    );
    onExportToast('Housekeeping CSV downloaded.');
  };

  const handleExportFnb = () => {
    downloadCsv(
      'grandview-fnb-orders-dec-2026.csv',
      ['Order', 'Room', 'Guest', 'Items', 'Status', 'Amount', 'Time'],
      fnbOrders.map((o) => [o.orderCode, o.roomNumber, o.guestName, o.itemsSummary, o.status, o.amount.toFixed(2), o.orderedAt]),
    );
    onExportToast('F&B Orders CSV downloaded.');
  };

  const reportRows = [
    {
      name: 'Occupancy & ADR',
      period: 'Dec 2026',
      metric: `${occPct}% Occ · ₹342 ADR · ${rooms.length} tracked units`,
      format: 'CSV',
      onDownload: handleExportBookings,
    },
    {
      name: 'Revenue Summary',
      period: 'MTD Dec 2026',
      metric: formatCurrency(kpis.monthlyRevenue),
      format: 'CSV',
      onDownload: handleExportInvoices,
    },
    {
      name: 'Housekeeping Turnaround',
      period: 'Dec 17, 2026',
      metric: `${housekeepingTasks.filter((h) => h.status === 'Approved').length} / ${housekeepingTasks.length} Approved`,
      format: 'CSV',
      onDownload: handleExportHousekeeping,
    },
    {
      name: 'F&B Order Ledger',
      period: 'Dec 17, 2026',
      metric: `${fnbOrders.length} Orders · ${formatCurrency(fnbOrders.reduce((s, o) => s + o.amount, 0))}`,
      format: 'CSV',
      onDownload: handleExportFnb,
    },
  ];

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-lg animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Reports &amp; Analytics</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Occupancy, revenue, F&amp;B, housekeeping &amp; staff performance reports
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
        >
          Back to Overview
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
        <div className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-3">
          <h3 className="font-headline text-headline-sm text-light-on-surface">Occupancy by Room Category</h3>
          <div className="flex flex-col gap-3">
            {categoryBreakdown.map((row) => (
              <div key={row.label} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-body-sm">
                  <span className="font-body text-light-on-surface">{row.label}</span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">{row.pct}%</span>
                </div>
                <svg viewBox="0 0 100 6" preserveAspectRatio="none" className="w-full h-2 rounded-full overflow-hidden">
                  <rect x="0" y="0" width="100" height="6" fill="#E3DFD3" />
                  <rect x="0" y="0" width={row.pct} height="6" rx="3" fill={row.color} />
                </svg>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-3">
          <h3 className="font-headline text-headline-sm text-light-on-surface">Revenue Mix (MTD)</h3>
          <div className="flex flex-col gap-3">
            {revenueMix.map((row) => (
              <div key={row.label} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-body-sm">
                  <span className="font-body text-light-on-surface">{row.label}</span>
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {formatCurrency(row.amount, false)} ({row.pct}%)
                  </span>
                </div>
                <svg viewBox="0 0 100 6" preserveAspectRatio="none" className="w-full h-2 rounded-full overflow-hidden">
                  <rect x="0" y="0" width="100" height="6" fill="#E3DFD3" />
                  <rect x="0" y="0" width={row.pct} height="6" rx="3" fill={row.color} />
                </svg>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Report Cards */}
      <div className="md:hidden flex flex-col gap-gutter-sm">
        {reportRows.map((rep) => (
          <div
            key={rep.name}
            className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-title text-title-sm text-light-on-surface">{rep.name}</p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant">{rep.period}</p>
              </div>
              <span className="font-label text-label-sm text-light-on-surface-variant">{rep.format}</span>
            </div>
            <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">{rep.metric}</p>
            <button
              type="button"
              onClick={rep.onDownload}
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary hover:bg-light-primary-tint"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export CSV
            </button>
          </div>
        ))}
      </div>

      <div className="hidden md:block overflow-x-auto rounded-lg border border-light-outline-variant">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Report</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Period</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Key Metric</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Format</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {reportRows.map((rep) => (
              <tr key={rep.name} className="hover:bg-light-surface">
                <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface whitespace-nowrap">
                  {rep.name}
                </td>
                <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                  {rep.period}
                </td>
                <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {rep.metric}
                </td>
                <td className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                  {rep.format}
                </td>
                <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={rep.onDownload}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary hover:bg-light-primary-tint"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Export CSV
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                            NOTIFICATIONS MODULE                            */
/* -------------------------------------------------------------------------- */

interface NotificationsModuleProps {
  notifications: NotificationItem[];
  onBack: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate: (module: ModuleId) => void;
}

export function NotificationsModule({
  notifications,
  onBack,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
}: NotificationsModuleProps) {
  const [onlyUnread, setOnlyUnread] = useState(false);
  const filtered = onlyUnread ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Notifications</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Real-time operational alerts across all hotel departments
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-primary-tint whitespace-nowrap"
          >
            <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Mark All Read
          </button>
          <button
            type="button"
            onClick={onBack}
            className="px-3 py-1.5 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
          >
            Back to Overview
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setOnlyUnread(false)}
          className={`px-3 py-1 rounded-sm border font-label text-label-sm ${
            !onlyUnread
              ? 'border-light-primary bg-light-primary-tint text-light-primary-container'
              : 'border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setOnlyUnread(true)}
          className={`px-3 py-1 rounded-sm border font-label text-label-sm ${
            onlyUnread
              ? 'border-light-primary bg-light-primary-tint text-light-primary-container'
              : 'border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          Unread ({notifications.filter((n) => !n.read).length})
        </button>
      </div>

      {/* Mobile Notification Cards */}
      <div className="md:hidden flex flex-col gap-gutter-sm">
        {filtered.length === 0 ? (
          <div className="rounded-lg border border-light-outline-variant px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
            You are all caught up.
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className={`rounded-lg border border-light-outline-variant p-gutter-md flex flex-col gap-2 ${
                n.read ? 'bg-light-surface-container-lowest' : 'bg-light-primary-tint/35'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-on-surface">{n.moduleLabel}</span>
                <StatusBadge label={n.severity} />
              </div>
              <p className="font-body text-body-md text-light-on-surface">{n.message}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">{n.time}</span>
                <div className="inline-flex items-center gap-3">
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(n.id)}
                      className="min-h-[36px] font-label text-label-sm text-light-primary hover:underline"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onMarkRead(n.id);
                      onNavigate(n.targetModule);
                    }}
                    className="min-h-[36px] inline-flex items-center gap-0.5 px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface"
                  >
                    Open
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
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
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Time</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Module</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Message</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Severity</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                  You are all caught up.
                </td>
              </tr>
            ) : (
              filtered.map((n) => (
                <tr key={n.id} className={n.read ? 'bg-light-surface-container-lowest' : 'bg-light-primary-tint/35'}>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                    {n.time}
                  </td>
                  <td className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface whitespace-nowrap">
                    {n.moduleLabel}
                  </td>
                  <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface">{n.message}</td>
                  <td className="px-gutter-md py-3 whitespace-nowrap">
                    <StatusBadge label={n.severity} />
                  </td>
                  <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => onMarkRead(n.id)}
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          Mark read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onMarkRead(n.id);
                          onNavigate(n.targetModule);
                        }}
                        className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low"
                      >
                        Open
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               SETTINGS MODULE                              */
/* -------------------------------------------------------------------------- */

interface SettingsModuleProps {
  settings: PropertySettings;
  onBack: () => void;
  onSave: (patch: Partial<PropertySettings>) => void;
  onResetDemo: () => void;
}

export function SettingsModule({ settings, onBack, onSave, onResetDemo }: SettingsModuleProps) {
  const [form, setForm] = useState<PropertySettings>(settings);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setForm(settings);
    setConfirmReset(false);
  }, [settings]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-lg animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">System Settings</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Hotel info, tax rules, OTP provider, payment gateway &amp; operational defaults
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
        >
          Back to Overview
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">Property Name</span>
          <input
            value={form.propertyName}
            onChange={(e) => setForm({ ...form, propertyName: e.target.value })}
            className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">Contact Email</span>
          <input
            type="email"
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
          />
        </label>
        <label className="flex flex-col gap-1 md:col-span-2">
          <span className="font-label text-label-md">Address</span>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">City Occupancy Tax &amp; VAT (%)</span>
          <input
            type="number"
            min={0}
            max={35}
            step={0.5}
            value={form.taxRatePercent}
            onChange={(e) => setForm({ ...form, taxRatePercent: Number(e.target.value) || 0 })}
            className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md font-mono"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">OTP Provider</span>
          <select
            value={form.otpProvider}
            onChange={(e) => setForm({ ...form, otpProvider: e.target.value as PropertySettings['otpProvider'] })}
            className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
          >
            <option value="SMS & WhatsApp">SMS &amp; WhatsApp</option>
            <option value="SMS Only">SMS Only</option>
            <option value="WhatsApp Only">WhatsApp Only</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">Payment Gateway</span>
          <select
            value={form.paymentGateway}
            onChange={(e) => setForm({ ...form, paymentGateway: e.target.value as PropertySettings['paymentGateway'] })}
            className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
          >
            <option value="Stripe Connect">Stripe Connect</option>
            <option value="Adyen Hospitality">Adyen Hospitality</option>
          </select>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-label text-label-md">Check-In Time</span>
            <input
              type="time"
              value={form.checkInTime}
              onChange={(e) => setForm({ ...form, checkInTime: e.target.value })}
              className="w-full min-w-0 min-h-[44px] rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md font-mono"
            />
          </label>
          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-label text-label-md">Check-Out Time</span>
            <input
              type="time"
              value={form.checkOutTime}
              onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })}
              className="w-full min-w-0 min-h-[44px] rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md font-mono"
            />
          </label>
        </div>

        <label className="md:col-span-2 flex items-center gap-2.5 pt-1 cursor-pointer">
          <input
            type="checkbox"
            checked={form.requireOtpForPublic}
            onChange={(e) => setForm({ ...form, requireOtpForPublic: e.target.checked })}
            className="w-4 h-4 accent-light-primary"
          />
          <span className="font-body text-body-md text-light-on-surface">
            Require OTP verification for bookings submitted through the Public Site
          </span>
        </label>
        <label className="md:col-span-2 flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={form.autoAssignHousekeepingOnCheckout}
            onChange={(e) => setForm({ ...form, autoAssignHousekeepingOnCheckout: e.target.checked })}
            className="w-4 h-4 accent-light-primary"
          />
          <span className="font-body text-body-md text-light-on-surface">
            Automatically queue a checkout deep clean task when a guest checks out
          </span>
        </label>

        <div className="md:col-span-2 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
          <div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant hover:text-light-error hover:border-light-error/40"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Sample Data
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-body text-body-sm text-light-error">Restore initial records?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetDemo();
                    setConfirmReset(false);
                  }}
                  className="min-h-[36px] px-2.5 py-1 rounded-sm bg-light-error text-light-on-error font-label text-label-sm"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[36px] px-2.5 py-1 rounded-sm border border-light-outline-variant font-label text-label-sm"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
          >
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                AUDIT MODULE                                */
/* -------------------------------------------------------------------------- */

interface AuditModuleProps {
  logs: AuditLogEntry[];
  onBack: () => void;
}

export function AuditModule({ logs, onBack }: AuditModuleProps) {
  const [query, setQuery] = useState('');
  const [modFilter, setModFilter] = useState('All');

  const modules = useMemo(() => ['All', ...Array.from(new Set(logs.map((l) => l.module)))], [logs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((l) => {
      if (modFilter !== 'All' && l.module !== modFilter) return false;
      if (!q) return true;
      return (
        l.action.toLowerCase().includes(q) ||
        l.record.toLowerCase().includes(q) ||
        l.user.toLowerCase().includes(q) ||
        l.module.toLowerCase().includes(q)
      );
    });
  }, [logs, modFilter, query]);

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Audit Logs</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Immutable log of user actions, record changes &amp; timestamps
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
        >
          Back to Overview
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <select
          aria-label="Filter logs by module"
          value={modFilter}
          onChange={(e) => setModFilter(e.target.value)}
          className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-1.5 text-body-sm"
        >
          {modules.map((m) => (
            <option key={m} value={m}>
              {m === 'All' ? 'All Modules' : m}
            </option>
          ))}
        </select>
        <div className="relative flex items-center w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-2.5 text-light-on-surface-variant" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search action or record..."
            aria-label="Search audit logs"
            className="w-full rounded-sm border border-light-outline-variant bg-light-surface pl-8 pr-3 py-1.5 text-body-sm"
          />
        </div>
      </div>

      {/* Mobile Audit Cards */}
      <div className="md:hidden flex flex-col gap-gutter-sm">
        {filtered.map((log) => (
          <div
            key={log.id}
            className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">{log.module}</span>
              <span className="font-mono text-mono-sm text-light-primary">{log.record}</span>
            </div>
            <p className="font-body text-body-md text-light-on-surface">{log.action}</p>
            <div className="flex items-center justify-between gap-2 text-body-sm text-light-on-surface-variant">
              <span>{log.user}</span>
              <span className="font-mono text-mono-sm">{log.timestamp}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block overflow-x-auto rounded-lg border border-light-outline-variant">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Timestamp</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">User</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Module</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Action</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Record</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filtered.map((log) => (
              <tr key={log.id} className="hover:bg-light-surface">
                <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                  {log.timestamp}
                </td>
                <td className="px-gutter-md py-3 font-body text-body-md whitespace-nowrap">{log.user}</td>
                <td className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                  {log.module}
                </td>
                <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface">{log.action}</td>
                <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-primary whitespace-nowrap">
                  {log.record}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
