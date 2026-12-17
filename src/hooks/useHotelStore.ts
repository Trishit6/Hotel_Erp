import { useCallback, useEffect, useMemo, useState } from 'react';
import { INITIAL_HOTEL_STATE, ROOM_CATEGORIES, ROOM_MAP, TOTAL_HOTEL_ROOMS } from '../data/hotelData';
import {
  HotelState,
  OtpChannel,
  Reservation,
  ReservationStatus,
  RoomCategoryId,
  ServiceRequest,
  ServiceStatus,
} from '../types';
import { formatCurrency, formatShortDate, parseGuestCount } from '../utils/format';

const STORAGE_KEY = 'grandview_hotel_state_v1';

const BASE_ROOM_NUMBERS: Record<RoomCategoryId, string[]> = {
  'deluxe-king': ['405', '409', '414', '502', '508', '511'],
  'executive-corner': ['604', '608', '702', '709', '804'],
  'penthouse-residence': ['PH-01', 'PH-03', 'PH-04'],
};

function loadInitialState(): HotelState {
  if (typeof window === 'undefined') return INITIAL_HOTEL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_HOTEL_STATE;
    const parsed = JSON.parse(raw) as HotelState;
    if (
      parsed &&
      parsed.guest &&
      Array.isArray(parsed.reservations) &&
      Array.isArray(parsed.serviceRequests)
    ) {
      return parsed;
    }
    return INITIAL_HOTEL_STATE;
  } catch {
    return INITIAL_HOTEL_STATE;
  }
}

