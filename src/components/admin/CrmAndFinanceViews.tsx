import React, { useMemo, useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { Customer, ExpenseRecord, PaymentRecord } from '../../types/hotel';

export const CustomersView: React.FC = () => {
  const { customers, addCustomer, updateCustomer } = useHotel();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [tier, setTier] = useState<Customer['tier']>('Standard');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q)
    );
  }, [customers, search]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setPhone('');
    setEmail('');
    setTier('Standard');
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email);
    setTier(c.tier);
    setNotes(c.notes);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      updateCustomer(editing.id, { name, phone, email, tier, notes });
    } else {
      addCustomer({
        name,
        phone,
        email,
        tier,
        totalStays: 0,
        lifetimeSpend: 0,
        lastVisit: '2026-12-16',
        notes,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg">Customers / CRM</h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Guest profiles, stay history, tier preferences, and lifetime spend.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter guests..."
            className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-sm bg-light-surface dark:bg-dark-surface-container-low"
          />
          <button
            type="button"
            onClick={openAdd}
            className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md">add</span>
            <span>Add Guest</span>
          </button>
        </div>
      </div>

      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Guest
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Tier
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                Stays
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                Lifetime Spend
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Preferences &amp; Notes
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filtered.map((c) => (
              <tr key={c.id}>
                <td className="px-gutter-md py-gutter-sm">
                  <p className="font-label text-label-md">{c.name}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {c.phone} · {c.email}
                  </p>
                </td>
                <td className="px-gutter-md py-gutter-sm">
                  <span
                    className={`inline-flex px-gutter-sm py-0.5 rounded font-label text-label-sm ${
                      c.tier === 'VIP'
                        ? 'bg-accent-container text-on-accent-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {c.tier}
                  </span>
                </td>
                <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums">
                  {c.totalStays}
                </td>
                <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums">
                  ${c.lifetimeSpend.toLocaleString()}
                </td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant max-w-xs truncate">
                  {c.notes}
                </td>
                <td className="px-gutter-md py-gutter-sm text-right font-label text-label-md">
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="text-light-primary dark:text-dark-primary hover:underline"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-lg flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-headline text-headline-md">
              {editing ? `Edit ${editing.name}` : 'Add Guest Profile'}
            </h2>
            <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone"
                className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              />
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as Customer['tier'])}
                className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              >
                <option value="Standard">Standard</option>
                <option value="Returning">Returning</option>
                <option value="VIP">VIP</option>
              </select>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferences & VIP notes..."
                className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              />
              <div className="flex justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const PaymentsView: React.FC = () => {
  const { payments, addPayment } = useHotel();
  const [modalOpen, setModalOpen] = useState(false);
  const [refId, setRefId] = useState('BK-2048');
  const [guestName, setGuestName] = useState('');
  const [category, setCategory] = useState<PaymentRecord['category']>('Room Booking');
  const [method, setMethod] = useState<PaymentRecord['method']>('Card');
  const [amount, setAmount] = useState('150.00');

  const totalCollected = payments
    .filter((p) => p.status === 'Completed')
    .reduce((s, p) => s + p.amount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!guestName.trim() || isNaN(amt) || amt <= 0) return;
    addPayment({
      referenceId: refId.trim(),
      guestName: guestName.trim(),
      category,
      method,
      amount: amt,
      status: 'Completed',
    });
    setModalOpen(false);
    setGuestName('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg">Payments Ledger</h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Recent settled transactions: <span className="font-mono tabular-nums font-bold">${totalCollected.toFixed(2)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-1 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md">add</span>
          <span>Record Payment</span>
        </button>
      </div>

      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Payment ID
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Reference
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Guest
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Category &amp; Method
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Time
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                Amount
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums">
                  {p.id}
                </td>
                <td className="px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums">
                  {p.referenceId}
                </td>
                <td className="px-gutter-md py-gutter-sm font-label text-label-md">{p.guestName}</td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                  {p.category} · {p.method}
                </td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                  {p.timestamp}
                </td>
                <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-md text-success tabular-nums">
                  +${p.amount.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-lg flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-headline text-headline-md">Log Payment</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <input
                type="text"
                required
                value={refId}
                onChange={(e) => setRefId(e.target.value)}
                placeholder="Reference ID (e.g. BK-2048)"
                className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              />
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Guest Name"
                className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              />
              <div className="grid grid-cols-2 gap-gutter-sm">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PaymentRecord['category'])}
                  className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                >
                  <option value="Room Booking">Room Booking</option>
                  <option value="Deposit">Deposit</option>
                  <option value="Food & Beverage">Food &amp; Beverage</option>
                  <option value="Vehicle Rental">Vehicle Rental</option>
                </select>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as PaymentRecord['method'])}
                  className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                >
                  <option value="Card">Card</option>
                  <option value="Cash">Cash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Room Folio">Room Folio</option>
                </select>
              </div>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount ($)"
                className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
              />
              <div className="flex justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Post Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const ExpensesView: React.FC = () => {
  const { expenses, addExpense } = useHotel();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseRecord['category']>('Kitchen & F&B');
  const [vendor, setVendor] = useState('');
  const [amount, setAmount] = useState('');

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!title.trim() || isNaN(amt) || amt <= 0) return;
    addExpense({
      title: title.trim(),
      category,
      vendor: vendor.trim() || 'Direct Vendor',
      amount: amt,
      date: '2026-12-16',
      status: 'Paid',
    });
    setTitle('');
    setVendor('');
    setAmount('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg">Operating Expenses</h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Monthly operational outlays totaling{' '}
          <span className="font-mono font-bold tabular-nums">${total.toFixed(2)}</span>.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 sm:grid-cols-5 gap-gutter-md items-end"
      >
        <div className="sm:col-span-2">
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Expense Description
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Organic Coffee Bean Delivery"
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseRecord['category'])}
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
          >
            <option value="Kitchen & F&B">Kitchen &amp; F&amp;B</option>
            <option value="Housekeeping">Housekeeping</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Fleet & Fuel">Fleet &amp; Fuel</option>
            <option value="Utilities">Utilities</option>
          </select>
        </div>
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Amount ($)
          </label>
          <input
            type="number"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="120.00"
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
          />
        </div>
        <button
          type="submit"
          className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md h-[38px]"
        >
          Log Expense
        </button>
      </form>

      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                ID
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Description
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Category
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Date
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                Amount
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {expenses.map((ex) => (
              <tr key={ex.id}>
                <td className="px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums">
                  {ex.id}
                </td>
                <td className="px-gutter-md py-gutter-sm">
                  <p className="font-label text-label-md">{ex.title}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {ex.vendor}
                  </p>
                </td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-sm">{ex.category}</td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-sm tabular-nums">
                  {ex.date}
                </td>
                <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-md text-error tabular-nums">
                  -${ex.amount.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const ReportsView: React.FC = () => {
  const { bookings, foodOrders, vehicleBookings, expenses, rooms, notify } = useHotel();

  const roomRev = bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((s, b) => s + b.totalAmount, 0);
  const fbRev = foodOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + o.totalAmount, 0);
  const fleetRev = vehicleBookings
    .filter((v) => v.status !== 'Cancelled')
    .reduce((s, v) => s + v.totalAmount, 0);
  const expTotal = expenses.reduce((s, e) => s + e.amount, 0);
  const gross = roomRev + fbRev + fleetRev;
  const net = gross - expTotal;

  const exportCsv = () => {
    const rows = [
      ['Booking ID', 'Guest', 'Room', 'Check-In', 'Check-Out', 'Status', 'Total', 'Paid'],
      ...bookings.map((b) => [
        b.id,
        b.guestName,
        b.roomLabel,
        b.checkIn,
        b.checkOut,
        b.status,
        b.totalAmount.toFixed(2),
        b.paidAmount.toFixed(2),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aurelia-bookings-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    notify('Exported bookings report CSV.');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg">Financial &amp; Occupancy Reports</h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Real-time departmental P&amp;L across accommodations, dining, and chauffeur fleet.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-1 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md">download</span>
          <span>Export Bookings CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-md">
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Active Bookings Revenue
          </span>
          <p className="font-headline text-headline-md tabular-nums mt-gutter-xs">
            ${roomRev.toLocaleString()}
          </p>
        </div>
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            F&amp;B + Fleet Revenue
          </span>
          <p className="font-headline text-headline-md tabular-nums mt-gutter-xs">
            ${(fbRev + fleetRev).toLocaleString()}
          </p>
        </div>
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-error">Logged Expenses</span>
          <p className="font-headline text-headline-md text-error tabular-nums mt-gutter-xs">
            -${expTotal.toLocaleString()}
          </p>
        </div>
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-success">Net Operating Surplus</span>
          <p className="font-headline text-headline-md text-success tabular-nums mt-gutter-xs">
            ${net.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-sm">Inventory Utilization by Room Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md">
          {(['Standard', 'Deluxe', 'Premium', 'Suite', 'Family Room'] as const).map((type) => {
            const list = rooms.filter((r) => !r.archived && r.type === type);
            const occ = list.filter((r) => r.status === 'Occupied' || r.status === 'Reserved').length;
            const pct = list.length ? Math.round((occ / list.length) * 100) : 0;
            return (
              <div
                key={type}
                className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant"
              >
                <p className="font-label text-label-md">{type}</p>
                <p className="font-mono text-headline-md tabular-nums mt-1">{pct}%</p>
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {occ} / {list.length} committed
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
