import { useMemo, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, CreditCard, Plus, X } from 'lucide-react';
import type {
  HousekeepingTask,
  HousekeepingTaskStatus,
  InventoryItem,
  Invoice,
  InvoiceStatus,
  PriorityLevel,
  Room,
  RoomCategory,
  StaffDutyStatus,
  StaffMember,
} from '../../types/erp';
import { formatCurrency } from '../../utils/format';
import { StatusBadge } from '../StatusBadge';

/* -------------------------------------------------------------------------- */
/*                             HOUSEKEEPING MODULE                            */
/* -------------------------------------------------------------------------- */

interface HousekeepingModuleProps {
  tasks: HousekeepingTask[];
  rooms: Room[];
  attendants: string[];
  onBack: () => void;
  onCreate: (input: {
    roomNumber: string;
    roomCategory: RoomCategory;
    assignee: string;
    task: string;
    priority: PriorityLevel;
  }) => void;
  onUpdate: (id: string, patch: { status?: HousekeepingTaskStatus; assignee?: string }) => void;
}

export function HousekeepingModule({
  tasks,
  rooms,
  attendants,
  onBack,
  onCreate,
  onUpdate,
}: HousekeepingModuleProps) {
  const [showNew, setShowNew] = useState(false);
  const [roomNumber, setRoomNumber] = useState(rooms[0]?.number ?? '305');
  const [assignee, setAssignee] = useState(attendants[0] ?? 'R. Patel');
  const [task, setTask] = useState('Checkout Deep Clean');
  const [priority, setPriority] = useState<PriorityLevel>('Normal');

  const counts = useMemo(
    () => ({
      pending: tasks.filter((t) => t.status === 'Pending').length,
      progress: tasks.filter((t) => t.status === 'In Progress').length,
      inspection: tasks.filter((t) => t.status === 'Inspection Required').length,
      approved: tasks.filter((t) => t.status === 'Approved').length,
    }),
    [tasks],
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const rm = rooms.find((r) => r.number === roomNumber);
    onCreate({
      roomNumber,
      roomCategory: rm?.category ?? 'Deluxe King',
      assignee,
      task,
      priority,
    });
    setShowNew(false);
  };

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Housekeeping</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Room cleaning queue, staff assignment &amp; inspection sign-off
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Assign Task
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

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
        {[
          { label: 'Pending', value: counts.pending, cls: 'text-light-on-surface' },
          { label: 'In Progress', value: counts.progress, cls: 'text-light-info' },
          { label: 'Inspection Req.', value: counts.inspection, cls: 'text-light-warning' },
          { label: 'Approved', value: counts.approved, cls: 'text-light-success' },
        ].map((c) => (
          <div key={c.label} className="rounded-lg border border-light-outline-variant bg-light-surface p-3">
            <p className={`font-label text-label-sm ${c.cls}`}>{c.label}</p>
            <p className="font-title text-title-lg text-light-on-surface tabular-nums">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Mobile Housekeeping Cards */}
      <div className="md:hidden flex flex-col gap-gutter-sm">
        {tasks.map((t) => (
          <div
            key={t.id}
            className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-mono-md text-light-primary">
                Rm {t.roomNumber} · {t.roomCategory}
              </span>
              <div className="flex items-center gap-1.5">
                <StatusBadge label={t.priority} />
                <StatusBadge label={t.status} />
              </div>
            </div>
            <p className="font-body text-body-md text-light-on-surface">{t.task}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
              <select
                aria-label={`Assign attendant for room ${t.roomNumber}`}
                value={t.assignee}
                onChange={(e) => onUpdate(t.id, { assignee: e.target.value })}
                className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1.5 text-body-sm"
              >
                {attendants.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              {t.status === 'Pending' && (
                <button
                  type="button"
                  onClick={() => onUpdate(t.id, { status: 'In Progress' })}
                  className="min-h-[36px] px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary"
                >
                  Start
                </button>
              )}
              {t.status === 'In Progress' && (
                <button
                  type="button"
                  onClick={() => onUpdate(t.id, { status: 'Inspection Required' })}
                  className="min-h-[36px] px-2.5 py-1 rounded-sm bg-light-warning-container text-light-on-warning-container font-label text-label-sm"
                >
                  Mark Cleaned
                </button>
              )}
              {t.status === 'Inspection Required' && (
                <button
                  type="button"
                  onClick={() => onUpdate(t.id, { status: 'Approved' })}
                  className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-light-success-container text-light-on-success-container font-label text-label-sm"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Approve Room
                </button>
              )}
              {t.status === 'Approved' && (
                <span className="font-body text-body-sm text-light-outline">Signed Off</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block overflow-x-auto rounded-lg border border-light-outline-variant">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Room</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Assignee</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Task</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Priority</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {tasks.map((t) => (
              <tr key={t.id} className="hover:bg-light-surface">
                <td className="px-gutter-md py-3 whitespace-nowrap">
                  <p className="font-mono text-mono-md text-light-primary">{t.roomNumber}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{t.roomCategory}</p>
                </td>
                <td className="px-gutter-md py-3 whitespace-nowrap">
                  <select
                    aria-label={`Assign attendant for room ${t.roomNumber}`}
                    value={t.assignee}
                    onChange={(e) => onUpdate(t.id, { assignee: e.target.value })}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-2 py-1 text-body-sm"
                  >
                    {attendants.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-gutter-md py-3 font-body text-body-md">{t.task}</td>
                <td className="px-gutter-md py-3 whitespace-nowrap">
                  <StatusBadge label={t.priority} />
                </td>
                <td className="px-gutter-md py-3 whitespace-nowrap">
                  <StatusBadge label={t.status} />
                </td>
                <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                  {t.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => onUpdate(t.id, { status: 'In Progress' })}
                      className="px-2.5 py-1 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-primary-tint"
                    >
                      Start
                    </button>
                  )}
                  {t.status === 'In Progress' && (
                    <button
                      type="button"
                      onClick={() => onUpdate(t.id, { status: 'Inspection Required' })}
                      className="px-2.5 py-1 rounded-sm bg-light-warning-container text-light-on-warning-container font-label text-label-sm hover:opacity-90"
                    >
                      Mark Cleaned
                    </button>
                  )}
                  {t.status === 'Inspection Required' && (
                    <button
                      type="button"
                      onClick={() => onUpdate(t.id, { status: 'Approved' })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-light-success-container text-light-on-success-container font-label text-label-sm hover:opacity-90"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Approve Room
                    </button>
                  )}
                  {t.status === 'Approved' && (
                    <span className="font-body text-body-sm text-light-outline">Signed Off</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showNew && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowNew(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-surface-dim/80 p-3 sm:p-gutter-md overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl animate-surface-in my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-gutter-md">
              <h3 className="font-headline text-headline-sm">Assign Housekeeping Task</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowNew(false)}
                className="w-10 h-10 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-sm hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Room</span>
                <select
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.number}>
                      Room {r.number} · {r.category}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Attendant</span>
                <select
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                >
                  {attendants.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-md">Task Description</span>
                <input
                  required
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Priority</span>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </label>
              <div className="sm:col-span-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-gutter-sm pt-2">
                <button
                  type="button"
                  onClick={() => setShowNew(false)}
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-sm border border-light-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Assign
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               BILLING MODULE                               */
/* -------------------------------------------------------------------------- */

interface BillingModuleProps {
  invoices: Invoice[];
  onBack: () => void;
  onSelectInvoice: (id: string) => void;
  onRecordPayment: (id: string) => void;
}

export function BillingModule({ invoices, onBack, onSelectInvoice, onRecordPayment }: BillingModuleProps) {
  const [filter, setFilter] = useState<'All' | InvoiceStatus>('All');

  const totals = useMemo(() => {
    const collected = invoices.reduce((s, i) => s + i.paidAmount, 0);
    const pending = invoices.reduce((s, i) => s + Math.max(0, i.amount - i.paidAmount), 0);
    const tax = invoices.reduce((s, i) => s + i.tax, 0);
    return { collected, pending, tax };
  }, [invoices]);

  const filtered = invoices.filter((i) => filter === 'All' || i.status === filter);

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Billing &amp; Payments</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Guest invoices, online payments, taxes &amp; reconciliation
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        <div className="rounded-lg border border-light-outline-variant bg-light-secondary-container p-3.5">
          <p className="font-label text-label-sm text-light-on-secondary-container">Collected (Active Folios)</p>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
            {formatCurrency(totals.collected)}
          </p>
        </div>
        <div className="rounded-lg border border-light-outline-variant bg-light-gold-container p-3.5">
          <p className="font-label text-label-sm text-light-on-gold-container">Outstanding Balance</p>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
            {formatCurrency(totals.pending)}
          </p>
        </div>
        <div className="rounded-lg border border-light-outline-variant bg-light-surface p-3.5">
          <p className="font-label text-label-sm text-light-on-surface-variant">Estimated Tax &amp; VAT (12%)</p>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
            {formatCurrency(totals.tax)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {(['All', 'Paid', 'Partial', 'Pending'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`min-h-[36px] sm:min-h-0 px-3 py-1 rounded-sm border font-label text-label-sm whitespace-nowrap ${
              filter === st
                ? 'border-light-primary bg-light-primary-tint text-light-primary-container'
                : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Mobile Billing Cards */}
      <div className="md:hidden flex flex-col gap-gutter-sm">
        {filtered.map((inv) => (
          <div
            key={inv.id}
            onClick={() => onSelectInvoice(inv.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectInvoice(inv.id);
              }
            }}
            className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-mono-md text-light-primary">{inv.invoiceCode}</span>
              <StatusBadge label={inv.status} />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <p className="font-title text-title-sm text-light-on-surface truncate">
                  {inv.guestName} · Rm {inv.roomNumber}
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant">{inv.bookingRef}</p>
              </div>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                {formatCurrency(inv.amount)}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant" onClick={(e) => e.stopPropagation()}>
              {inv.status === 'Partial' ? (
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  Due {formatCurrency(inv.amount - inv.paidAmount)}
                </span>
              ) : (
                <span className="font-body text-body-sm text-light-outline">{inv.method ?? 'Settled'}</span>
              )}
              {inv.status !== 'Paid' && inv.status !== 'Refunded' && (
                <button
                  type="button"
                  onClick={() => onRecordPayment(inv.id)}
                  className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm"
                >
                  <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                  Record Payment
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block overflow-x-auto rounded-lg border border-light-outline-variant">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Invoice</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Booking</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Guest</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">Amount</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filtered.map((inv) => (
              <tr
                key={inv.id}
                onClick={() => onSelectInvoice(inv.id)}
                className="hover:bg-light-surface cursor-pointer transition-colors"
              >
                <td className="px-gutter-md py-3 font-mono text-mono-md text-light-primary whitespace-nowrap">
                  {inv.invoiceCode}
                </td>
                <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                  {inv.bookingRef}
                </td>
                <td className="px-gutter-md py-3 font-body text-body-md whitespace-nowrap">
                  {inv.guestName} · Rm {inv.roomNumber}
                </td>
                <td className="px-gutter-md py-3 whitespace-nowrap">
                  <StatusBadge label={inv.status} />
                </td>
                <td className="px-gutter-md py-3 text-right font-mono text-mono-md tabular-nums whitespace-nowrap">
                  {formatCurrency(inv.amount)}
                  {inv.status === 'Partial' && (
                    <span className="block font-body text-body-sm text-light-on-surface-variant">
                      Due {formatCurrency(inv.amount - inv.paidAmount)}
                    </span>
                  )}
                </td>
                <td className="px-gutter-md py-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                  {inv.status !== 'Paid' && inv.status !== 'Refunded' ? (
                    <button
                      type="button"
                      onClick={() => onRecordPayment(inv.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                    >
                      <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                      Record Payment
                    </button>
                  ) : (
                    <span className="font-body text-body-sm text-light-outline">{inv.method ?? 'Settled'}</span>
                  )}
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
/*                                STAFF MODULE                                */
/* -------------------------------------------------------------------------- */

interface StaffModuleProps {
  staff: StaffMember[];
  onBack: () => void;
  onAdd: (input: Omit<StaffMember, 'id' | 'propertyId' | 'empCode' | 'status'>) => void;
  onUpdateStatus: (id: string, status: StaffDutyStatus) => void;
}

const DEPARTMENTS: ('All' | StaffMember['department'])[] = [
  'All',
  'Administration',
  'Front Desk',
  'Housekeeping',
  'F&B',
  'Transportation',
  'Maintenance',
];

export function StaffModule({ staff, onBack, onAdd, onUpdateStatus }: StaffModuleProps) {
  const [dept, setDept] = useState<'All' | StaffMember['department']>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [department, setDepartment] = useState<StaffMember['department']>('Front Desk');
  const [role, setRole] = useState('');
  const [shift, setShift] = useState('08:00 AM – 04:30 PM');
  const [phone, setPhone] = useState('');

  const filtered = staff.filter((s) => dept === 'All' || s.department === dept);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) return;
    onAdd({ name: name.trim(), department, role: role.trim(), shift, phone: phone.trim() || '+1 831-555-0190' });
    setName('');
    setRole('');
    setPhone('');
    setShowAdd(false);
  };

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Staff Management</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Departments, roles, permissions &amp; attendance
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Staff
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

      <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
        {DEPARTMENTS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDept(d)}
            className={`min-h-[36px] sm:min-h-0 px-3 py-1 rounded-sm border font-label text-label-sm whitespace-nowrap shrink-0 ${
              dept === d
                ? 'border-light-primary bg-light-primary-tint text-light-primary-container'
                : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      {/* Mobile Staff Cards */}
      <div className="md:hidden flex flex-col gap-gutter-sm">
        {filtered.map((s) => (
          <div
            key={s.id}
            className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-title text-title-sm text-light-on-surface truncate">{s.name}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {s.department} · {s.role}
                </p>
              </div>
              <span className="font-mono text-mono-sm text-light-primary shrink-0">{s.empCode}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">{s.shift}</span>
              <select
                aria-label={`Duty status for ${s.name}`}
                value={s.status}
                onChange={(e) => onUpdateStatus(s.id, e.target.value as StaffDutyStatus)}
                className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-body-sm"
              >
                <option value="On Duty">On Duty</option>
                <option value="Break">Break</option>
                <option value="Off Duty">Off Duty</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block overflow-x-auto rounded-lg border border-light-outline-variant">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">ID</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Name</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Department</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Role / Shift</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-light-surface">
                <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-primary whitespace-nowrap">
                  {s.empCode}
                </td>
                <td className="px-gutter-md py-3 font-body text-body-md whitespace-nowrap">{s.name}</td>
                <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                  {s.department}
                </td>
                <td className="px-gutter-md py-3 whitespace-nowrap">
                  <p className="font-body text-body-md text-light-on-surface">{s.role}</p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant">{s.shift}</p>
                </td>
                <td className="px-gutter-md py-3 whitespace-nowrap">
                  <select
                    aria-label={`Duty status for ${s.name}`}
                    value={s.status}
                    onChange={(e) => onUpdateStatus(s.id, e.target.value as StaffDutyStatus)}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-2.5 py-1 text-body-sm"
                  >
                    <option value="On Duty">On Duty</option>
                    <option value="Break">Break</option>
                    <option value="Off Duty">Off Duty</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAdd(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-surface-dim/80 p-3 sm:p-gutter-md overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl animate-surface-in my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-gutter-md">
              <h3 className="font-headline text-headline-sm">Add Staff Member</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowAdd(false)}
                className="w-10 h-10 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-sm hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Name</span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Department</span>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as StaffMember['department'])}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                >
                  {DEPARTMENTS.filter((d) => d !== 'All').map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Role</span>
                <input
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Shift</span>
                <input
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-md">Phone</span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 831-555-0190"
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <div className="sm:col-span-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-gutter-sm pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-sm border border-light-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              INVENTORY MODULE                              */
/* -------------------------------------------------------------------------- */

interface InventoryModuleProps {
  items: InventoryItem[];
  onBack: () => void;
  onAdjust: (id: string, delta: number, isRestock?: boolean) => void;
  onAdd: (input: Omit<InventoryItem, 'id' | 'propertyId'>) => void;
}

export function InventoryModule({ items, onBack, onAdjust, onAdd }: InventoryModuleProps) {
  const [cat, setCat] = useState<'All' | InventoryItem['category']>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<InventoryItem['category']>('Housekeeping');
  const [quantity, setQuantity] = useState('50');
  const [unit, setUnit] = useState('units');
  const [reorderLevel, setReorderLevel] = useState('20');
  const [supplier, setSupplier] = useState('');

  const lowStockCount = items.filter((i) => i.quantity <= i.reorderLevel).length;
  const filtered = items.filter((i) => cat === 'All' || i.category === cat);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !name.trim()) return;
    onAdd({
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      category,
      quantity: Math.max(0, Number(quantity) || 0),
      unit: unit.trim() || 'units',
      reorderLevel: Math.max(1, Number(reorderLevel) || 10),
      supplier: supplier.trim() || 'Preferred Vendor',
    });
    setSku('');
    setName('');
    setShowAdd(false);
  };

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Inventory Management</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Stock levels, low-stock alerts &amp; supplier purchase orders
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add SKU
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

      {lowStockCount > 0 && (
        <div className="rounded-lg border border-light-warning/30 bg-light-warning-container px-gutter-md py-3 flex items-center gap-2.5 text-light-on-warning-container">
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <p className="font-body text-body-md">
            <strong>{lowStockCount}</strong> item{lowStockCount > 1 ? 's are' : ' is'} at or below reorder threshold.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {(['All', 'Housekeeping', 'F&B', 'Amenities', 'Engineering'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`min-h-[36px] sm:min-h-0 px-3 py-1 rounded-sm border font-label text-label-sm whitespace-nowrap ${
              cat === c
                ? 'border-light-primary bg-light-primary-tint text-light-primary-container'
                : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Mobile Inventory Cards */}
      <div className="md:hidden flex flex-col gap-gutter-sm">
        {filtered.map((item) => {
          const isLow = item.quantity <= item.reorderLevel;
          const status = item.quantity === 0 ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock';
          return (
            <div
              key={item.id}
              className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-mono-sm text-light-primary">{item.sku}</p>
                  <p className="font-title text-title-sm text-light-on-surface">{item.name}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {item.category} · {item.supplier}
                  </p>
                </div>
                <StatusBadge label={status} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Decrease ${item.name}`}
                    onClick={() => onAdjust(item.id, -1)}
                    className="w-9 h-9 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md"
                  >
                    -
                  </button>
                  <span className="font-mono text-mono-md tabular-nums min-w-[78px] text-center">
                    {item.quantity} {item.unit}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase ${item.name}`}
                    onClick={() => onAdjust(item.id, 1)}
                    className="w-9 h-9 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onAdjust(item.id, item.reorderLevel * 2, true)}
                  className="min-h-[36px] px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary"
                >
                  Restock +{item.reorderLevel * 2}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hidden md:block overflow-x-auto rounded-lg border border-light-outline-variant">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">SKU</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Item</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Category</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Available</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filtered.map((item) => {
              const isLow = item.quantity <= item.reorderLevel;
              const status = item.quantity === 0 ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock';
              return (
                <tr key={item.id} className="hover:bg-light-surface">
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-primary whitespace-nowrap">
                    {item.sku}
                  </td>
                  <td className="px-gutter-md py-3">
                    <p className="font-body text-body-md text-light-on-surface">{item.name}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">Supplier: {item.supplier}</p>
                  </td>
                  <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                    {item.category}
                  </td>
                  <td className="px-gutter-md py-3 whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name}`}
                        onClick={() => onAdjust(item.id, -1)}
                        className="w-6 h-6 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm"
                      >
                        -
                      </button>
                      <span className="font-mono text-mono-md tabular-nums min-w-[78px] text-center">
                        {item.quantity} {item.unit}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name}`}
                        onClick={() => onAdjust(item.id, 1)}
                        className="w-6 h-6 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="px-gutter-md py-3 whitespace-nowrap">
                    <StatusBadge label={status} />
                  </td>
                  <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onAdjust(item.id, item.reorderLevel * 2, true)}
                      className="px-2.5 py-1 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-primary-tint"
                    >
                      Restock +{item.reorderLevel * 2}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showAdd && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAdd(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-surface-dim/80 p-3 sm:p-gutter-md overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl animate-surface-in my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-gutter-md">
              <h3 className="font-headline text-headline-sm">Add Inventory SKU</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowAdd(false)}
                className="w-10 h-10 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-sm hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">SKU Code</span>
                <input
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SKU-LIN-22"
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md font-mono"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as InventoryItem['category'])}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                >
                  <option value="Housekeeping">Housekeeping</option>
                  <option value="F&B">F&amp;B</option>
                  <option value="Amenities">Amenities</option>
                  <option value="Engineering">Engineering</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-md">Item Name</span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Initial Quantity</span>
                <input
                  type="number"
                  min={0}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Unit</span>
                <input
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Reorder Threshold</span>
                <input
                  type="number"
                  min={1}
                  value={reorderLevel}
                  onChange={(e) => setReorderLevel(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Supplier</span>
                <input
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <div className="sm:col-span-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-gutter-sm pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-sm border border-light-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Add SKU
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
