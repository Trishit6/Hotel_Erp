import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  BookingStatus,
  ConciergeInquiry,
  Customer,
  ExpenseRecord,
  FoodItem,
  FoodOrder,
  FoodOrderStatus,
  GalleryItem,
  HousekeepingStatus,
  HousekeepingTask,
  MaintenanceStatus,
  MaintenanceTicket,
  PaymentRecord,
  Room,
  RoomBooking,
  RoomStatus,
  StockMovement,
  Vehicle,
  VehicleBooking,
  VehicleStatus,
  WebsiteSettings,
} from '../types/hotel';
import {
  DEMO_BOOKINGS as INITIAL_BOOKINGS,
  DEMO_CUSTOMERS as INITIAL_CUSTOMERS,
  DEMO_EXPENSES as INITIAL_EXPENSES,
  DEMO_FOOD_ITEMS as INITIAL_FOOD_ITEMS,
  DEMO_FOOD_ORDERS as INITIAL_FOOD_ORDERS,
  DEMO_GALLERY as INITIAL_GALLERY,
  DEMO_HOUSEKEEPING as INITIAL_HOUSEKEEPING,
  DEMO_INQUIRIES as INITIAL_INQUIRIES,
  DEMO_MAINTENANCE as INITIAL_MAINTENANCE,
  DEMO_PAYMENTS as INITIAL_PAYMENTS,
  DEMO_ROOMS as INITIAL_ROOMS,
  DEMO_STOCK_MOVEMENTS as INITIAL_STOCK_MOVEMENTS,
  DEMO_VEHICLE_BOOKINGS as INITIAL_VEHICLE_BOOKINGS,
  DEMO_VEHICLES as INITIAL_VEHICLES,
  DEMO_WEBSITE_SETTINGS as INITIAL_WEBSITE_SETTINGS,
  DESIGN_IMAGES,
} from '../data/demoSeed';

const STORAGE_KEY = 'aurelia_erp_state_v2';
const LEGACY_STORAGE_KEY = 'aurelia_erp_state_v1';

interface PersistedState {
  rooms: Room[];
  bookings: RoomBooking[];
  foodItems: FoodItem[];
  stockMovements: StockMovement[];
  foodOrders: FoodOrder[];
  vehicles: Vehicle[];
  vehicleBookings: VehicleBooking[];
  customers: Customer[];
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  housekeeping: HousekeepingTask[];
  maintenance: MaintenanceTicket[];
  gallery: GalleryItem[];
  website: WebsiteSettings;
  inquiries: ConciergeInquiry[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        rooms: parsed.rooms ?? INITIAL_ROOMS,
        bookings: parsed.bookings ?? INITIAL_BOOKINGS,
        foodItems: parsed.foodItems ?? INITIAL_FOOD_ITEMS,
        stockMovements: parsed.stockMovements ?? INITIAL_STOCK_MOVEMENTS,
        foodOrders: parsed.foodOrders ?? INITIAL_FOOD_ORDERS,
        vehicles: parsed.vehicles ?? INITIAL_VEHICLES,
        vehicleBookings: parsed.vehicleBookings ?? INITIAL_VEHICLE_BOOKINGS,
        customers: parsed.customers ?? INITIAL_CUSTOMERS,
        payments: parsed.payments ?? INITIAL_PAYMENTS,
        expenses: parsed.expenses ?? INITIAL_EXPENSES,
        housekeeping: parsed.housekeeping ?? INITIAL_HOUSEKEEPING,
        maintenance: parsed.maintenance ?? INITIAL_MAINTENANCE,
        gallery: parsed.gallery ?? INITIAL_GALLERY,
        website: parsed.website ?? INITIAL_WEBSITE_SETTINGS,
        inquiries: parsed.inquiries ?? INITIAL_INQUIRIES,
      };
    }
  } catch {
    // fallback to seed state
  }
  return {
    rooms: INITIAL_ROOMS,
    bookings: INITIAL_BOOKINGS,
    foodItems: INITIAL_FOOD_ITEMS,
    stockMovements: INITIAL_STOCK_MOVEMENTS,
    foodOrders: INITIAL_FOOD_ORDERS,
    vehicles: INITIAL_VEHICLES,
    vehicleBookings: INITIAL_VEHICLE_BOOKINGS,
    customers: INITIAL_CUSTOMERS,
    payments: INITIAL_PAYMENTS,
    expenses: INITIAL_EXPENSES,
    housekeeping: INITIAL_HOUSEKEEPING,
    maintenance: INITIAL_MAINTENANCE,
    gallery: INITIAL_GALLERY,
    website: INITIAL_WEBSITE_SETTINGS,
    inquiries: INITIAL_INQUIRIES,
  };
}

