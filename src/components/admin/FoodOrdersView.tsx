import React, { useMemo, useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { FoodOrderStatus } from '../../types/hotel';
import { Modal, Pagination } from './AdminUi';

const ORDERS_PAGE_SIZE = 12;

export const FoodOrdersView: React.FC = () => {
  const { foodOrders, foodItems, createFoodOrder, updateFoodOrderStatus } = useHotel();

  const [modalOpen, setModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | FoodOrderStatus>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [roomNumber, setRoomNumber] = useState('Suite 401');
  const [guestName, setGuestName] = useState('Marcus Sterling');
  const [selectedFoodId, setSelectedFoodId] = useState(foodItems[0]?.id ?? '');
  const [qty, setQty] = useState('1');
  const [chargedToRoom, setChargedToRoom] = useState(true);
  const [orderError, setOrderError] = useState<string | null>(null);

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const quantity = Math.max(1, Math.round(Number(qty) || 1));
    const res = createFoodOrder({
      roomNumber: roomNumber.trim(),
      guestName: guestName.trim(),
      items: [{ foodItemId: selectedFoodId, qty: quantity }],
      chargedToRoom,
    });
    if (!res.ok) {
      setOrderError(res.error ?? 'Failed to create order.');
      return;
    }
    setOrderError(null);
    setModalOpen(false);
  };

  const badgeClass = (status: FoodOrderStatus) => {
    switch (status) {
      case 'Delivered':
        return 'bg-success-container text-on-success-container';
      case 'Preparing':
        return 'bg-accent-container text-on-accent-container';
      case 'Pending':
        return 'bg-warning-container text-on-warning-container';
      case 'Cancelled':
        return 'bg-error-container text-on-error-container';
    }
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return foodOrders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (!q) return true;
      return `${order.id} ${order.roomNumber} ${order.guestName} ${order.items
        .map((i) => i.name)
        .join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [foodOrders, search, statusFilter]);

  const ordersTotalPages = Math.max(1, Math.ceil(filteredOrders.length / ORDERS_PAGE_SIZE));
  const ordersPage = Math.min(page, ordersTotalPages);
  const pagedOrders = filteredOrders.slice(
    (ordersPage - 1) * ORDERS_PAGE_SIZE,
    ordersPage * ORDERS_PAGE_SIZE
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Food Orders &amp; Room Service
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Creating orders deducts kitchen inventory automatically; cancelling restores stock.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setOrderError(null);
            setSelectedFoodId(foodItems.find((f) => f.stock > 0)?.id ?? foodItems[0]?.id ?? '');
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md">add</span>
          <span>New Food Order</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-sm">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search orders, guest, room..."
          aria-label="Search food orders"
          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-body-sm px-gutter-sm py-gutter-xs w-64"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'all' | FoodOrderStatus);
            setPage(1);
          }}
          aria-label="Filter food orders by status"
          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-body-sm px-gutter-sm py-gutter-xs"
        >
          <option value="all">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Preparing">Preparing</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {filteredOrders.length} of {foodOrders.length} orders
        </span>
      </div>

      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Order #
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Location / Guest
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Items Ordered
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                Total
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Status
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {pagedOrders.map((order) => (
              <tr key={order.id}>
                <td className="px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums">
                  {order.id}
                </td>
                <td className="px-gutter-md py-gutter-sm">
                  <p className="font-label text-label-md">{order.roomNumber}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {order.guestName} · {order.createdAt}
                  </p>
                </td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-md">
                  {order.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                </td>
                <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums">
                  ${order.totalAmount.toFixed(2)}
                </td>
                <td className="px-gutter-md py-gutter-sm">
                  <span
                    className={`inline-flex px-gutter-sm py-gutter-xs rounded font-label text-label-sm ${badgeClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="px-gutter-md py-gutter-sm text-right whitespace-nowrap font-label text-label-md">
                  {order.status === 'Preparing' && (
                    <button
                      type="button"
                      onClick={() => updateFoodOrderStatus(order.id, 'Delivered')}
                      className="text-success hover:underline mr-gutter-sm"
                    >
                      Mark Delivered
                    </button>
                  )}
                  {(order.status === 'Pending' || order.status === 'Preparing') && (
                    <button
                      type="button"
                      onClick={() => updateFoodOrderStatus(order.id, 'Cancelled')}
                      className="text-error hover:underline"
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <Pagination
          page={ordersPage}
          pageSize={ORDERS_PAGE_SIZE}
          total={filteredOrders.length}
          onPageChange={setPage}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="max-w-md">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-md">Create Food Order</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            {orderError && (
              <p className="p-gutter-sm rounded bg-error-container text-on-error-container text-body-sm">
                {orderError}
              </p>
            )}
            <form onSubmit={handleCreateOrder} className="flex flex-col gap-gutter-md">
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Room or Table
                </label>
                <input
                  type="text"
                  required
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Guest Name
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div className="grid grid-cols-3 gap-gutter-sm">
                <div className="col-span-2">
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                    Menu Item
                  </label>
                  <select
                    value={selectedFoodId}
                    onChange={(e) => setSelectedFoodId(e.target.value)}
                    className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                  >
                    {foodItems.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} (${f.price.toFixed(2)} · {f.stock} left)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                    Qty
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
                  />
                </div>
              </div>
              <label className="flex items-center gap-gutter-sm text-body-md">
                <input
                  type="checkbox"
                  checked={chargedToRoom}
                  onChange={(e) => setChargedToRoom(e.target.checked)}
                />
                <span>Post charge directly to Room Folio</span>
              </label>
              <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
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
                  Submit Order
                </button>
              </div>
            </form>
      </Modal>
    </div>
  );
};
