import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { DINING_MENU, HOUSEKEEPING_TASKS, TRANSPORT_VEHICLES } from '../data/hotelData';
import { DiningMenuItem, ServiceModalType } from '../types';
import { formatCurrency, formatShortDate } from '../utils/format';

interface ServiceRequestModalProps {
  modalType: ServiceModalType;
  roomNumber: string;
  onClose: () => void;
  onSubmitDining: (items: { name: string; qty: number; price: number }[], notes: string) => void;
  onSubmitHousekeeping: (taskLabel: string, preferredTime: string, notes: string) => void;
  onSubmitTransport: (
    vehicleName: string,
    rate: number,
    dateLabel: string,
    timeLabel: string,
    destination: string,
    flightNumber: string
  ) => void;
}

const COURSES: DiningMenuItem['course'][] = ['Mains', 'Breakfast', 'Beverages'];

const TIME_WINDOWS = [
  'As soon as possible',
  'Today, 2:00 PM – 3:00 PM',
  'Today, 6:00 PM – 7:00 PM',
  'Tomorrow, 9:00 AM – 10:00 AM',
];

export function ServiceRequestModal({
  modalType,
  roomNumber,
  onClose,
  onSubmitDining,
  onSubmitHousekeeping,
  onSubmitTransport,
}: ServiceRequestModalProps) {
  // Dining state
  const [activeCourse, setActiveCourse] = useState<DiningMenuItem['course']>('Mains');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [diningNotes, setDiningNotes] = useState('');

  // Housekeeping state
  const [selectedTask, setSelectedTask] = useState(HOUSEKEEPING_TASKS[0].label);
  const [preferredTime, setPreferredTime] = useState(TIME_WINDOWS[0]);
  const [housekeepingNotes, setHousekeepingNotes] = useState('');

  // Transport state
  const [vehicleId, setVehicleId] = useState(TRANSPORT_VEHICLES[0].id);
  const [pickupDate, setPickupDate] = useState('2026-12-19');
  const [pickupTime, setPickupTime] = useState('09:00');
  const [destination, setDestination] = useState('SFO International Airport — Terminal 2');
  const [flightNumber, setFlightNumber] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!modalType) return;
    setActiveCourse('Mains');
    setCart({});
    setDiningNotes('');
    setSelectedTask(HOUSEKEEPING_TASKS[0].label);
    setPreferredTime(TIME_WINDOWS[0]);
    setHousekeepingNotes('');
    setVehicleId(TRANSPORT_VEHICLES[0].id);
    setPickupDate('2026-12-19');
    setPickupTime('09:00');
    setDestination('SFO International Airport — Terminal 2');
    setFlightNumber('');
    setError('');
  }, [modalType]);

  useEffect(() => {
    if (!modalType) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalType, onClose]);

  const cartItems = useMemo(() => {
    return DINING_MENU.filter((item) => (cart[item.id] || 0) > 0).map((item) => ({
      name: item.name,
      qty: cart[item.id],
      price: item.price,
    }));
  }, [cart]);

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.qty * item.price, 0),
    [cartItems]
  );

  if (!modalType) return null;

  const adjustQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleDiningSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      setError('Select at least one dish or beverage before submitting.');
      return;
    }
    onSubmitDining(cartItems, diningNotes);
  };

  const handleHousekeepingSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitHousekeeping(selectedTask, preferredTime, housekeepingNotes);
  };

  const handleTransportSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) {
      setError('Please enter a drop-off destination.');
      return;
    }
    const vehicle = TRANSPORT_VEHICLES.find((v) => v.id === vehicleId) ?? TRANSPORT_VEHICLES[0];
    const [hoursStr, minsStr] = pickupTime.split(':');
    const hours = Number(hoursStr || 9);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours % 12 === 0 ? 12 : hours % 12;
    const timeLabel = `${displayHour}:${minsStr || '00'} ${period}`;
    onSubmitTransport(
      vehicle.name,
      vehicle.rate,
      formatShortDate(pickupDate, false),
      timeLabel,
      destination.trim(),
      flightNumber
    );
  };

  const title =
    modalType === 'dining'
      ? `In-Room Dining · Room ${roomNumber}`
      : modalType === 'housekeeping'
        ? `Housekeeping · Room ${roomNumber}`
        : `Schedule Chauffeur Transfer`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-surface-dim/85 p-3 sm:p-gutter-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-gutter-md mb-gutter-md">
          <h3
            id="service-modal-title"
            className="font-headline text-headline-sm sm:text-headline-md text-light-on-surface"
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service dialog"
            className="w-11 h-11 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-lg hover:bg-light-surface-container-low text-light-on-surface transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {modalType === 'dining' && (
          <form onSubmit={handleDiningSubmit} className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-light-surface-container-low overflow-x-auto no-scrollbar">
              {COURSES.map((course) => (
                <button
                  key={course}
                  type="button"
                  onClick={() => setActiveCourse(course)}
                  className={`flex-1 min-h-[40px] py-1.5 px-3 rounded-md font-label text-label-md transition-colors whitespace-nowrap ${
                    activeCourse === course
                      ? 'bg-light-surface-container-lowest text-light-primary-container shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {course}
                </button>
              ))}
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-light-outline-variant border-y border-light-outline-variant">
              {DINING_MENU.filter((m) => m.course === activeCourse).map((item) => {
                const qty = cart[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-gutter-md"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-title text-title-sm text-light-on-surface">{item.name}</p>
                        {item.dietary && (
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            · {item.dietary}
                          </span>
                        )}
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {item.description}
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface tabular-nums mt-0.5">
                        {formatCurrency(item.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustQty(item.id, -1)}
                        disabled={qty === 0}
                        aria-label={`Remove one ${item.name}`}
                        className="w-9 h-9 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-5 text-center font-mono text-mono-md tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustQty(item.id, 1)}
                        aria-label={`Add one ${item.name}`}
                        className="w-9 h-9 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg border border-light-primary bg-light-primary-tint text-light-primary-container hover:bg-light-primary hover:text-light-on-primary transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Dietary Notes or Delivery Preference
              </span>
              <input
                type="text"
                value={diningNotes}
                onChange={(e) => setDiningNotes(e.target.value)}
                placeholder="No shellfish, leave on dining table, extra napkins..."
                className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            {error && (
              <p className="rounded-lg bg-light-error-container text-light-on-error-container px-3 py-2 font-body text-body-sm">
                {error}
              </p>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm sm:gap-gutter-md pt-gutter-xs">
              <div className="tabular-nums">
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Charged to Room {roomNumber} folio · No delivery fee
                </p>
                <p className="font-title text-title-md text-light-on-surface">
                  Total: <span className="font-mono">{formatCurrency(cartTotal)}</span>
                </p>
              </div>
              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-lg border border-light-outline-variant text-light-on-surface font-label text-label-md whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors whitespace-nowrap"
                >
                  Submit Order
                </button>
              </div>
            </div>
          </form>
        )}

        {modalType === 'housekeeping' && (
          <form onSubmit={handleHousekeepingSubmit} className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              {HOUSEKEEPING_TASKS.map((task) => {
                const active = selectedTask === task.label;
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => setSelectedTask(task.label)}
                    className={`text-left p-3 rounded-lg border transition-colors ${
                      active
                        ? 'border-light-primary bg-light-primary-tint text-light-on-surface'
                        : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <p className="font-title text-title-sm">{task.label}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {task.eta}
                    </p>
                  </button>
                );
              })}
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Preferred Window
              </span>
              <select
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                {TIME_WINDOWS.map((win) => (
                  <option key={win} value={win}>
                    {win}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Additional Instructions (Optional)
              </span>
              <textarea
                rows={2}
                value={housekeepingNotes}
                onChange={(e) => setHousekeepingNotes(e.target.value)}
                placeholder="Two firm pillows, knock lightly, laundry bag is inside closet..."
                className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-lg border border-light-outline-variant text-light-on-surface font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors"
              >
                Send Request
              </button>
            </div>
          </form>
        )}

        {modalType === 'transport' && (
          <form onSubmit={handleTransportSubmit} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              {TRANSPORT_VEHICLES.map((v) => {
                const active = vehicleId === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVehicleId(v.id)}
                    className={`flex flex-wrap items-center justify-between gap-2 sm:gap-gutter-md text-left p-3 rounded-lg border transition-colors ${
                      active
                        ? 'border-light-primary bg-light-primary-tint'
                        : 'border-light-outline-variant bg-light-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <div>
                      <p className="font-title text-title-sm text-light-on-surface">{v.name}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {v.capacity}
                      </p>
                    </div>
                    <span className="font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                      {v.rateLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-label-md text-light-on-surface">Pickup Date</span>
                <input
                  type="date"
                  value={pickupDate}
                  min="2026-12-17"
                  onChange={(e) => setPickupDate(e.target.value)}
                  required
                  className="w-full min-w-0 min-h-[44px] rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-label-md text-light-on-surface">Pickup Time</span>
                <input
                  type="time"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  required
                  className="w-full min-w-0 min-h-[44px] rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Drop-off Destination
              </span>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                required
                className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Flight Number (Optional — for live sync)
              </span>
              <input
                type="text"
                value={flightNumber}
                onChange={(e) => setFlightNumber(e.target.value)}
                placeholder="e.g. UA 418"
                className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            {error && (
              <p className="rounded-lg bg-light-error-container text-light-on-error-container px-3 py-2 font-body text-body-sm">
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-lg border border-light-outline-variant text-light-on-surface font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors"
              >
                Request Transfer
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