export function datesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function calcNights(checkIn: string, checkOut: string): number {
  const start = new Date(checkIn + 'T00:00:00');
  const end = new Date(checkOut + 'T00:00:00');
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

/** Generates the next sequential ID for a prefix by scanning existing numeric suffixes. */
export function nextEntityId(prefix: string, records: Array<{ id: string }>): string {
  let max = 0;
  for (const rec of records) {
    const match = /(\d+)$/.exec(rec.id);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `${prefix}-${max + 1}`;
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface HotelContextValue extends PersistedState {
  toastMessage: string | null;
  notify: (msg: string) => void;
  // Room actions
  addRoom: (room: Omit<Room, 'id'>) => ActionResult;
  updateRoom: (id: string, patch: Partial<Room>) => ActionResult;
  archiveRoom: (id: string) => ActionResult;
  isRoomBookableForRange: (
    roomId: string,
    checkIn: string,
    checkOut: string,
    ignoreBookingId?: string
  ) => { bookable: boolean; reason?: string };
  // Booking actions
  createBooking: (input: {
    guestName: string;
    guestPhone: string;
    guestEmail?: string;
    roomId: string;
    checkIn: string;
    checkOut: string;
    guestsSummary: string;
    discountOrExtra: number;
    advancePayment: number;
    notes?: string;
    status?: BookingStatus;
  }) => ActionResult;
  updateBooking: (id: string, patch: Partial<RoomBooking>) => ActionResult;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  recordBookingPayment: (bookingId: string, amount: number, method: PaymentRecord['method']) => void;
  // Food & Beverage actions
  addFoodItem: (item: Omit<FoodItem, 'id' | 'sold'>) => void;
  updateFoodItem: (id: string, patch: Partial<FoodItem>) => void;
  adjustFoodStock: (id: string, delta: number, reason: string) => void;
  createFoodOrder: (input: {
    roomNumber: string;
    guestName: string;
    items: { foodItemId: string; qty: number }[];
    chargedToRoom: boolean;
  }) => ActionResult;
  updateFoodOrderStatus: (orderId: string, nextStatus: FoodOrderStatus) => void;
  // Vehicle actions
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  updateVehicleStatus: (id: string, status: VehicleStatus) => void;
  createVehicleBooking: (input: {
    vehicleId: string;
    guestName: string;
    guestPhone: string;
    pickupLocation: string;
    startDate: string;
    endDate: string;
    driverName: string;
  }) => ActionResult;
  updateVehicleBookingStatus: (id: string, status: VehicleBooking['status']) => void;
  // CRM
  addCustomer: (customer: Omit<Customer, 'id'>) => void;
  updateCustomer: (id: string, patch: Partial<Customer>) => void;
  // Financials
  addPayment: (payment: Omit<PaymentRecord, 'id' | 'timestamp'>) => void;
  addExpense: (expense: Omit<ExpenseRecord, 'id'>) => void;
  // Housekeeping & Maintenance
  updateHousekeepingStatus: (id: string, status: HousekeepingStatus) => void;
  addHousekeepingTask: (task: Omit<HousekeepingTask, 'id' | 'updatedAt'>) => void;
  addMaintenanceTicket: (ticket: Omit<MaintenanceTicket, 'id' | 'createdAt'>) => void;
  updateMaintenanceStatus: (id: string, status: MaintenanceStatus) => void;
  // Gallery & Website & Inquiries
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => void;
  toggleGalleryVisibility: (id: string) => void;
  deleteGalleryItem: (id: string) => void;
  updateWebsiteSettings: (patch: Partial<WebsiteSettings>) => void;
  submitInquiry: (inquiry: Omit<ConciergeInquiry, 'id' | 'createdAt' | 'resolved'>) => void;
  resolveInquiry: (id: string) => void;
  resetDemoData: () => void;
}

const HotelContext = createContext<HotelContextValue | null>(null);

export const HotelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state]);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const isRoomBookableForRange = useCallback(
    (roomId: string, checkIn: string, checkOut: string, ignoreBookingId?: string) => {
      const room = state.rooms.find((r) => r.id === roomId);
      if (!room || room.archived) return { bookable: false, reason: 'Room not found or archived.' };
      if (room.status === 'Maintenance') {
        return {
          bookable: false,
          reason: `Room ${room.number} is blocked for Maintenance${room.maintenanceNote ? ` (${room.maintenanceNote})` : ''}.`,
        };
      }
      if (checkOut <= checkIn) {
        return { bookable: false, reason: 'Check-out date must be after check-in date.' };
      }
      const conflict = state.bookings.find(
        (b) =>
          b.roomId === roomId &&
          b.id !== ignoreBookingId &&
          b.status !== 'Cancelled' &&
          b.status !== 'Checked Out' &&
          datesOverlap(checkIn, checkOut, b.checkIn, b.checkOut)
      );
      if (conflict) {
        return {
          bookable: false,
          reason: `Date overlap with ${conflict.id} (${conflict.guestName}: ${conflict.checkIn} to ${conflict.checkOut}).`,
        };
      }
      return { bookable: true };
    },
    [state.rooms, state.bookings]
  );

  const addRoom = useCallback(
    (room: Omit<Room, 'id'>): ActionResult => {
      if (state.rooms.some((r) => !r.archived && r.number.trim() === room.number.trim())) {
        return { ok: false, error: `Room #${room.number} already exists.` };
      }
      const newRoom: Room = {
        ...room,
        id: `rm-${Date.now()}`,
        imageUrl:
          room.imageUrl ||
          (room.type === 'Suite' || room.type === 'Premium'
            ? DESIGN_IMAGES.roomSuite
            : DESIGN_IMAGES.roomDeluxe),
      };
      setState((prev) => ({ ...prev, rooms: [newRoom, ...prev.rooms] }));
      notify(`Room ${room.number} added to inventory.`);
      return { ok: true };
    },
    [state.rooms, notify]
  );

  const updateRoom = useCallback(
    (id: string, patch: Partial<Room>): ActionResult => {
      if (patch.number) {
        const duplicate = state.rooms.find(
          (r) => !r.archived && r.id !== id && r.number.trim() === patch.number!.trim()
        );
        if (duplicate) {
          return { ok: false, error: `Room #${patch.number} already exists.` };
        }
      }
      setState((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      }));
      notify('Room details updated.');
      return { ok: true };
    },
    [state.rooms, notify]
  );

  const archiveRoom = useCallback(
    (id: string): ActionResult => {
      const target = state.rooms.find((r) => r.id === id);
      if (!target) return { ok: false, error: 'Room not found.' };
      if (target.status === 'Occupied') {
        return { ok: false, error: 'Cannot archive an occupied room.' };
      }
      setState((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) => (r.id === id ? { ...r, archived: true } : r)),
      }));
      notify(`Room ${target.number} archived.`);
      return { ok: true };
    },
    [state.rooms, notify]
  );

  const createBooking = useCallback(
    (input: {
      guestName: string;
      guestPhone: string;
      guestEmail?: string;
      roomId: string;
      checkIn: string;
      checkOut: string;
      guestsSummary: string;
      discountOrExtra: number;
      advancePayment: number;
      notes?: string;
      status?: BookingStatus;
    }): ActionResult => {
      if (!input.guestName.trim() || !input.guestPhone.trim()) {
        return { ok: false, error: 'Guest name and phone number are required.' };
      }
      const check = isRoomBookableForRange(input.roomId, input.checkIn, input.checkOut);
      if (!check.bookable) {
        return { ok: false, error: check.reason };
      }
      const room = state.rooms.find((r) => r.id === input.roomId)!;
      const nights = calcNights(input.checkIn, input.checkOut);
      const totalAmount = Math.max(0, nights * room.pricePerNight + input.discountOrExtra);
      const paidAmount = Math.max(0, Math.min(totalAmount, input.advancePayment));
      const bookingId = nextEntityId('BK', state.bookings);
      const bookingStatus: BookingStatus = input.status ?? 'Confirmed';

      const newBooking: RoomBooking = {
        id: bookingId,
        guestName: input.guestName.trim(),
        guestPhone: input.guestPhone.trim(),
        guestEmail: input.guestEmail?.trim(),
        roomId: room.id,
        roomNumber: room.number,
        roomLabel: `${room.type === 'Family Room' ? 'Family' : room.type} ${room.number}`,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        guestsSummary: input.guestsSummary,
        ratePerNight: room.pricePerNight,
        discountOrExtra: input.discountOrExtra,
        totalAmount,
        paidAmount,
        status: bookingStatus,
        notes: input.notes,
        createdAt: new Date().toISOString(),
      };

      const nextRoomStatus: RoomStatus =
        bookingStatus === 'Checked In'
          ? 'Occupied'
          : bookingStatus === 'Confirmed' && room.status === 'Available'
            ? 'Reserved'
            : room.status;

      const newPayments: PaymentRecord[] =
        paidAmount > 0
          ? [
              {
                id: nextEntityId('PAY', state.payments),
                referenceId: bookingId,
                guestName: newBooking.guestName,
                category: 'Deposit',
                method: 'Card',
                amount: paidAmount,
                status: 'Completed',
                timestamp: 'Just now',
              },
            ]
          : [];

      const existingCustomer = state.customers.find(
        (c) =>
          c.phone === newBooking.guestPhone ||
          c.name.toLowerCase() === newBooking.guestName.toLowerCase()
      );

      setState((prev) => ({
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        rooms: prev.rooms.map((r) => (r.id === room.id ? { ...r, status: nextRoomStatus } : r)),
        payments: [...newPayments, ...prev.payments],
        customers: existingCustomer
          ? prev.customers.map((c) =>
              c.id === existingCustomer.id
                ? {
                    ...c,
                    totalStays: c.totalStays + 1,
                    lifetimeSpend: c.lifetimeSpend + paidAmount,
                    lastVisit: input.checkIn,
                  }
                : c
            )
          : [
              {
                id: `cus-${Date.now()}`,
                name: newBooking.guestName,
                phone: newBooking.guestPhone,
                email: newBooking.guestEmail || 'guest@aureliagrand.com',
                tier: 'Standard',
                totalStays: 1,
                lifetimeSpend: paidAmount,
                lastVisit: input.checkIn,
                notes: input.notes || 'Registered via Front Desk booking.',
              },
              ...prev.customers,
            ],
      }));

      notify(`Booking ${bookingId} created for ${newBooking.guestName}.`);
      return { ok: true };
    },
    [isRoomBookableForRange, state.rooms, state.bookings, state.payments, state.customers, notify]
  );

  const updateBooking = useCallback(
    (id: string, patch: Partial<RoomBooking>): ActionResult => {
      const existing = state.bookings.find((b) => b.id === id);
      if (!existing) return { ok: false, error: 'Booking not found.' };
      const checkIn = patch.checkIn ?? existing.checkIn;
      const checkOut = patch.checkOut ?? existing.checkOut;
      const roomId = patch.roomId ?? existing.roomId;
      if (patch.checkIn || patch.checkOut || patch.roomId) {
        const check = isRoomBookableForRange(roomId, checkIn, checkOut, id);
        if (!check.bookable) return { ok: false, error: check.reason };
      }
      const room = state.rooms.find((r) => r.id === roomId)!;
      const nights = calcNights(checkIn, checkOut);
      const discountOrExtra = patch.discountOrExtra ?? existing.discountOrExtra;
      const totalAmount = Math.max(0, nights * room.pricePerNight + discountOrExtra);

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === id
            ? {
                ...b,
                ...patch,
                roomId: room.id,
                roomNumber: room.number,
                roomLabel: `${room.type === 'Family Room' ? 'Family' : room.type} ${room.number}`,
                ratePerNight: room.pricePerNight,
                totalAmount,
              }
            : b
        ),
      }));
      notify(`Booking ${id} updated.`);
      return { ok: true };
    },
    [state.bookings, state.rooms, isRoomBookableForRange, notify]
  );

  const updateBookingStatus = useCallback(
    (id: string, status: BookingStatus) => {
      const booking = state.bookings.find((b) => b.id === id);
      if (!booking) return;

      setState((prev) => {
        let nextRoomStatus: RoomStatus | null = null;
        if (status === 'Checked In') nextRoomStatus = 'Occupied';
        else if (status === 'Checked Out') nextRoomStatus = 'Cleaning';
        else if (status === 'Cancelled') nextRoomStatus = 'Available';
        else if (status === 'Confirmed') nextRoomStatus = 'Reserved';

        const newHkTask: HousekeepingTask[] =
          status === 'Checked Out'
            ? [
                {
                  id: nextEntityId('HK', prev.housekeeping),
                  roomNumber: booking.roomNumber,
                  roomType:
                    prev.rooms.find((r) => r.id === booking.roomId)?.type ?? 'Standard',
                  assignee: 'Maria Lopez',
                  priority: 'Turnaround',
                  status: 'Dirty',
                  notes: `Turnaround clean after ${booking.guestName} (${booking.id}) check-out.`,
                  updatedAt: 'Just now',
                },
                ...prev.housekeeping,
              ]
            : [];

        return {
          ...prev,
          bookings: prev.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
          rooms:
            nextRoomStatus !== null
              ? prev.rooms.map((r) =>
                  r.id === booking.roomId && r.status !== 'Maintenance'
                    ? { ...r, status: nextRoomStatus }
                    : r
                )
              : prev.rooms,
          housekeeping: [...newHkTask, ...prev.housekeeping],
        };
      });
      notify(`${booking.id} status changed to ${status}.`);
    },
    [state.bookings, notify]
  );

  const recordBookingPayment = useCallback(
    (bookingId: string, amount: number, method: PaymentRecord['method']) => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking || amount <= 0) return;

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? { ...b, paidAmount: Math.min(b.totalAmount, b.paidAmount + amount) }
            : b
        ),
        payments: [
          {
            id: nextEntityId('PAY', prev.payments),
            referenceId: bookingId,
            guestName: booking.guestName,
            category: 'Room Booking',
            method,
            amount,
            status: 'Completed',
            timestamp: 'Just now',
          },
          ...prev.payments,
        ],
      }));
      notify(`Payment of $${amount.toFixed(2)} recorded for ${bookingId}.`);
    },
    [state.bookings, notify]
  );

  const addFoodItem = useCallback(
    (item: Omit<FoodItem, 'id' | 'sold'>) => {
      const newItem: FoodItem = {
        ...item,
        id: `fb-${Date.now()}`,
        sold: 0,
        imageUrl: item.imageUrl || DESIGN_IMAGES.foodSignature,
      };
      setState((prev) => ({
        ...prev,
        foodItems: [newItem, ...prev.foodItems],
        stockMovements: [
          {
            id: `sm-${Date.now()}`,
            foodItemId: newItem.id,
            foodItemName: newItem.name,
            title: 'New Menu Item Added',
            subtitle: `${newItem.name} • Initial stock ${newItem.stock} ${newItem.unit}`,
            delta: newItem.stock,
            timestamp: 'Just now',
          },
          ...prev.stockMovements,
        ],
      }));
      notify(`${item.name} added to Food & Beverage catalog.`);
    },
    [notify]
  );

  const updateFoodItem = useCallback(
    (id: string, patch: Partial<FoodItem>) => {
      setState((prev) => ({
        ...prev,
        foodItems: prev.foodItems.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      }));
      notify('Menu item updated.');
    },
    [notify]
  );

  const adjustFoodStock = useCallback(
    (id: string, delta: number, reason: string) => {
      const item = state.foodItems.find((f) => f.id === id);
      if (!item || delta === 0) return;

      setState((prev) => ({
        ...prev,
        foodItems: prev.foodItems.map((f) =>
          f.id === id ? { ...f, stock: Math.max(0, f.stock + delta) } : f
        ),
        stockMovements: [
          {
            id: `sm-${Date.now()}`,
            foodItemId: id,
            foodItemName: item.name,
            title: delta > 0 ? 'Kitchen Stock Restocked' : 'Manual Stock Deduction',
            subtitle: `${item.name} • ${reason}`,
            delta,
            timestamp: 'Just now',
          },
          ...prev.stockMovements,
        ],
      }));
      notify(`Updated ${item.name} stock (${delta > 0 ? `+${delta}` : delta}).`);
    },
    [state.foodItems, notify]
  );

  const createFoodOrder = useCallback(
    (input: {
      roomNumber: string;
      guestName: string;
      items: { foodItemId: string; qty: number }[];
      chargedToRoom: boolean;
    }): ActionResult => {
      if (!input.items.length) return { ok: false, error: 'Select at least one menu item.' };
      for (const reqItem of input.items) {
        const found = state.foodItems.find((f) => f.id === reqItem.foodItemId);
        if (!found) return { ok: false, error: 'Menu item not found.' };
        if (found.stock < reqItem.qty) {
          return { ok: false, error: `Insufficient stock for ${found.name} (${found.stock} left).` };
        }
      }

      const orderItems = input.items.map((reqItem) => {
        const found = state.foodItems.find((f) => f.id === reqItem.foodItemId)!;
        return {
          foodItemId: found.id,
          name: found.name,
          qty: reqItem.qty,
          unitPrice: found.price,
        };
      });
      const totalAmount = orderItems.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
      const orderId = nextEntityId('FO', state.foodOrders);

      const newOrder: FoodOrder = {
        id: orderId,
        roomNumber: input.roomNumber,
        guestName: input.guestName,
        items: orderItems,
        totalAmount,
        status: 'Preparing',
        createdAt: '2026-12-16 11:30',
        chargedToRoom: input.chargedToRoom,
      };

      const movements: StockMovement[] = orderItems.map((oi, idx) => ({
        id: `sm-${Date.now()}-${idx}`,
        foodItemId: oi.foodItemId,
        foodItemName: oi.name,
        title: `Order #${orderId} Deducted`,
        subtitle: `${oi.qty}x ${oi.name} • ${input.roomNumber}`,
        delta: -oi.qty,
        timestamp: 'Just now',
      }));

      setState((prev) => ({
        ...prev,
        foodOrders: [newOrder, ...prev.foodOrders],
        foodItems: prev.foodItems.map((f) => {
          const ordered = orderItems.find((oi) => oi.foodItemId === f.id);
          if (!ordered) return f;
          return {
            ...f,
            stock: Math.max(0, f.stock - ordered.qty),
            sold: f.sold + ordered.qty,
          };
        }),
        stockMovements: [...movements, ...prev.stockMovements],
        payments: input.chargedToRoom
          ? [
              {
                id: nextEntityId('PAY', prev.payments),
                referenceId: orderId,
                guestName: input.guestName,
                category: 'Food & Beverage',
                method: 'Room Folio',
                amount: totalAmount,
                status: 'Completed',
                timestamp: 'Just now',
              },
              ...prev.payments,
            ]
          : prev.payments,
      }));
      notify(`Food order ${orderId} created and inventory deducted.`);
      return { ok: true };
    },
    [state.foodItems, state.foodOrders, notify]
  );

  const updateFoodOrderStatus = useCallback(
    (orderId: string, nextStatus: FoodOrderStatus) => {
      const order = state.foodOrders.find((o) => o.id === orderId);
      if (!order || order.status === nextStatus) return;

      const restoringStock = nextStatus === 'Cancelled' && order.status !== 'Cancelled';
      setState((prev) => ({
        ...prev,
        foodOrders: prev.foodOrders.map((o) =>
          o.id === orderId ? { ...o, status: nextStatus } : o
        ),
        foodItems: restoringStock
          ? prev.foodItems.map((f) => {
              const ordered = order.items.find((oi) => oi.foodItemId === f.id);
              if (!ordered) return f;
              return { ...f, stock: f.stock + ordered.qty, sold: Math.max(0, f.sold - ordered.qty) };
            })
          : prev.foodItems,
        stockMovements: restoringStock
          ? [
              ...order.items.map((oi, idx) => ({
                id: `sm-${Date.now()}-${idx}`,
                foodItemId: oi.foodItemId,
                foodItemName: oi.name,
                title: `Order #${orderId} Cancelled`,
                subtitle: `Stock restored • ${oi.name}`,
                delta: oi.qty,
                timestamp: 'Just now',
              })),
              ...prev.stockMovements,
            ]
          : prev.stockMovements,
      }));
      notify(`Order ${orderId} updated to ${nextStatus}.`);
    },
    [state.foodOrders, notify]
  );

  const addVehicle = useCallback(
    (vehicle: Omit<Vehicle, 'id'>) => {
      setState((prev) => ({
        ...prev,
        vehicles: [
          {
            ...vehicle,
            id: `vh-${Date.now()}`,
            imageUrl: vehicle.imageUrl || DESIGN_IMAGES.vehicleSedan,
          },
          ...prev.vehicles,
        ],
      }));
      notify(`${vehicle.model} added to private fleet.`);
    },
    [notify]
  );

  const updateVehicleStatus = useCallback(
    (id: string, status: VehicleStatus) => {
      setState((prev) => ({
        ...prev,
        vehicles: prev.vehicles.map((v) => (v.id === id ? { ...v, status } : v)),
      }));
      notify('Vehicle status updated.');
    },
    [notify]
  );

  const createVehicleBooking = useCallback(
    (input: {
      vehicleId: string;
      guestName: string;
      guestPhone: string;
      pickupLocation: string;
      startDate: string;
      endDate: string;
      driverName: string;
    }): ActionResult => {
      const vehicle = state.vehicles.find((v) => v.id === input.vehicleId);
      if (!vehicle) return { ok: false, error: 'Vehicle not found.' };
      if (vehicle.status === 'Service') {
        return { ok: false, error: `${vehicle.model} is currently in scheduled service.` };
      }
      if (input.endDate < input.startDate) {
        return { ok: false, error: 'End date cannot be before start date.' };
      }
      const days = Math.max(
        1,
        Math.round(
          (new Date(input.endDate + 'T00:00:00').getTime() -
            new Date(input.startDate + 'T00:00:00').getTime()) /
            (1000 * 60 * 60 * 24)
        ) + 1
      );
      const totalAmount = days * vehicle.ratePerDay;
      const vbId = nextEntityId('VB', state.vehicleBookings);

      setState((prev) => ({
        ...prev,
        vehicleBookings: [
          {
            id: vbId,
            vehicleId: vehicle.id,
            vehicleModel: vehicle.model,
            guestName: input.guestName,
            guestPhone: input.guestPhone,
            pickupLocation: input.pickupLocation,
            startDate: input.startDate,
            endDate: input.endDate,
            totalAmount,
            status: 'Confirmed',
            driverName: input.driverName,
          },
          ...prev.vehicleBookings,
        ],
        vehicles: prev.vehicles.map((v) =>
          v.id === vehicle.id ? { ...v, status: 'Booked' } : v
        ),
        payments: [
          {
            id: nextEntityId('PAY', prev.payments),
            referenceId: vbId,
            guestName: input.guestName,
            category: 'Vehicle Rental',
            method: 'Room Folio',
            amount: totalAmount,
            status: 'Completed',
            timestamp: 'Just now',
          },
          ...prev.payments,
        ],
      }));
      notify(`Chauffeur dispatch ${vbId} scheduled.`);
      return { ok: true };
    },
    [state.vehicles, state.vehicleBookings, notify]
  );

  const updateVehicleBookingStatus = useCallback(
    (id: string, status: VehicleBooking['status']) => {
      const vb = state.vehicleBookings.find((v) => v.id === id);
      if (!vb) return;
      setState((prev) => ({
        ...prev,
        vehicleBookings: prev.vehicleBookings.map((v) =>
          v.id === id ? { ...v, status } : v
        ),
        vehicles:
          status === 'Completed' || status === 'Cancelled'
            ? prev.vehicles.map((vh) =>
                vh.id === vb.vehicleId && vh.status === 'Booked'
                  ? { ...vh, status: 'Available' }
                  : vh
              )
            : prev.vehicles,
      }));
      notify(`Vehicle booking ${id} marked ${status}.`);
    },
    [state.vehicleBookings, notify]
  );

  const addCustomer = useCallback(
    (customer: Omit<Customer, 'id'>) => {
      setState((prev) => ({
        ...prev,
        customers: [{ ...customer, id: `cus-${Date.now()}` }, ...prev.customers],
      }));
      notify(`Guest profile added for ${customer.name}.`);
    },
    [notify]
  );

  const updateCustomer = useCallback(
    (id: string, patch: Partial<Customer>) => {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
      notify('Guest profile updated.');
    },
    [notify]
  );

  const addPayment = useCallback(
    (payment: Omit<PaymentRecord, 'id' | 'timestamp'>) => {
      setState((prev) => ({
        ...prev,
        payments: [
          {
            ...payment,
            id: nextEntityId('PAY', prev.payments),
            timestamp: 'Just now',
          },
          ...prev.payments,
        ],
      }));
      notify(`Payment of $${payment.amount.toFixed(2)} logged.`);
    },
    [notify]
  );

  const addExpense = useCallback(
    (expense: Omit<ExpenseRecord, 'id'>) => {
      setState((prev) => ({
        ...prev,
        expenses: [
          { ...expense, id: nextEntityId('EXP', prev.expenses) },
          ...prev.expenses,
        ],
      }));
      notify(`Expense "${expense.title}" recorded.`);
    },
    [notify]
  );

  const updateHousekeepingStatus = useCallback(
    (id: string, status: HousekeepingStatus) => {
      const task = state.housekeeping.find((h) => h.id === id);
      if (!task) return;
      setState((prev) => ({
        ...prev,
        housekeeping: prev.housekeeping.map((h) =>
          h.id === id ? { ...h, status, updatedAt: 'Just now' } : h
        ),
        rooms:
          status === 'Ready'
            ? prev.rooms.map((r) =>
                r.number === task.roomNumber && r.status === 'Cleaning'
                  ? { ...r, status: 'Available' }
                  : r
              )
            : status === 'Cleaning'
              ? prev.rooms.map((r) =>
                  r.number === task.roomNumber && r.status === 'Available'
                    ? { ...r, status: 'Cleaning' }
                    : r
                )
              : prev.rooms,
      }));
      notify(`Room ${task.roomNumber} housekeeping marked ${status}.`);
    },
    [state.housekeeping, notify]
  );

  const addHousekeepingTask = useCallback(
    (task: Omit<HousekeepingTask, 'id' | 'updatedAt'>) => {
      setState((prev) => ({
        ...prev,
        housekeeping: [
          {
            ...task,
            id: nextEntityId('HK', prev.housekeeping),
            updatedAt: 'Just now',
          },
          ...prev.housekeeping,
        ],
      }));
      notify(`Housekeeping task assigned for Room ${task.roomNumber}.`);
    },
    [notify]
  );

  const addMaintenanceTicket = useCallback(
    (ticket: Omit<MaintenanceTicket, 'id' | 'createdAt'>) => {
      setState((prev) => ({
        ...prev,
        maintenance: [
          {
            ...ticket,
            id: nextEntityId('MT', prev.maintenance),
            createdAt: '2026-12-16',
          },
          ...prev.maintenance,
        ],
        rooms: ticket.blocksBooking
          ? prev.rooms.map((r) =>
              r.number === ticket.roomNumber
                ? { ...r, status: 'Maintenance', maintenanceNote: ticket.issue }
                : r
            )
          : prev.rooms,
      }));
      notify(`Maintenance ticket created for Room ${ticket.roomNumber}.`);
    },
    [notify]
  );

  const updateMaintenanceStatus = useCallback(
    (id: string, status: MaintenanceStatus) => {
      const ticket = state.maintenance.find((m) => m.id === id);
      if (!ticket) return;
      setState((prev) => ({
        ...prev,
        maintenance: prev.maintenance.map((m) => (m.id === id ? { ...m, status } : m)),
        rooms:
          status === 'Resolved' && ticket.blocksBooking
            ? prev.rooms.map((r) =>
                r.number === ticket.roomNumber && r.status === 'Maintenance'
                  ? { ...r, status: 'Available', maintenanceNote: undefined }
                  : r
              )
            : prev.rooms,
      }));
      notify(`Ticket ${id} marked ${status}.`);
    },
    [state.maintenance, notify]
  );

  const addGalleryItem = useCallback(
    (item: Omit<GalleryItem, 'id'>) => {
      setState((prev) => ({
        ...prev,
        gallery: [{ ...item, id: `gal-${Date.now()}` }, ...prev.gallery],
      }));
      notify('Gallery photo added.');
    },
    [notify]
  );

  const toggleGalleryVisibility = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        gallery: prev.gallery.map((g) => (g.id === id ? { ...g, visible: !g.visible } : g)),
      }));
      notify('Gallery visibility updated.');
    },
    [notify]
  );

  const deleteGalleryItem = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        gallery: prev.gallery.filter((g) => g.id !== id),
      }));
      notify('Gallery item removed.');
    },
    [notify]
  );

  const updateWebsiteSettings = useCallback(
    (patch: Partial<WebsiteSettings>) => {
      setState((prev) => ({
        ...prev,
        website: { ...prev.website, ...patch },
      }));
      notify('Website & property settings published.');
    },
    [notify]
  );

  const submitInquiry = useCallback(
    (inquiry: Omit<ConciergeInquiry, 'id' | 'createdAt' | 'resolved'>) => {
      setState((prev) => ({
        ...prev,
        inquiries: [
          {
            ...inquiry,
            id: nextEntityId('INQ', prev.inquiries),
            createdAt: 'Just now',
            resolved: false,
          },
          ...prev.inquiries,
        ],
      }));
      notify('Concierge inquiry sent to our 24/7 front desk.');
    },
    [notify]
  );

  const resolveInquiry = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        inquiries: prev.inquiries.map((inq) =>
          inq.id === id ? { ...inq, resolved: true } : inq
        ),
      }));
      notify('Inquiry marked resolved.');
    },
    [notify]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    setState({
      rooms: INITIAL_ROOMS,
      bookings: INITIAL_BOOKINGS,
      foodItems: INITIAL_FOOD_ITEMS,
      stockMovements: INITIAL_STOCK_MOVEMENTS,
      foodOrders: INITIAL_FOOD_ORDERS,
      vehicles: INITIAL_VEHICLES,
      vehicleBookings: INITIAL_VEHICLE_BOOKINGS,
      customers: INITIAL_CUSTOMERS,
      payments: INITIAL_PAYMENTS,
      expenses: INITIAL_EXPENSES,
      housekeeping: INITIAL_HOUSEKEEPING,
      maintenance: INITIAL_MAINTENANCE,
      gallery: INITIAL_GALLERY,
      website: INITIAL_WEBSITE_SETTINGS,
      inquiries: INITIAL_INQUIRIES,
    });
    notify('All hotel inventory and ledger data restored to defaults.');
  }, [notify]);

  return (
    <HotelContext.Provider
      value={{
        ...state,
        toastMessage,
        notify,
        addRoom,
        updateRoom,
        archiveRoom,
        isRoomBookableForRange,
        createBooking,
        updateBooking,
        updateBookingStatus,
        recordBookingPayment,
        addFoodItem,
        updateFoodItem,
        adjustFoodStock,
        createFoodOrder,
        updateFoodOrderStatus,
        addVehicle,
        updateVehicleStatus,
        createVehicleBooking,
        updateVehicleBookingStatus,
        addCustomer,
        updateCustomer,
        addPayment,
        addExpense,
        updateHousekeepingStatus,
        addHousekeepingTask,
        addMaintenanceTicket,
        updateMaintenanceStatus,
        addGalleryItem,
        toggleGalleryVisibility,
        deleteGalleryItem,
        updateWebsiteSettings,
        submitInquiry,
        resolveInquiry,
        resetDemoData,
      }}
    >
      {children}
    </HotelContext.Provider>
  );
};

export function useHotel(): HotelContextValue {
  const ctx = useContext(HotelContext);
  if (!ctx) throw new Error('useHotel must be used inside HotelProvider');
  return ctx;
}
