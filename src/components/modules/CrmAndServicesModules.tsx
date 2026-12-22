import { useMemo, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Car, Plus, Search, Utensils, X } from 'lucide-react';
import type {
  CarTransfer,
  FnbOrder,
  FnbOrderStatus,
  Guest,
  GuestTier,
  MenuItem,
  PriorityLevel,
  Room,
  RoomServiceRequest,
  RoomServiceStatus,
  TransferStatus,
} from '../../types/erp';
import { formatCurrency } from '../../utils/format';
import { StatusBadge } from '../StatusBadge';

/* -------------------------------------------------------------------------- */
/*                                 CRM MODULE                                 */
/* -------------------------------------------------------------------------- */

interface CrmModuleProps {
  guests: Guest[];
  onBack: () => void;
  onSelectGuest: (id: string) => void;
  onAddGuest: (input: { name: string; phone: string; email: string; tier: GuestTier; preferences: string }) => void;
}

export function CrmModule({ guests, onBack, onSelectGuest, onAddGuest }: CrmModuleProps) {
  const [tier, setTier] = useState<'All' | GuestTier>('All');
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [newTier, setNewTier] = useState<GuestTier>('Standard');
  const [prefs, setPrefs] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guests.filter((g) => {
      if (tier !== 'All' && g.tier !== tier) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.phone.toLowerCase().includes(q) ||
        g.email.toLowerCase().includes(q)
      );
    });
  }, [guests, query, tier]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onAddGuest({ name, phone, email, tier: newTier, preferences: prefs });
    setName('');
    setPhone('');
    setEmail('');
    setNewTier('Standard');
    setPrefs('');
    setShowAdd(false);
  };

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">CRM &amp; Customers</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Guest directory &amp; stay history
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Guest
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

      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-1.5">
          {(['All', 'VIP', 'Gold', 'Standard'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTier(t)}
              className={`min-h-[36px] sm:min-h-0 px-3 py-1 rounded-sm border font-label text-label-sm whitespace-nowrap ${
                tier === t
                  ? 'border-light-primary bg-light-primary-tint text-light-primary-container'
                  : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="relative flex items-center w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-2.5 text-light-on-surface-variant" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guest name or phone..."
            aria-label="Search guests"
            className="w-full rounded-sm border border-light-outline-variant bg-light-surface pl-8 pr-3 py-1.5 text-body-sm"
          />
        </div>
      </div>

      {/* Mobile Guest Cards */}
      <div className="md:hidden flex flex-col gap-gutter-sm">
        {filtered.map((g) => (
          <div
            key={g.id}
            onClick={() => onSelectGuest(g.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectGuest(g.id);
              }
            }}
            className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-title text-title-sm text-light-on-surface truncate">{g.name}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">{g.email}</p>
              </div>
              <StatusBadge label={g.tier} tone={g.tier === 'Standard' ? 'neutral' : 'gold'} />
            </div>
            <p className="font-mono text-mono-sm text-light-on-surface-variant">{g.phone}</p>
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {g.stays} stays · {formatCurrency(g.lifetimeSpend, false)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block overflow-x-auto rounded-lg border border-light-outline-variant">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Guest</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Phone</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">Stays</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">Spend</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Tier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filtered.map((g) => (
              <tr
                key={g.id}
                onClick={() => onSelectGuest(g.id)}
                className="hover:bg-light-surface cursor-pointer transition-colors"
              >
                <td className="px-gutter-md py-3 whitespace-nowrap">
                  <p className="font-body text-body-md text-light-on-surface">{g.name}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{g.email}</p>
                </td>
                <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                  {g.phone}
                </td>
                <td className="px-gutter-md py-3 text-right font-mono text-mono-md tabular-nums">{g.stays}</td>
                <td className="px-gutter-md py-3 text-right font-mono text-mono-md tabular-nums">
                  {formatCurrency(g.lifetimeSpend, false)}
                </td>
                <td className="px-gutter-md py-3 whitespace-nowrap">
                  <StatusBadge label={g.tier} tone={g.tier === 'Standard' ? 'neutral' : 'gold'} />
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
              <h3 className="font-headline text-headline-sm text-light-on-surface">Add Guest Profile</h3>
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
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-md">Full Name</span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Phone</span>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Loyalty Tier</span>
                <select
                  value={newTier}
                  onChange={(e) => setNewTier(e.target.value as GuestTier)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                >
                  <option value="Standard">Standard</option>
                  <option value="Gold">Gold</option>
                  <option value="VIP">VIP</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-md">Stay Preferences</span>
                <input
                  value={prefs}
                  onChange={(e) => setPrefs(e.target.value)}
                  placeholder="Pillow type, floor preference, dietary notes..."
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
                  Save Guest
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
/*                                 F&B MODULE                                 */
/* -------------------------------------------------------------------------- */

interface FnbModuleProps {
  orders: FnbOrder[];
  menu: MenuItem[];
  rooms: Room[];
  onBack: () => void;
  onCreateOrder: (roomNumber: string, guestName: string, items: { name: string; price: number; qty: number }[]) => void;
  onUpdateStatus: (id: string, status: FnbOrderStatus) => void;
  onToggleMenu: (id: string) => void;
}

const NEXT_FNB_STATUS: Partial<Record<FnbOrderStatus, FnbOrderStatus>> = {
  New: 'Preparing',
  Preparing: 'Ready',
  Ready: 'Delivered',
};

export function FnbModule({
  orders,
  menu,
  rooms,
  onBack,
  onCreateOrder,
  onUpdateStatus,
  onToggleMenu,
}: FnbModuleProps) {
  const [tab, setTab] = useState<'orders' | 'menu'>('orders');
  const [showNew, setShowNew] = useState(false);
  const occupiedRooms = rooms.filter((r) => r.status === 'Occupied' || r.status === 'Reserved');
  const [selectedRoom, setSelectedRoom] = useState(occupiedRooms[0]?.number ?? rooms[0]?.number ?? '402');
  const [cart, setCart] = useState<Record<string, number>>({});

  const cartItems = menu
    .filter((m) => (cart[m.id] ?? 0) > 0)
    .map((m) => ({ name: m.name, price: m.price, qty: cart[m.id] }));
  const cartTotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    const roomObj = rooms.find((r) => r.number === selectedRoom);
    onCreateOrder(selectedRoom, roomObj?.currentGuest ?? 'In-House Guest', cartItems);
    setCart({});
    setShowNew(false);
  };

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Food &amp; Beverage</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Restaurant menu, kitchen order queue &amp; delivery tracking
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="inline-flex rounded-sm border border-light-outline-variant bg-light-surface p-0.5">
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`px-3 py-1 rounded-sm font-label text-label-sm whitespace-nowrap ${
                tab === 'orders' ? 'bg-light-surface-container-lowest text-light-on-surface shadow-2xs' : 'text-light-on-surface-variant'
              }`}
            >
              Order Queue ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('menu')}
              className={`px-3 py-1 rounded-sm font-label text-label-sm whitespace-nowrap ${
                tab === 'menu' ? 'bg-light-surface-container-lowest text-light-on-surface shadow-2xs' : 'text-light-on-surface-variant'
              }`}
            >
              Menu Catalog
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            New Order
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

      {tab === 'orders' ? (
        <>
          <div className="md:hidden flex flex-col gap-gutter-sm">
            {orders.map((order) => {
              const next = NEXT_FNB_STATUS[order.status];
              return (
                <div
                  key={order.id}
                  className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-md text-light-primary">{order.orderCode}</span>
                    <StatusBadge label={order.status} />
                  </div>
                  <p className="font-body text-body-md text-light-on-surface">{order.itemsSummary}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Room {order.roomNumber} · {order.guestName} · {order.orderedAt}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      {formatCurrency(order.amount)}
                    </span>
                    {next ? (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(order.id, next)}
                        className="min-h-[36px] px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary"
                      >
                        Mark {next}
                      </button>
                    ) : (
                      <span className="font-body text-body-sm text-light-outline">Completed</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="hidden md:block overflow-x-auto rounded-lg border border-light-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Order</th>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Room</th>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Items</th>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
                  <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">Amount</th>
                  <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {orders.map((order) => {
                  const next = NEXT_FNB_STATUS[order.status];
                  return (
                    <tr key={order.id} className="hover:bg-light-surface">
                      <td className="px-gutter-md py-3 whitespace-nowrap">
                        <p className="font-mono text-mono-md text-light-primary">{order.orderCode}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">{order.orderedAt}</p>
                      </td>
                      <td className="px-gutter-md py-3 whitespace-nowrap">
                        <p className="font-mono text-mono-md">{order.roomNumber}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">{order.guestName}</p>
                      </td>
                      <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface">{order.itemsSummary}</td>
                      <td className="px-gutter-md py-3 whitespace-nowrap">
                        <StatusBadge label={order.status} />
                      </td>
                      <td className="px-gutter-md py-3 text-right font-mono text-mono-md tabular-nums whitespace-nowrap">
                        {formatCurrency(order.amount)}
                      </td>
                      <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                        {next ? (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(order.id, next)}
                            className="px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary hover:bg-light-primary-tint"
                          >
                            Mark {next}
                          </button>
                        ) : (
                          <span className="font-body text-body-sm text-light-outline">Completed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
          {menu.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-light-outline-variant bg-light-surface p-3.5"
            >
              <div>
                <p className="font-title text-title-sm text-light-on-surface">{item.name}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {item.category} · {item.prepMinutes} min ·{' '}
                  <span className="font-mono text-mono-sm text-light-on-surface">{formatCurrency(item.price)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleMenu(item.id)}
                className={`px-3 py-1 rounded-sm border font-label text-label-sm whitespace-nowrap ${
                  item.available
                    ? 'border-light-success/40 bg-light-success-container text-light-on-success-container'
                    : 'border-light-error/40 bg-light-error-container text-light-on-error-container'
                }`}
              >
                {item.available ? 'Available' : 'Unavailable'}
              </button>
            </div>
          ))}
        </div>
      )}

      {showNew && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowNew(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-surface-dim/80 p-3 sm:p-gutter-md overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl animate-surface-in my-auto max-h-[calc(100dvh-1.5rem)] flex flex-col"
          >
            <div className="flex items-center justify-between mb-gutter-md">
              <div className="flex items-center gap-2 min-w-0">
                <Utensils className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                <h3 className="font-headline text-headline-sm truncate">New In-Room Dining Order</h3>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowNew(false)}
                className="w-10 h-10 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-sm hover:bg-light-surface-container-low shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitOrder} className="flex flex-col gap-gutter-md overflow-hidden">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Deliver to Room</span>
                <select
                  value={selectedRoom}
                  onChange={(e) => setSelectedRoom(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                >
                  {(occupiedRooms.length ? occupiedRooms : rooms).map((r) => (
                    <option key={r.id} value={r.number}>
                      Room {r.number} {r.currentGuest ? `· ${r.currentGuest}` : ''}
                    </option>
                  ))}
                </select>
              </label>

              <div className="overflow-y-auto divide-y divide-light-outline-variant border border-light-outline-variant rounded-lg max-h-64">
                {menu
                  .filter((m) => m.available)
                  .map((item) => {
                    const qty = cart[item.id] ?? 0;
                    return (
                      <div key={item.id} className="flex items-center justify-between gap-3 px-3 py-2.5 bg-light-surface/40">
                        <div className="min-w-0">
                          <p className="font-body text-body-md text-light-on-surface">{item.name}</p>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            {formatCurrency(item.price)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            aria-label={`Remove one ${item.name}`}
                            onClick={() => setCart((c) => ({ ...c, [item.id]: Math.max(0, (c[item.id] ?? 0) - 1) }))}
                            className="w-9 h-9 sm:w-7 sm:h-7 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-mono text-mono-md tabular-nums">{qty}</span>
                          <button
                            type="button"
                            aria-label={`Add one ${item.name}`}
                            onClick={() => setCart((c) => ({ ...c, [item.id]: (c[item.id] ?? 0) + 1 }))}
                            className="w-9 h-9 sm:w-7 sm:h-7 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pt-2 border-t border-light-outline-variant">
                <span className="font-label text-label-md text-light-on-surface">
                  Total: <span className="font-mono text-mono-md tabular-nums">{formatCurrency(cartTotal)}</span>
                </span>
                <div className="flex flex-col-reverse sm:flex-row gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setShowNew(false)}
                    className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-sm border border-light-outline-variant font-label text-label-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={cartItems.length === 0}
                    className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-45"
                  >
                    Send to Kitchen
                  </button>
                </div>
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
/*                             ROOM SERVICE MODULE                            */
/* -------------------------------------------------------------------------- */

interface RoomServiceModuleProps {
  requests: RoomServiceRequest[];
  rooms: Room[];
  staffNames: string[];
  onBack: () => void;
  onCreate: (input: {
    roomNumber: string;
    guestName: string;
    details: string;
    priority: PriorityLevel;
    assignee: string;
  }) => void;
  onUpdate: (id: string, patch: { status?: RoomServiceStatus; assignee?: string }) => void;
}

const NEXT_RS_STATUS: Partial<Record<RoomServiceStatus, RoomServiceStatus>> = {
  Pending: 'Assigned',
  Assigned: 'In Progress',
  'In Progress': 'Completed',
};

export function RoomServiceModule({
  requests,
  rooms,
  staffNames,
  onBack,
  onCreate,
  onUpdate,
}: RoomServiceModuleProps) {
  const [priorityFilter, setPriorityFilter] = useState<'All' | PriorityLevel>('All');
  const [showNew, setShowNew] = useState(false);
  const [roomNumber, setRoomNumber] = useState(rooms[0]?.number ?? '402');
  const [details, setDetails] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('Normal');
  const [assignee, setAssignee] = useState(staffNames[0] ?? 'M. Santos');

  const filtered = requests.filter((r) => priorityFilter === 'All' || r.priority === priorityFilter);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!details.trim()) return;
    const rm = rooms.find((r) => r.number === roomNumber);
    onCreate({ roomNumber, guestName: rm?.currentGuest ?? 'Guest', details, priority, assignee });
    setDetails('');
    setShowNew(false);
  };

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Room Services</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Incoming guest requests, priorities &amp; staff assignment
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Log Request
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
        {(['All', 'Urgent', 'High', 'Normal'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPriorityFilter(p)}
            className={`min-h-[36px] sm:min-h-0 px-3 py-1 rounded-sm border font-label text-label-sm whitespace-nowrap ${
              priorityFilter === p
                ? 'border-light-primary bg-light-primary-tint text-light-primary-container'
                : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Mobile Room Service Cards */}
      <div className="md:hidden flex flex-col gap-gutter-sm">
        {filtered.map((req) => {
          const next = NEXT_RS_STATUS[req.status];
          return (
            <div
              key={req.id}
              className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-mono-md text-light-primary">
                  {req.requestCode} · Rm {req.roomNumber}
                </span>
                <div className="flex items-center gap-1.5">
                  <StatusBadge label={req.priority} />
                  <StatusBadge label={req.status} />
                </div>
              </div>
              <p className="font-body text-body-md text-light-on-surface">{req.details}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                <select
                  aria-label={`Assign staff for ${req.requestCode}`}
                  value={req.assignee}
                  onChange={(e) => onUpdate(req.id, { assignee: e.target.value })}
                  className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1.5 text-body-sm"
                >
                  {staffNames.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {next ? (
                  <button
                    type="button"
                    onClick={() => onUpdate(req.id, { status: next })}
                    className="min-h-[36px] px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary"
                  >
                    Mark {next}
                  </button>
                ) : (
                  <span className="font-body text-body-sm text-light-outline">Done</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="hidden md:block overflow-x-auto rounded-lg border border-light-outline-variant">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Request</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Room</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Details</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Priority</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Assignee</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filtered.map((req) => {
              const next = NEXT_RS_STATUS[req.status];
              return (
                <tr key={req.id} className="hover:bg-light-surface">
                  <td className="px-gutter-md py-3 font-mono text-mono-md text-light-primary whitespace-nowrap">
                    {req.requestCode}
                  </td>
                  <td className="px-gutter-md py-3 font-mono text-mono-md whitespace-nowrap">{req.roomNumber}</td>
                  <td className="px-gutter-md py-3 font-body text-body-md">{req.details}</td>
                  <td className="px-gutter-md py-3 whitespace-nowrap">
                    <StatusBadge label={req.priority} />
                  </td>
                  <td className="px-gutter-md py-3 whitespace-nowrap">
                    <select
                      aria-label={`Assign staff for ${req.requestCode}`}
                      value={req.assignee}
                      onChange={(e) => onUpdate(req.id, { assignee: e.target.value })}
                      className="rounded-sm border border-light-outline-variant bg-light-surface px-2 py-1 text-body-sm"
                    >
                      {staffNames.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-gutter-md py-3 whitespace-nowrap">
                    <StatusBadge label={req.status} />
                  </td>
                  <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                    {next ? (
                      <button
                        type="button"
                        onClick={() => onUpdate(req.id, { status: next })}
                        className="px-2.5 py-1 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-primary-tint"
                      >
                        Mark {next}
                      </button>
                    ) : (
                      <span className="font-body text-body-sm text-light-outline">Done</span>
                    )}
                  </td>
                </tr>
              );
            })}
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
              <h3 className="font-headline text-headline-sm">Log Room Service Request</h3>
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
                      Room {r.number} {r.currentGuest ? `· ${r.currentGuest}` : ''}
                    </option>
                  ))}
                </select>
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
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-md">Request Details</span>
                <input
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="e.g., Extra bath towels, luggage assistance..."
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-md">Assign Staff</span>
                <select
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                >
                  {staffNames.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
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
                  Save Request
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
/*                             CAR SERVICE MODULE                             */
/* -------------------------------------------------------------------------- */

interface CarServiceModuleProps {
  transfers: CarTransfer[];
  onBack: () => void;
  onCreate: (input: Omit<CarTransfer, 'id' | 'propertyId' | 'tripCode' | 'status'>) => void;
  onUpdate: (id: string, patch: { status?: TransferStatus; driverName?: string }) => void;
}

const DRIVERS = ['Unassigned', 'S. Alvarez', 'L. Chen', 'M. Bennett'];
const NEXT_TRIP_STATUS: Partial<Record<TransferStatus, TransferStatus>> = {
  Confirmed: 'Driver Assigned',
  'Driver Assigned': 'En Route',
  'En Route': 'Completed',
};

export function CarServiceModule({ transfers, onBack, onCreate, onUpdate }: CarServiceModuleProps) {
  const [showNew, setShowNew] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [vehicleType, setVehicleType] = useState<CarTransfer['vehicleType']>('Sedan');
  const [driverName, setDriverName] = useState('S. Alvarez');
  const [route, setRoute] = useState('');
  const [pickupTime, setPickupTime] = useState('Dec 18, 09:00 AM');
  const [fare, setFare] = useState('95');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !route.trim()) return;
    onCreate({
      guestName: guestName.trim(),
      roomNumber: roomNumber.trim() || 'Lobby',
      vehicleType,
      driverName,
      route: route.trim(),
      pickupTime,
      fare: Number(fare) || 85,
    });
    setGuestName('');
    setRoute('');
    setShowNew(false);
  };

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Car &amp; Transportation</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Fleet vehicles, chauffeur dispatch &amp; airport transfers
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Schedule Transfer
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        {[
          { label: 'Executive Sedans', avail: '3 / 4 Ready' },
          { label: 'Luxury SUVs', avail: '2 / 2 Ready' },
          { label: 'Sprinter Vans', avail: '1 / 1 Ready' },
        ].map((fleet) => (
          <div
            key={fleet.label}
            className="rounded-lg border border-light-outline-variant bg-light-surface p-3 flex items-center justify-between"
          >
            <span className="inline-flex items-center gap-2 font-label text-label-sm text-light-on-surface">
              <Car className="w-4 h-4 text-light-primary" aria-hidden="true" />
              {fleet.label}
            </span>
            <span className="font-mono text-mono-sm text-light-on-success-container">{fleet.avail}</span>
          </div>
        ))}
      </div>

      {/* Mobile Car Transfer Cards */}
      <div className="md:hidden flex flex-col gap-gutter-sm">
        {transfers.map((trp) => {
          const next = NEXT_TRIP_STATUS[trp.status];
          return (
            <div
              key={trp.id}
              className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-md text-light-primary">{trp.tripCode}</span>
                <StatusBadge label={trp.status} />
              </div>
              <div>
                <p className="font-title text-title-sm text-light-on-surface">{trp.guestName}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">{trp.route}</p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant mt-0.5">
                  {trp.vehicleType} · {trp.pickupTime}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                <select
                  aria-label={`Assign driver for ${trp.tripCode}`}
                  value={trp.driverName}
                  onChange={(e) => onUpdate(trp.id, { driverName: e.target.value })}
                  className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1.5 text-body-sm"
                >
                  {DRIVERS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                {next ? (
                  <button
                    type="button"
                    onClick={() => onUpdate(trp.id, { status: next })}
                    className="min-h-[36px] px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary"
                  >
                    Mark {next}
                  </button>
                ) : (
                  <span className="font-body text-body-sm text-light-outline">Completed</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="hidden md:block overflow-x-auto rounded-lg border border-light-outline-variant">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Trip ID</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Guest / Route</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Vehicle / Driver</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Pickup</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {transfers.map((trp) => {
              const next = NEXT_TRIP_STATUS[trp.status];
              return (
                <tr key={trp.id} className="hover:bg-light-surface">
                  <td className="px-gutter-md py-3 font-mono text-mono-md text-light-primary whitespace-nowrap">
                    {trp.tripCode}
                  </td>
                  <td className="px-gutter-md py-3">
                    <p className="font-body text-body-md text-light-on-surface">{trp.guestName}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{trp.route}</p>
                  </td>
                  <td className="px-gutter-md py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-body text-body-sm text-light-on-surface-variant">{trp.vehicleType}</span>
                      <select
                        aria-label={`Assign driver for ${trp.tripCode}`}
                        value={trp.driverName}
                        onChange={(e) => onUpdate(trp.id, { driverName: e.target.value })}
                        className="rounded-sm border border-light-outline-variant bg-light-surface px-2 py-1 text-body-sm"
                      >
                        {DRIVERS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm whitespace-nowrap">{trp.pickupTime}</td>
                  <td className="px-gutter-md py-3 whitespace-nowrap">
                    <StatusBadge label={trp.status} />
                  </td>
                  <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                    {next ? (
                      <button
                        type="button"
                        onClick={() => onUpdate(trp.id, { status: next })}
                        className="px-2.5 py-1 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-primary-tint"
                      >
                        Mark {next}
                      </button>
                    ) : (
                      <span className="font-body text-body-sm text-light-outline">Completed</span>
                    )}
                  </td>
                </tr>
              );
            })}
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
              <h3 className="font-headline text-headline-sm">Schedule Guest Transfer</h3>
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
                <span className="font-label text-label-md">Guest Name</span>
                <input
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Room</span>
                <input
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="402"
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-md">Route</span>
                <input
                  required
                  value={route}
                  onChange={(e) => setRoute(e.target.value)}
                  placeholder="Grandview Main → Monterey Airport (MRY)"
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Vehicle</span>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value as CarTransfer['vehicleType'])}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                >
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Sprinter Van">Sprinter Van</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Driver</span>
                <select
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                >
                  {DRIVERS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Pickup Time</span>
                <input
                  required
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Estimated Fare (₹)</span>
                <input
                  type="number"
                  min={0}
                  value={fare}
                  onChange={(e) => setFare(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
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
                  Schedule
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