function formatNowTime(): string {
  const now = new Date();
  return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export interface CreateReservationInput {
  roomCategoryId: RoomCategoryId;
  checkIn: string;
  checkOut: string;
  guestsLabel: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  specialRequests?: string;
  isPrimaryGuest?: boolean;
}

export function useHotelStore() {
  const [state, setState] = useState<HotelState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted browsers.
    }
  }, [state]);

  const initialReservationIds = useMemo(
    () => new Set(INITIAL_HOTEL_STATE.reservations.map((r) => r.id)),
    []
  );

  // Dynamically compute available count per category from base Stitch availability
  // minus newly added active reservations (and plus cancelled initial bookings).
  const availabilityByCategory = useMemo(() => {
    const counts: Record<RoomCategoryId, number> = {
      'deluxe-king': ROOM_MAP['deluxe-king'].baseAvailable,
      'executive-corner': ROOM_MAP['executive-corner'].baseAvailable,
      'penthouse-residence': ROOM_MAP['penthouse-residence'].baseAvailable,
    };

    for (const res of state.reservations) {
      const isInitial = initialReservationIds.has(res.id);
      if (!isInitial && (res.status === 'Confirmed' || res.status === 'Checked In')) {
        counts[res.roomCategoryId] = Math.max(0, counts[res.roomCategoryId] - 1);
      }
      if (isInitial && res.status === 'Cancelled') {
        const maxUnits = ROOM_MAP[res.roomCategoryId].totalUnits;
        counts[res.roomCategoryId] = Math.min(maxUnits, counts[res.roomCategoryId] + 1);
      }
    }
    return counts;
  }, [state.reservations, initialReservationIds]);

  const totalAvailableRooms = useMemo(
    () =>
      ROOM_CATEGORIES.reduce((sum, room) => sum + availabilityByCategory[room.id], 0),
    [availabilityByCategory]
  );

  const occupiedRoomsCount = Math.max(0, TOTAL_HOTEL_ROOMS - totalAvailableRooms);

  const primaryReservations = useMemo(
    () => state.reservations.filter((r) => r.isPrimaryGuest),
    [state.reservations]
  );

  const activeStay = useMemo(
    () =>
      primaryReservations.find((r) => r.id === 'RES-2026-0842' && r.status === 'Checked In') ??
      primaryReservations.find((r) => r.status === 'Checked In') ??
      primaryReservations.find((r) => r.status === 'Confirmed') ??
      primaryReservations[0],
    [primaryReservations]
  );

  const primaryServiceRequests = useMemo(() => {
    const primaryResIds = new Set(primaryReservations.map((r) => r.id));
    return state.serviceRequests.filter((sr) => primaryResIds.has(sr.reservationId));
  }, [primaryReservations, state.serviceRequests]);

  const pendingIncidentalsTotal = useMemo(() => {
    if (!activeStay) return 0;
    return state.serviceRequests
      .filter(
        (sr) =>
          sr.reservationId === activeStay.id &&
          sr.billedToIncidentals &&
          !sr.incidentalsPaid &&
          sr.status !== 'Cancelled'
      )
      .reduce((sum, sr) => sum + sr.amount, 0);
  }, [activeStay, state.serviceRequests]);

  const createReservation = useCallback((input: CreateReservationInput): Reservation => {
    const room = ROOM_MAP[input.roomCategoryId];
    let created: Reservation | null = null;

    setState((prev) => {
      const seq = String(prev.nextReservationSeq).padStart(4, '0');
      const year = input.checkIn.slice(0, 4) || '2027';
      const id = `RES-${year}-${seq}`;
      const invoiceId = `INV-${year}-${seq}`;
      const isPrimary = input.isPrimaryGuest ?? true;
      const newRes: Reservation = {
        id,
        invoiceId,
        guestName: input.guestName.trim() || prev.guest.name,
        guestEmail: input.guestEmail?.trim() || prev.guest.email,
        guestPhone: input.guestPhone.trim() || prev.guest.phone,
        isPrimaryGuest: isPrimary,
        roomCategoryId: input.roomCategoryId,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        guestsLabel: input.guestsLabel,
        guestCount: parseGuestCount(input.guestsLabel),
        nightlyRate: room.rate,
        discount: isPrimary ? 50 : 0,
        status: 'Confirmed',
        paymentStatus: 'Pending',
        otpVerified: isPrimary ? prev.guest.otpVerified : false,
        otpChannel: prev.guest.otpChannel,
        specialRequests: input.specialRequests?.trim() || undefined,
        createdAt: '2026-12-17',
      };
      created = newRes;
      return {
        ...prev,
        guest: isPrimary
          ? {
              ...prev.guest,
              name: newRes.guestName,
              phone: newRes.guestPhone,
              email: newRes.guestEmail,
            }
          : prev.guest,
        reservations: [newRes, ...prev.reservations],
        nextReservationSeq: prev.nextReservationSeq + 1,
      };
    });

    // Safe deterministic fallback snapshot for the caller (setState updater runs synchronously before render)
    return (
      created ?? {
        id: `RES-${input.checkIn.slice(0, 4) || '2027'}-${String(state.nextReservationSeq).padStart(4, '0')}`,
        invoiceId: `INV-${input.checkIn.slice(0, 4) || '2027'}-${String(state.nextReservationSeq).padStart(4, '0')}`,
        guestName: input.guestName.trim() || state.guest.name,
        guestEmail: input.guestEmail?.trim() || state.guest.email,
        guestPhone: input.guestPhone.trim() || state.guest.phone,
        isPrimaryGuest: input.isPrimaryGuest ?? true,
        roomCategoryId: input.roomCategoryId,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        guestsLabel: input.guestsLabel,
        guestCount: parseGuestCount(input.guestsLabel),
        nightlyRate: room.rate,
        discount: (input.isPrimaryGuest ?? true) ? 50 : 0,
        status: 'Confirmed',
        paymentStatus: 'Pending',
        otpVerified: state.guest.otpVerified,
        otpChannel: state.guest.otpChannel,
        specialRequests: input.specialRequests?.trim() || undefined,
        createdAt: '2026-12-17',
      }
    );
  }, [state.guest, state.nextReservationSeq]);

  const payReservation = useCallback((reservationId: string, paymentMethod: string) => {
    const todayLabel = formatShortDate('2026-12-17');
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              paymentStatus: 'Paid',
              paymentMethod,
              paidAt: todayLabel,
            }
          : r
      ),
    }));
  }, []);

  const payIncidentals = useCallback((reservationId: string) => {
    setState((prev) => ({
      ...prev,
      serviceRequests: prev.serviceRequests.map((sr) =>
        sr.reservationId === reservationId && sr.billedToIncidentals && !sr.incidentalsPaid
          ? { ...sr, incidentalsPaid: true }
          : sr
      ),
    }));
  }, []);

  const updateReservationStatus = useCallback(
    (reservationId: string, nextStatus: ReservationStatus) => {
      setState((prev) => ({
        ...prev,
        reservations: prev.reservations.map((r, idx) => {
          if (r.id !== reservationId) return r;
          let roomNumber = r.roomNumber;
          let wifiCode = r.wifiCode;
          if (nextStatus === 'Checked In' && !roomNumber) {
            const pool = BASE_ROOM_NUMBERS[r.roomCategoryId];
            roomNumber = pool[idx % pool.length];
            wifiCode = `GRAND-${roomNumber.replace(/[^0-9A-Z]/gi, '')}`;
          }
          return {
            ...r,
            status: nextStatus,
            roomNumber,
            wifiCode,
            paymentStatus:
              nextStatus === 'Cancelled' && r.paymentStatus === 'Paid'
                ? 'Refunded'
                : r.paymentStatus,
          };
        }),
      }));
    },
    []
  );

  const verifyGuestOtp = useCallback((channel: OtpChannel, phone: string, code: string) => {
    setState((prev) => ({
      ...prev,
      guest: {
        ...prev.guest,
        phone: phone.trim() || prev.guest.phone,
        otpChannel: channel,
        otpVerified: true,
        lastVerifiedCode: code,
      },
      reservations: prev.reservations.map((r) =>
        r.isPrimaryGuest ? { ...r, otpVerified: true, otpChannel: channel } : r
      ),
    }));
  }, []);

  const createDiningOrder = useCallback(
    (items: { name: string; qty: number; price: number }[], notes: string) => {
      if (!activeStay || items.length === 0) return null;
      const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);
      const itemText = items.map((i) => (i.qty > 1 ? `${i.qty}× ${i.name}` : i.name)).join(', ');
      let createdId = '';
      setState((prev) => {
        const id = `FNB-${prev.nextFnbSeq}`;
        createdId = id;
        const roomNo = activeStay.roomNumber || '402';
        const request: ServiceRequest = {
          id,
          reservationId: activeStay.id,
          guestName: prev.guest.name,
          roomNumber: roomNo,
          category: 'dining',
          title: `In-Room Dining · #${id}`,
          summary: `${itemText} · ${formatCurrency(total)}`,
          details: notes.trim() || `Deliver to Room ${roomNo}. Estimated arrival in 20–25 minutes.`,
          amount: total,
          billedToIncidentals: true,
          incidentalsPaid: false,
          status: 'Preparing',
          assignedTo: 'Harbor Kitchen',
          createdAtLabel: formatNowTime(),
        };
        return {
          ...prev,
          serviceRequests: [request, ...prev.serviceRequests],
          nextFnbSeq: prev.nextFnbSeq + 1,
        };
      });
      return createdId || `FNB-${state.nextFnbSeq}`;
    },
    [activeStay, state.nextFnbSeq]
  );

  const createHousekeepingRequest = useCallback(
    (taskLabel: string, preferredTime: string, notes: string) => {
      if (!activeStay) return null;
      let createdId = '';
      setState((prev) => {
        const id = `HSK-${prev.nextHskSeq}`;
        createdId = id;
        const roomNo = activeStay.roomNumber || '402';
        const request: ServiceRequest = {
          id,
          reservationId: activeStay.id,
          guestName: prev.guest.name,
          roomNumber: roomNo,
          category: 'housekeeping',
          title: `Housekeeping · Room ${roomNo}`,
          summary: `${taskLabel} · ${preferredTime}`,
          details: notes.trim() || `Assigned to Floor ${roomNo.charAt(0) || '4'} housekeeping desk.`,
          amount: 0,
          billedToIncidentals: false,
          incidentalsPaid: true,
          status: 'Requested',
          assignedTo: `Floor ${roomNo.charAt(0) || '4'} Team`,
          scheduledFor: preferredTime,
          createdAtLabel: formatNowTime(),
        };
        return {
          ...prev,
          serviceRequests: [request, ...prev.serviceRequests],
          nextHskSeq: prev.nextHskSeq + 1,
        };
      });
      return createdId || `HSK-${state.nextHskSeq}`;
    },
    [activeStay, state.nextHskSeq]
  );

  const createTransportRequest = useCallback(
    (
      vehicleName: string,
      rate: number,
      dateLabel: string,
      timeLabel: string,
      destination: string,
      flightNumber: string
    ) => {
      if (!activeStay) return null;
      let createdId = '';
      setState((prev) => {
        const id = `TRP-${prev.nextTrpSeq}`;
        createdId = id;
        const roomNo = activeStay.roomNumber || '402';
        const when = `${dateLabel}, ${timeLabel}`;
        const request: ServiceRequest = {
          id,
          reservationId: activeStay.id,
          guestName: prev.guest.name,
          roomNumber: roomNo,
          category: 'transport',
          title: `${vehicleName} · #${id}`,
          summary: `${when} · To ${destination}`,
          details: flightNumber.trim()
            ? `Flight ${flightNumber.trim()} synced · ${rate > 0 ? formatCurrency(rate) : 'Complimentary'}`
            : `Pickup at Main Porte-Cochère · ${rate > 0 ? formatCurrency(rate) : 'Complimentary'}`,
          amount: rate,
          billedToIncidentals: rate > 0,
          incidentalsPaid: rate === 0,
          status: 'Requested',
          scheduledFor: when,
          createdAtLabel: formatNowTime(),
        };
        return {
          ...prev,
          serviceRequests: [request, ...prev.serviceRequests],
          nextTrpSeq: prev.nextTrpSeq + 1,
        };
      });
      return createdId || `TRP-${state.nextTrpSeq}`;
    },
    [activeStay, state.nextTrpSeq]
  );

  const updateServiceStatus = useCallback(
    (serviceId: string, status: ServiceStatus, assignedTo?: string) => {
      setState((prev) => ({
        ...prev,
        serviceRequests: prev.serviceRequests.map((sr) => {
          if (sr.id !== serviceId) return sr;
          const driverName = assignedTo ?? sr.assignedTo;
          let summary = sr.summary;
          if (sr.category === 'transport' && driverName && status === 'Assigned' && !summary.includes('Driver:')) {
            summary = `${sr.scheduledFor || 'Scheduled'} · Driver: ${driverName}`;
          }
          return {
            ...sr,
            status,
            assignedTo: driverName,
            summary,
          };
        }),
      }));
    },
    []
  );

  const resetDemoData = useCallback(() => {
    setState(INITIAL_HOTEL_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  return {
    state,
    availabilityByCategory,
    totalAvailableRooms,
    occupiedRoomsCount,
    primaryReservations,
    activeStay,
    primaryServiceRequests,
    pendingIncidentalsTotal,
    createReservation,
    payReservation,
    payIncidentals,
    updateReservationStatus,
    verifyGuestOtp,
    createDiningOrder,
    createHousekeepingRequest,
    createTransportRequest,
    updateServiceStatus,
    resetDemoData,
  };
}
