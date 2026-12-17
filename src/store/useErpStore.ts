import { useCallback, useEffect, useMemo, useState } from 'react';
import { createInitialState, OVERVIEW_BASELINES } from '../data/seed';
import type {
  AuditLogEntry,
  Booking,
  BookingStatus,
  CarTransfer,
  ErpState,
  FnbOrderStatus,
  Guest,
  GuestTier,
  HousekeepingState,
  HousekeepingTaskStatus,
  InventoryItem,
  Invoice,
  ModuleId,
  NotificationItem,
  PaymentStatus,
  PriorityLevel,
  PropertyId,
  PropertyOverviewBaseline,
  PropertySettings,
  RoomCategory,
  RoomOperationalStatus,
  RoomServiceStatus,
  StaffDutyStatus,
  StaffMember,
  ToastMessage,
  TransferStatus,
} from '../types/erp';
import { diffNights, formatCurrency, formatCurrentTime } from '../utils/format';

const STORAGE_KEY = 'grandview_erp_state_v1';
const SEED_SNAPSHOT = createInitialState();

function loadInitialState(): ErpState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<ErpState>;
    if (!parsed || !Array.isArray(parsed.bookings) || !Array.isArray(parsed.rooms) || !parsed.settings) {
      return createInitialState();
    }
    return {
      ...createInitialState(),
      ...parsed,
    };
  } catch {
    return createInitialState();
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function appendAudit(
  logs: AuditLogEntry[],
  propertyId: PropertyId,
  module: string,
  action: string,
  record: string,
  user = 'A. Mercer',
): AuditLogEntry[] {
  const entry: AuditLogEntry = {
    id: makeId('aud'),
    propertyId,
    timestamp: formatCurrentTime(),
    user,
    module,
    action,
    record,
  };
  return [entry, ...logs].slice(0, 120);
}

function appendNotification(
  list: NotificationItem[],
  propertyId: PropertyId,
  moduleLabel: string,
  targetModule: ModuleId,
  message: string,
  severity: NotificationItem['severity'] = 'Info',
): NotificationItem[] {
  const item: NotificationItem = {
    id: makeId('nt'),
    propertyId,
    time: 'Just now',
    moduleLabel,
    targetModule,
    message,
    severity,
    read: false,
  };
  return [item, ...list].slice(0, 60);
}

export interface CreateBookingInput {
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  roomNumber: string;
  roomCategory: RoomCategory;
  nightlyRate: number;
  checkIn: string;
  checkOut: string;
  guestsCount?: number;
  paymentStatus: PaymentStatus;
  source?: Booking['source'];
  notes?: string;
  requireOtp?: boolean;
}

export function useErpStore() {
  const [state, setState] = useState<ErpState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted preview modes.
    }
  }, [state]);

  const pushToast = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setActiveProperty = useCallback(
    (propertyId: PropertyId) => {
      setState((prev) => ({ ...prev, activeProperty: propertyId }));
    },
    [],
  );

  // Scoped views for active property
  const scoped = useMemo(() => {
    const p = state.activeProperty;
    return {
      bookings: state.bookings.filter((b) => b.propertyId === p),
      rooms: state.rooms.filter((r) => r.propertyId === p),
      guests: state.guests.filter((g) => g.propertyId === p),
      fnbOrders: state.fnbOrders.filter((o) => o.propertyId === p),
      roomServices: state.roomServices.filter((r) => r.propertyId === p),
      carTransfers: state.carTransfers.filter((c) => c.propertyId === p),
      housekeepingTasks: state.housekeepingTasks.filter((h) => h.propertyId === p),
      invoices: state.invoices.filter((i) => i.propertyId === p),
      staff: state.staff.filter((s) => s.propertyId === p),
      inventory: state.inventory.filter((i) => i.propertyId === p),
      notifications: state.notifications.filter((n) => n.propertyId === p),
      auditLogs: state.auditLogs.filter((a) => a.propertyId === p),
      settings: state.settings[p],
    };
  }, [state]);

  // Delta-adjusted KPIs so initial load matches Stitch baseline exactly and live mutations update every card.
  const kpis: PropertyOverviewBaseline & { unreadNotifications: number } = useMemo(() => {
    const p = state.activeProperty;
    const base = OVERVIEW_BASELINES[p];

    const seedRooms = SEED_SNAPSHOT.rooms.filter((r) => r.propertyId === p);
    const seedBookings = SEED_SNAPSHOT.bookings.filter((b) => b.propertyId === p);
    const seedInvoices = SEED_SNAPSHOT.invoices.filter((i) => i.propertyId === p);
    const seedRequests = SEED_SNAPSHOT.roomServices.filter((r) => r.propertyId === p);
    const seedHk = SEED_SNAPSHOT.housekeepingTasks.filter((h) => h.propertyId === p);

    const countRooms = (list: typeof seedRooms, st: RoomOperationalStatus[]) =>
      list.filter((r) => st.includes(r.status)).length;

    const availDelta = countRooms(scoped.rooms, ['Available']) - countRooms(seedRooms, ['Available']);
    const occDelta = countRooms(scoped.rooms, ['Occupied']) - countRooms(seedRooms, ['Occupied']);
    const resDelta = countRooms(scoped.rooms, ['Reserved']) - countRooms(seedRooms, ['Reserved']);
    const maintDelta =
      countRooms(scoped.rooms, ['Cleaning / Insp.', 'Maintenance']) -
      countRooms(seedRooms, ['Cleaning / Insp.', 'Maintenance']);

    const countBookings = (list: typeof seedBookings, st: BookingStatus[]) =>
      list.filter((b) => st.includes(b.status)).length;

    const pendingBkDelta =
      countBookings(scoped.bookings, ['Pending OTP']) - countBookings(seedBookings, ['Pending OTP']);
    const checkedInDelta =
      countBookings(scoped.bookings, ['Checked In']) - countBookings(seedBookings, ['Checked In']);
    const checkedOutDelta =
      countBookings(scoped.bookings, ['Checked Out']) - countBookings(seedBookings, ['Checked Out']);
    const upcomingDelta =
      countBookings(scoped.bookings, ['Confirmed', 'Pending OTP']) -
      countBookings(seedBookings, ['Confirmed', 'Pending OTP']);

    const paidSum = (list: Invoice[]) => list.reduce((sum, inv) => sum + inv.paidAmount, 0);
    const pendingSum = (list: Invoice[]) =>
      list.reduce((sum, inv) => (inv.status === 'Refunded' ? sum : sum + Math.max(0, inv.amount - inv.paidAmount)), 0);

    const revDelta = paidSum(scoped.invoices) - paidSum(seedInvoices);
    const pendPayDelta = pendingSum(scoped.invoices) - pendingSum(seedInvoices);

    const openReqDelta =
      scoped.roomServices.filter((r) => r.status !== 'Completed').length -
      seedRequests.filter((r) => r.status !== 'Completed').length +
      (scoped.housekeepingTasks.filter((h) => h.status !== 'Approved').length -
        seedHk.filter((h) => h.status !== 'Approved').length);

    return {
      ...base,
      available: Math.max(0, base.available + availDelta),
      occupied: Math.max(0, base.occupied + occDelta),
      reserved: Math.max(0, base.reserved + resDelta),
      maintenance: Math.max(0, base.maintenance + maintDelta),
      checkInsToday: Math.max(0, base.checkInsToday + checkedInDelta),
      checkOutsToday: Math.max(0, base.checkOutsToday + checkedOutDelta),
      upcomingReservations: Math.max(0, base.upcomingReservations + upcomingDelta),
      monthlyRevenue: Math.max(0, Math.round(base.monthlyRevenue + revDelta)),
      pendingBookings: Math.max(0, base.pendingBookings + pendingBkDelta),
      pendingRequests: Math.max(0, base.pendingRequests + openReqDelta),
      pendingPaymentsAmount: Math.max(0, Math.round(base.pendingPaymentsAmount + pendPayDelta)),
      unreadNotifications: scoped.notifications.filter((n) => !n.read).length,
    };
  }, [scoped, state.activeProperty]);

  const createBooking = useCallback(
    (input: CreateBookingInput): Booking => {
      const nights = diffNights(input.checkIn, input.checkOut);
      const amount = nights * input.nightlyRate;
      const propertyId = state.activeProperty;
      const nextNum = state.bookingCounter;
      const ref = `RES-2026-${String(nextNum).padStart(4, '0')}`;
      const status: BookingStatus = input.requireOtp ? 'Pending OTP' : 'Confirmed';
      const paidAmount =
        input.paymentStatus === 'Paid in Full'
          ? amount
          : input.paymentStatus === 'Advance Paid'
            ? Math.min(amount, input.nightlyRate)
            : 0;
      const invoiceStatus: Invoice['status'] =
        paidAmount >= amount ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending';
      const taxRate = state.settings[propertyId].taxRatePercent / 100;
      const subtotal = Number((amount / (1 + taxRate)).toFixed(2));
      const tax = Number((amount - subtotal).toFixed(2));

      const newBooking: Booking = {
        id: makeId('bk'),
        ref,
        propertyId,
        guestName: input.guestName.trim(),
        guestPhone: input.guestPhone.trim(),
        guestEmail:
          input.guestEmail?.trim() ||
          `${input.guestName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '.')}@guestmail.com`,
        roomNumber: input.roomNumber,
        roomCategory: input.roomCategory,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        nights,
        guestsCount: input.guestsCount ?? 2,
        status,
        paymentStatus: input.paymentStatus,
        nightlyRate: input.nightlyRate,
        amount,
        source: input.source ?? 'Manual Desk',
        notes: input.notes?.trim() || undefined,
        createdAt: 'Dec 17, 2026',
      };

      setState((prev) => {
        const existingGuest = prev.guests.find(
          (g) => g.propertyId === propertyId && g.name.toLowerCase() === newBooking.guestName.toLowerCase(),
        );
        const updatedGuests: Guest[] = existingGuest
          ? prev.guests.map((g) =>
              g.id === existingGuest.id
                ? { ...g, stays: g.stays + 1, lifetimeSpend: g.lifetimeSpend + amount, lastStay: 'Dec 17, 2026' }
                : g,
            )
          : [
              {
                id: makeId('gt'),
                propertyId,
                name: newBooking.guestName,
                phone: newBooking.guestPhone,
                email: newBooking.guestEmail,
                otpStatus: input.requireOtp ? 'Pending' : 'SMS Verified',
                stays: 1,
                lifetimeSpend: amount,
                tier: 'Standard',
                preferences: input.notes?.trim() || 'No special preferences recorded yet.',
                lastStay: 'Dec 17, 2026',
              },
              ...prev.guests,
            ];

        const updatedRooms = prev.rooms.map((r) =>
          r.propertyId === propertyId && r.number === newBooking.roomNumber && r.status === 'Available'
            ? {
                ...r,
                status: 'Reserved' as RoomOperationalStatus,
                currentGuest: newBooking.guestName,
                currentBookingRef: ref,
              }
            : r,
        );

        const newInvoice: Invoice = {
          id: makeId('inv'),
          propertyId,
          invoiceCode: `INV-2026-${String(nextNum).padStart(4, '0')}`,
          bookingRef: ref,
          guestName: newBooking.guestName,
          roomNumber: newBooking.roomNumber,
          status: invoiceStatus,
          subtotal,
          tax,
          amount,
          paidAmount,
          issuedDate: 'Dec 17, 2026',
          method: paidAmount > 0 ? 'Card' : undefined,
          lineItems: [
            {
              label: `${newBooking.roomCategory} · ${nights} night${nights > 1 ? 's' : ''} (incl. occupancy tax)`,
              amount,
            },
          ],
        };

        return {
          ...prev,
          bookingCounter: prev.bookingCounter + 1,
          bookings: [newBooking, ...prev.bookings],
          guests: updatedGuests,
          rooms: updatedRooms,
          invoices: [newInvoice, ...prev.invoices],
          notifications: appendNotification(
            prev.notifications,
            propertyId,
            'Reservations',
            'reservations',
            input.requireOtp
              ? `${ref} (${newBooking.guestName}) submitted from Public Site — awaiting OTP`
              : `${ref} created for ${newBooking.guestName} (Room ${newBooking.roomNumber})`,
            input.requireOtp ? 'Warning' : 'Success',
          ),
          auditLogs: appendAudit(
            prev.auditLogs,
            propertyId,
            'Reservations',
            `Created ${status} booking (${formatCurrency(amount)})`,
            ref,
            input.source === 'Public Site' ? 'Guest Portal' : 'A. Mercer',
          ),
        };
      });

      pushToast(`Booking ${ref} saved for ${newBooking.guestName}.`, 'success');
      return newBooking;
    },
    [pushToast, state.activeProperty, state.bookingCounter, state.settings],
  );

  const updateBookingStatus = useCallback(
    (bookingId: string, nextStatus: BookingStatus) => {
      let toastText = '';
      setState((prev) => {
        const target = prev.bookings.find((b) => b.id === bookingId);
        if (!target || target.status === nextStatus) return prev;
        const p = target.propertyId;

        const updatedBookings = prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: nextStatus } : b,
        );

        let updatedRooms = prev.rooms;
        let updatedHk = prev.housekeepingTasks;
        let updatedGuests = prev.guests;
        let updatedNotifications = prev.notifications;

        if (target.status === 'Pending OTP' && nextStatus === 'Confirmed') {
          updatedGuests = prev.guests.map((g) =>
            g.propertyId === p && g.name === target.guestName && g.otpStatus === 'Pending'
              ? { ...g, otpStatus: 'SMS Verified' }
              : g,
          );
        }

        if (nextStatus === 'Checked In') {
          updatedRooms = prev.rooms.map((r) =>
            r.propertyId === p && r.number === target.roomNumber
              ? {
                  ...r,
                  status: 'Occupied',
                  currentGuest: target.guestName,
                  currentBookingRef: target.ref,
                }
              : r,
          );
        } else if (nextStatus === 'Checked Out') {
          updatedRooms = prev.rooms.map((r) =>
            r.propertyId === p && r.number === target.roomNumber
              ? {
                  ...r,
                  status: 'Cleaning / Insp.',
                  housekeeping: 'Pending',
                  currentGuest: undefined,
                  currentBookingRef: undefined,
                }
              : r,
          );
          if (prev.settings[p].autoAssignHousekeepingOnCheckout) {
            updatedHk = [
              {
                id: makeId('hk'),
                propertyId: p,
                roomNumber: target.roomNumber,
                roomCategory: target.roomCategory,
                assignee: p === 'main' ? 'R. Patel' : 'T. Nguyen',
                task: 'Checkout Deep Clean',
                priority: 'High',
                status: 'Pending',
                updatedAt: formatCurrentTime(),
              },
              ...prev.housekeepingTasks,
            ];
            updatedNotifications = appendNotification(
              updatedNotifications,
              p,
              'Housekeeping',
              'housekeeping',
              `Checkout deep clean queued automatically for Room ${target.roomNumber}`,
              'Info',
            );
          }
        } else if (nextStatus === 'Cancelled') {
          updatedRooms = prev.rooms.map((r) =>
            r.propertyId === p && r.number === target.roomNumber && r.currentBookingRef === target.ref
              ? { ...r, status: 'Available', currentGuest: undefined, currentBookingRef: undefined }
              : r,
          );
        }

        toastText = `${target.ref} updated to ${nextStatus}.`;
        return {
          ...prev,
          bookings: updatedBookings,
          rooms: updatedRooms,
          housekeepingTasks: updatedHk,
          guests: updatedGuests,
          notifications: updatedNotifications,
          auditLogs: appendAudit(
            prev.auditLogs,
            p,
            'Reservations',
            `Changed status from ${target.status} to ${nextStatus}`,
            target.ref,
          ),
        };
      });
      if (toastText) pushToast(toastText, 'success');
    },
    [pushToast],
  );

  const updateRoom = useCallback(
    (roomId: string, patch: { status?: RoomOperationalStatus; housekeeping?: HousekeepingState; notes?: string }) => {
      let roomNum = '';
      setState((prev) => {
        const target = prev.rooms.find((r) => r.id === roomId);
        if (!target) return prev;
        roomNum = target.number;
        return {
          ...prev,
          rooms: prev.rooms.map((r) => (r.id === roomId ? { ...r, ...patch } : r)),
          auditLogs: appendAudit(
            prev.auditLogs,
            target.propertyId,
            'Room Management',
            `Updated room (${[patch.status, patch.housekeeping].filter(Boolean).join(' · ') || 'notes'})`,
            `Room ${target.number}`,
          ),
        };
      });
      if (roomNum) pushToast(`Room ${roomNum} updated.`, 'info');
    },
    [pushToast],
  );

  const addGuest = useCallback(
    (input: { name: string; phone: string; email: string; tier: GuestTier; preferences: string }) => {
      const p = state.activeProperty;
      setState((prev) => ({
        ...prev,
        guests: [
          {
            id: makeId('gt'),
            propertyId: p,
            name: input.name.trim(),
            phone: input.phone.trim(),
            email: input.email.trim(),
            otpStatus: 'Pending',
            stays: 0,
            lifetimeSpend: 0,
            tier: input.tier,
            preferences: input.preferences.trim() || 'No special preferences recorded yet.',
            lastStay: 'New Profile',
          },
          ...prev.guests,
        ],
        auditLogs: appendAudit(prev.auditLogs, p, 'CRM', 'Added guest profile', input.name.trim()),
      }));
      pushToast(`Guest profile added for ${input.name.trim()}.`, 'success');
    },
    [pushToast, state.activeProperty],
  );

  const verifyGuestOtp = useCallback(
    (guestId: string, channel: 'SMS Verified' | 'WhatsApp Verified' = 'SMS Verified') => {
      setState((prev) => {
        const target = prev.guests.find((g) => g.id === guestId);
        if (!target) return prev;
        return {
          ...prev,
          guests: prev.guests.map((g) => (g.id === guestId ? { ...g, otpStatus: channel } : g)),
          auditLogs: appendAudit(prev.auditLogs, target.propertyId, 'CRM', `Marked ${channel}`, target.name),
        };
      });
      pushToast('Guest OTP verified.', 'success');
    },
    [pushToast],
  );

  const createFnbOrder = useCallback(
    (roomNumber: string, guestName: string, items: { name: string; price: number; qty: number }[]) => {
      if (items.length === 0) return;
      const p = state.activeProperty;
      const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
      const count = items.reduce((sum, item) => sum + item.qty, 0);
      const summary = items.map((i) => (i.qty > 1 ? `${i.qty}× ${i.name}` : i.name)).join(', ');
      const code = `#FNB-${state.fnbCounter}`;

      setState((prev) => {
        // Append charge to matching active invoice if one exists for the room
        const matchingInvoice = prev.invoices.find(
          (inv) => inv.propertyId === p && inv.roomNumber === roomNumber && inv.status !== 'Refunded',
        );
        const updatedInvoices = matchingInvoice
          ? prev.invoices.map((inv) => {
              if (inv.id !== matchingInvoice.id) return inv;
              const nextAmount = inv.amount + total;
              const taxRate = prev.settings[p].taxRatePercent / 100;
              const nextSub = Number((nextAmount / (1 + taxRate)).toFixed(2));
              return {
                ...inv,
                amount: nextAmount,
                subtotal: nextSub,
                tax: Number((nextAmount - nextSub).toFixed(2)),
                status: inv.paidAmount >= nextAmount ? ('Paid' as const) : ('Partial' as const),
                lineItems: [...inv.lineItems, { label: `In-Room Dining ${code}: ${summary}`, amount: total }],
              };
            })
          : prev.invoices;

        return {
          ...prev,
          fnbCounter: prev.fnbCounter + 1,
          fnbOrders: [
            {
              id: makeId('fnb'),
              propertyId: p,
              orderCode: code,
              roomNumber,
              guestName,
              itemsSummary: summary,
              itemCount: count,
              status: 'New',
              amount: total,
              orderedAt: formatCurrentTime(),
            },
            ...prev.fnbOrders,
          ],
          invoices: updatedInvoices,
          notifications: appendNotification(
            prev.notifications,
            p,
            'Kitchen',
            'fnb',
            `New order ${code} for Room ${roomNumber} (${formatCurrency(total)})`,
            'Info',
          ),
          auditLogs: appendAudit(
            prev.auditLogs,
            p,
            'Food & Beverage',
            `Created order (${formatCurrency(total)})`,
            code,
          ),
        };
      });
      pushToast(`Order ${code} sent to kitchen and posted to folio.`, 'success');
    },
    [pushToast, state.activeProperty, state.fnbCounter],
  );

  const updateFnbOrderStatus = useCallback(
    (orderId: string, status: FnbOrderStatus) => {
      setState((prev) => {
        const target = prev.fnbOrders.find((o) => o.id === orderId);
        if (!target) return prev;
        return {
          ...prev,
          fnbOrders: prev.fnbOrders.map((o) => (o.id === orderId ? { ...o, status } : o)),
          auditLogs: appendAudit(prev.auditLogs, target.propertyId, 'Food & Beverage', `Marked ${status}`, target.orderCode),
        };
      });
      pushToast(`Order status updated to ${status}.`, 'info');
    },
    [pushToast],
  );

  const toggleMenuItemAvailability = useCallback((menuId: string) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((m) => (m.id === menuId ? { ...m, available: !m.available } : m)),
    }));
  }, []);

  const createRoomService = useCallback(
    (input: { roomNumber: string; guestName: string; details: string; priority: PriorityLevel; assignee: string }) => {
      const p = state.activeProperty;
      const code = `#RS-${state.rsCounter}`;
      setState((prev) => ({
        ...prev,
        rsCounter: prev.rsCounter + 1,
        roomServices: [
          {
            id: makeId('rs'),
            propertyId: p,
            requestCode: code,
            roomNumber: input.roomNumber,
            guestName: input.guestName,
            details: input.details.trim(),
            priority: input.priority,
            assignee: input.assignee,
            status: 'Assigned',
            requestedAt: formatCurrentTime(),
          },
          ...prev.roomServices,
        ],
        auditLogs: appendAudit(prev.auditLogs, p, 'Room Services', `Logged request for Room ${input.roomNumber}`, code),
      }));
      pushToast(`Request ${code} assigned to ${input.assignee}.`, 'success');
    },
    [pushToast, state.activeProperty, state.rsCounter],
  );

  const updateRoomService = useCallback(
    (id: string, patch: { status?: RoomServiceStatus; assignee?: string }) => {
      setState((prev) => {
        const target = prev.roomServices.find((r) => r.id === id);
        if (!target) return prev;
        return {
          ...prev,
          roomServices: prev.roomServices.map((r) => (r.id === id ? { ...r, ...patch } : r)),
          auditLogs: appendAudit(
            prev.auditLogs,
            target.propertyId,
            'Room Services',
            patch.status ? `Marked ${patch.status}` : `Assigned to ${patch.assignee}`,
            target.requestCode,
          ),
        };
      });
      pushToast('Room service request updated.', 'info');
    },
    [pushToast],
  );

  const createTransfer = useCallback(
    (input: Omit<CarTransfer, 'id' | 'propertyId' | 'tripCode' | 'status'>) => {
      const p = state.activeProperty;
      const code = `#TRP-${state.tripCounter}`;
      setState((prev) => ({
        ...prev,
        tripCounter: prev.tripCounter + 1,
        carTransfers: [
          {
            ...input,
            id: makeId('trp'),
            propertyId: p,
            tripCode: code,
            status: input.driverName === 'Unassigned' ? 'Confirmed' : 'Driver Assigned',
          },
          ...prev.carTransfers,
        ],
        auditLogs: appendAudit(prev.auditLogs, p, 'Car Services', `Scheduled transfer for ${input.guestName}`, code),
      }));
      pushToast(`Transfer ${code} scheduled.`, 'success');
    },
    [pushToast, state.activeProperty, state.tripCounter],
  );

  const updateTransfer = useCallback(
    (id: string, patch: { status?: TransferStatus; driverName?: string }) => {
      setState((prev) => {
        const target = prev.carTransfers.find((t) => t.id === id);
        if (!target) return prev;
        return {
          ...prev,
          carTransfers: prev.carTransfers.map((t) => (t.id === id ? { ...t, ...patch } : t)),
          auditLogs: appendAudit(
            prev.auditLogs,
            target.propertyId,
            'Car Services',
            patch.status ? `Updated status to ${patch.status}` : `Assigned driver ${patch.driverName}`,
            target.tripCode,
          ),
        };
      });
      pushToast('Transfer updated.', 'info');
    },
    [pushToast],
  );

  const createHousekeepingTask = useCallback(
    (input: { roomNumber: string; roomCategory: RoomCategory; assignee: string; task: string; priority: PriorityLevel }) => {
      const p = state.activeProperty;
      setState((prev) => ({
        ...prev,
        housekeepingTasks: [
          {
            id: makeId('hk'),
            propertyId: p,
            roomNumber: input.roomNumber,
            roomCategory: input.roomCategory,
            assignee: input.assignee,
            task: input.task.trim(),
            priority: input.priority,
            status: 'Pending',
            updatedAt: formatCurrentTime(),
          },
          ...prev.housekeepingTasks,
        ],
        auditLogs: appendAudit(prev.auditLogs, p, 'Housekeeping', `Assigned "${input.task.trim()}" to ${input.assignee}`, `Room ${input.roomNumber}`),
      }));
      pushToast(`Housekeeping task assigned for Room ${input.roomNumber}.`, 'success');
    },
    [pushToast, state.activeProperty],
  );

  const updateHousekeepingTask = useCallback(
    (id: string, patch: { status?: HousekeepingTaskStatus; assignee?: string }) => {
      let roomReleased = '';
      setState((prev) => {
        const target = prev.housekeepingTasks.find((h) => h.id === id);
        if (!target) return prev;
        const p = target.propertyId;
        let updatedRooms = prev.rooms;

        if (patch.status === 'Approved') {
          roomReleased = target.roomNumber;
          updatedRooms = prev.rooms.map((r) =>
            r.propertyId === p && r.number === target.roomNumber
              ? {
                  ...r,
                  housekeeping: 'Approved',
                  status: r.status === 'Cleaning / Insp.' ? (r.currentBookingRef ? 'Reserved' : 'Available') : r.status,
                }
              : r,
          );
        } else if (patch.status === 'Inspection Required') {
          updatedRooms = prev.rooms.map((r) =>
            r.propertyId === p && r.number === target.roomNumber ? { ...r, housekeeping: 'Inspection Req.' } : r,
          );
        } else if (patch.status === 'In Progress') {
          updatedRooms = prev.rooms.map((r) =>
            r.propertyId === p && r.number === target.roomNumber ? { ...r, housekeeping: 'In Progress' } : r,
          );
        }

        return {
          ...prev,
          rooms: updatedRooms,
          housekeepingTasks: prev.housekeepingTasks.map((h) =>
            h.id === id ? { ...h, ...patch, updatedAt: formatCurrentTime() } : h,
          ),
          auditLogs: appendAudit(
            prev.auditLogs,
            p,
            'Housekeeping',
            patch.status ? `Marked ${patch.status}` : `Reassigned to ${patch.assignee}`,
            `Room ${target.roomNumber}`,
          ),
        };
      });
      pushToast(
        roomReleased ? `Room ${roomReleased} inspection approved and marked ready.` : 'Housekeeping task updated.',
        'success',
      );
    },
    [pushToast],
  );

  const recordInvoicePayment = useCallback(
    (invoiceId: string, method: NonNullable<Invoice['method']> = 'Card') => {
      let label = '';
      setState((prev) => {
        const target = prev.invoices.find((i) => i.id === invoiceId);
        if (!target || target.status === 'Paid') return prev;
        const remaining = Math.max(0, target.amount - target.paidAmount);
        label = `${target.invoiceCode} (${formatCurrency(remaining)})`;
        return {
          ...prev,
          invoices: prev.invoices.map((i) =>
            i.id === invoiceId ? { ...i, status: 'Paid', paidAmount: i.amount, method } : i,
          ),
          bookings: prev.bookings.map((b) =>
            b.ref === target.bookingRef ? { ...b, paymentStatus: 'Paid in Full' } : b,
          ),
          auditLogs: appendAudit(
            prev.auditLogs,
            target.propertyId,
            'Billing',
            `Recorded ${method} payment (${formatCurrency(remaining)})`,
            target.invoiceCode,
          ),
        };
      });
      if (label) pushToast(`Payment recorded for ${label}.`, 'success');
    },
    [pushToast],
  );

  const addStaffMember = useCallback(
    (input: Omit<StaffMember, 'id' | 'propertyId' | 'empCode' | 'status'>) => {
      const p = state.activeProperty;
      const code = `EMP-0${70 + state.staff.length}`;
      setState((prev) => ({
        ...prev,
        staff: [{ ...input, id: makeId('st'), propertyId: p, empCode: code, status: 'On Duty' }, ...prev.staff],
        auditLogs: appendAudit(prev.auditLogs, p, 'Staff', `Added ${input.role}`, `${code} · ${input.name}`),
      }));
      pushToast(`${input.name} added to staff directory.`, 'success');
    },
    [pushToast, state.activeProperty, state.staff.length],
  );

  const updateStaffStatus = useCallback((id: string, status: StaffDutyStatus) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === id ? { ...s, status } : s)),
    }));
  }, []);

  const adjustInventory = useCallback(
    (id: string, delta: number, isRestock = false) => {
      setState((prev) => {
        const target = prev.inventory.find((i) => i.id === id);
        if (!target) return prev;
        const nextQty = Math.max(0, target.quantity + delta);
        return {
          ...prev,
          inventory: prev.inventory.map((i) => (i.id === id ? { ...i, quantity: nextQty } : i)),
          auditLogs: isRestock
            ? appendAudit(prev.auditLogs, target.propertyId, 'Inventory', `Restocked +${delta} ${target.unit}`, target.sku)
            : prev.auditLogs,
        };
      });
      if (isRestock) pushToast('Restock order received and inventory updated.', 'success');
    },
    [pushToast],
  );

  const addInventoryItem = useCallback(
    (input: Omit<InventoryItem, 'id' | 'propertyId'>) => {
      const p = state.activeProperty;
      setState((prev) => ({
        ...prev,
        inventory: [{ ...input, id: makeId('in'), propertyId: p }, ...prev.inventory],
        auditLogs: appendAudit(prev.auditLogs, p, 'Inventory', `Added SKU (${input.quantity} ${input.unit})`, input.sku),
      }));
      pushToast(`SKU ${input.sku} added to inventory.`, 'success');
    },
    [pushToast, state.activeProperty],
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.propertyId === prev.activeProperty ? { ...n, read: true } : n,
      ),
    }));
    pushToast('All notifications marked as read.', 'info');
  }, [pushToast]);

  const updateSettings = useCallback(
    (patch: Partial<PropertySettings>) => {
      setState((prev) => {
        const p = prev.activeProperty;
        return {
          ...prev,
          settings: {
            ...prev.settings,
            [p]: { ...prev.settings[p], ...patch },
          },
          auditLogs: appendAudit(prev.auditLogs, p, 'Settings', 'Updated property configuration', prev.settings[p].propertyName),
        };
      });
      pushToast('Settings saved.', 'success');
    },
    [pushToast],
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    pushToast('Sample operational data restored.', 'info');
  }, [pushToast]);

  return {
    state,
    scoped,
    kpis,
    toasts,
    dismissToast,
    setActiveProperty,
    createBooking,
    updateBookingStatus,
    updateRoom,
    addGuest,
    verifyGuestOtp,
    createFnbOrder,
    updateFnbOrderStatus,
    toggleMenuItemAvailability,
    createRoomService,
    updateRoomService,
    createTransfer,
    updateTransfer,
    createHousekeepingTask,
    updateHousekeepingTask,
    recordInvoicePayment,
    addStaffMember,
    updateStaffStatus,
    adjustInventory,
    addInventoryItem,
    markNotificationRead,
    markAllNotificationsRead,
    updateSettings,
    resetDemoData,
    pushToast,
  };
}

export type ErpStore = ReturnType<typeof useErpStore>;
