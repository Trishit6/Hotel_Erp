import {
  BookingStatus,
  ConciergeInquiry,
  Customer,
  ExpenseRecord,
  FoodCategory,
  FoodItem,
  FoodOrder,
  FoodOrderStatus,
  GalleryCategory,
  GalleryItem,
  HousekeepingStatus,
  HousekeepingTask,
  MaintenanceStatus,
  MaintenanceTicket,
  PaymentRecord,
  Room,
  RoomBooking,
  RoomStatus,
  RoomType,
  StockMovement,
  Vehicle,
  VehicleBooking,
  VehicleStatus,
} from '../types/hotel';
import {
  DESIGN_IMAGES,
  INITIAL_BOOKINGS as ANCHOR_BOOKINGS,
  INITIAL_CUSTOMERS as ANCHOR_CUSTOMERS,
  INITIAL_EXPENSES as ANCHOR_EXPENSES,
  INITIAL_FOOD_ITEMS as ANCHOR_FOOD_ITEMS,
  INITIAL_FOOD_ORDERS as ANCHOR_FOOD_ORDERS,
  INITIAL_GALLERY as ANCHOR_GALLERY,
  INITIAL_HOUSEKEEPING as ANCHOR_HOUSEKEEPING,
  INITIAL_INQUIRIES as ANCHOR_INQUIRIES,
  INITIAL_MAINTENANCE as ANCHOR_MAINTENANCE,
  INITIAL_PAYMENTS as ANCHOR_PAYMENTS,
  INITIAL_ROOMS as ANCHOR_ROOMS,
  INITIAL_STOCK_MOVEMENTS as ANCHOR_STOCK_MOVEMENTS,
  INITIAL_VEHICLE_BOOKINGS as ANCHOR_VEHICLE_BOOKINGS,
  INITIAL_VEHICLES as ANCHOR_VEHICLES,
  INITIAL_WEBSITE_SETTINGS,
} from './seedData';

export { DESIGN_IMAGES } from './seedData';
export const DEMO_WEBSITE_SETTINGS = INITIAL_WEBSITE_SETTINGS;

/* ------------------------------------------------------------------ */
/* Deterministic PRNG & generic helpers                                */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261216);
const randInt = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const pick = <T,>(list: readonly T[]): T => list[Math.floor(rand() * list.length)];
const chance = (p: number) => rand() < p;
const pad2 = (n: number) => String(n).padStart(2, '0');
const round2 = (n: number) => Math.round(n * 100) / 100;

function pickDistinct<T>(list: readonly T[], count: number): T[] {
  const pool = [...list];
  const chosen: T[] = [];
  while (chosen.length < count && pool.length > 0) {
    const idx = Math.floor(rand() * pool.length);
    chosen.push(pool.splice(idx, 1)[0]);
  }
  return chosen;
}

const TODAY = '2026-12-16';

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function stampKey(date: string, hour: number, minute: number): string {
  return `${date} ${pad2(hour)}:${pad2(minute)}`;
}

function isoFromStamp(date: string, hour: number, minute: number): string {
  return `${date}T${pad2(hour)}:${pad2(minute)}:00Z`;
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function friendlyStamp(date: string, hour: number, minute: number): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const suffix = hour < 12 ? 'AM' : 'PM';
  const time = `${h12}:${pad2(minute)} ${suffix}`;
  if (date === TODAY) return `Today, ${time}`;
  if (date === addDays(TODAY, -1)) return `Yesterday, ${time}`;
  const [, m, d] = date.split('-').map(Number);
  return `${MONTH_SHORT[m - 1]} ${d}, ${time}`;
}

function friendlyFromKey(key: string): string {
  const [date, time] = key.split(' ');
  const [hour, minute] = time.split(':').map(Number);
  return friendlyStamp(date, hour, minute);
}

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
}

/* ------------------------------------------------------------------ */
/* Rooms (anchors + generated floor inventory)                         */
/* ------------------------------------------------------------------ */

const ROOM_TEMPLATES: Record<
  RoomType,
  Pick<
    Room,
    | 'name'
    | 'bedConfig'
    | 'capacityLabel'
    | 'maxAdults'
    | 'maxChildren'
    | 'areaSqm'
    | 'facilities'
    | 'pricePerNight'
    | 'imageUrl'
  >
> = {
  Standard: {
    name: 'Standard Courtyard',
    bedConfig: 'Queen Bed',
    capacityLabel: '2 Adults',
    maxAdults: 2,
    maxChildren: 0,
    areaSqm: 28,
    facilities: 'Wi-Fi, Rain Shower, Desk',
    pricePerNight: 165,
    imageUrl: DESIGN_IMAGES.roomDeluxe,
  },
  Deluxe: {
    name: 'Deluxe King',
    bedConfig: 'King Bed',
    capacityLabel: '2 Adults, 1 Child',
    maxAdults: 2,
    maxChildren: 1,
    areaSqm: 36,
    facilities: 'Balcony, Minibar, Wi-Fi',
    pricePerNight: 230,
    imageUrl: DESIGN_IMAGES.roomDeluxe,
  },
  Premium: {
    name: 'Premium Lakeview',
    bedConfig: 'King Bed',
    capacityLabel: '2 Adults, 1 Child',
    maxAdults: 2,
    maxChildren: 1,
    areaSqm: 44,
    facilities: 'Terrace, Soaking Tub, Espresso',
    pricePerNight: 310,
    imageUrl: DESIGN_IMAGES.roomSuite,
  },
  'Family Room': {
    name: 'Family Connecting',
    bedConfig: '2 Queens',
    capacityLabel: '4 Adults, 2 Children',
    maxAdults: 4,
    maxChildren: 2,
    areaSqm: 56,
    facilities: '2 Queens, Lounge, Kitchenette',
    pricePerNight: 360,
    imageUrl: DESIGN_IMAGES.roomDeluxe,
  },
  Suite: {
    name: 'Executive Suite',
    bedConfig: 'Panoramic Suite',
    capacityLabel: '4 Guests',
    maxAdults: 4,
    maxChildren: 0,
    areaSqm: 64,
    facilities: 'Parlor, Dining Nook, Butler',
    pricePerNight: 420,
    imageUrl: DESIGN_IMAGES.roomSuite,
  },
};

const EXTRA_ROOM_PLAN: Array<{ number: string; type: RoomType; floor: string }> = [
  ...['107', '108', '109', '110', '111', '112', '113', '114'].map((number) => ({
    number,
    type: 'Standard' as RoomType,
    floor: '1st Floor',
  })),
  ...['206', '209', '210', '211', '212', '213', '214', '215', '216'].map((number) => ({
    number,
    type: 'Deluxe' as RoomType,
    floor: '2nd Floor',
  })),
  ...['305', '306'].map((number) => ({
    number,
    type: 'Premium' as RoomType,
    floor: '3rd Floor',
  })),
  ...['307', '308'].map((number) => ({
    number,
    type: 'Family Room' as RoomType,
    floor: '3rd Floor',
  })),
  ...['404', '405', '406', '407', '408', '409', '410'].map((number) => ({
    number,
    type: 'Suite' as RoomType,
    floor: '4th Floor',
  })),
];

const generatedRooms: Room[] = EXTRA_ROOM_PLAN.map((spec) => ({
  id: `rm-${spec.number}`,
  number: spec.number,
  floor: spec.floor,
  type: spec.type,
  status: 'Available',
  ...ROOM_TEMPLATES[spec.type],
}));

const allRoomsBase: Room[] = [...ANCHOR_ROOMS, ...generatedRooms];

/* ------------------------------------------------------------------ */
/* Guests / CRM                                                        */
/* ------------------------------------------------------------------ */

const FIRST_NAMES = [
  'Amelia', 'Liam', 'Noah', 'Olivia', 'Ethan', 'Maya', 'Lucas', 'Isabella', 'Mateo', 'Aria',
  'Elijah', 'Zoe', 'James', 'Layla', 'Benjamin', 'Nora', 'Henry', 'Camila', 'Alexander', 'Hannah',
  'Daniel', 'Leila', 'Samuel', 'Chloe', 'Gabriel', 'Elena', 'Owen', 'Mila', 'Caleb', 'Yuki',
  'Rohan', 'Anika', 'Tomas', 'Sofia', 'Andre', 'Mei', 'Jonas', 'Fatima', 'Victor', 'Naomi',
  'Felix', 'Ivy', 'Adrian', 'Talia', 'Miles', 'Priya', 'Theo', 'Sienna', 'Rafael', 'Keiko',
];

const LAST_NAMES = [
  'Hughes', 'Bennett', 'Carter', 'Reyes', 'Sullivan', 'Kapoor', 'Nguyen', 'Walsh', 'Ortega', 'Fischer',
  'Romano', 'Delgado', 'Kim', 'Patel', 'Sinclair', 'Hayes', 'Mendez', 'Okafor', 'Larsen', 'Chen',
  'Vasquez', 'Whitaker', 'Ferreira', 'Kowalski', 'Haddad', 'Ibrahim', 'Sato', 'Lindholm', 'Marchetti', 'Adeyemi',
  'Petrova', 'Castillo', 'Bauer', 'Sharma', 'Doyle', 'Morales', 'Nakamura', 'Foster', 'Lindgren', 'Costa',
  'Novak', 'Rahman', 'Osei', 'Tran', 'Volkov', 'Weber', 'Zimmerman', 'Alvarez',
];

const EMAIL_DOMAINS = [
  'gmail.com', 'outlook.com', 'proton.me', 'northstar.co', 'meridian.io', 'atlasmail.com',
  'harborlane.com', 'willowlabs.io',
];

const GUEST_NOTES = [
  'Prefers high floor away from elevator.',
  'Allergic to feather pillows — hypoallergenic bedding requested.',
  'Celebrating anniversary; sparkling water and fruit plate on arrival.',
  'Corporate account — folio invoice sent to accounts payable.',
  'Early check-in requested when available.',
  'Vegetarian breakfast preference noted.',
  'Frequent business traveller; express checkout preferred.',
  'Requests extra bottled water daily.',
  'Prefers late checkout on Sundays.',
  'Quiet corner room preference noted in profile.',
];

const specialCustomerDrafts: Array<Omit<Customer, 'id'>> = [
  {
    name: 'Henrik Lindqvist',
    phone: '+1 (415) 555-0174',
    email: 'henrik@nordiccraft.se',
    tier: 'Returning',
    totalStays: 3,
    lifetimeSpend: 2140,
    lastVisit: '2026-12-15',
    notes: 'Prefers quiet upper-floor room and black coffee at 6:30 AM.',
  },
  {
    name: 'Nadia Al-Mansoor',
    phone: '+1 (415) 555-0633',
    email: 'nadia@almansoor.ae',
    tier: 'VIP',
    totalStays: 6,
    lifetimeSpend: 6720,
    lastVisit: '2026-12-15',
    notes: 'Suite guest; requests late checkout and private airport transfer.',
  },
  {
    name: 'D. Park',
    phone: '+1 (415) 555-0231',
    email: 'd.park@pacificventures.com',
    tier: 'Returning',
    totalStays: 3,
    lifetimeSpend: 1980,
    lastVisit: '2026-11-22',
    notes: 'Corporate rate — Pacific Ventures. Prefers twin bottles of still water.',
  },
  {
    name: 'A. Vance',
    phone: '+1 (415) 555-0289',
    email: 'a.vance@vancelaw.com',
    tier: 'VIP',
    totalStays: 8,
    lifetimeSpend: 8460,
    lastVisit: '2026-11-30',
    notes: 'Senior counsel; requires early morning checkout receipts by email.',
  },
];

const usedGuestNames = new Set<string>([
  ...ANCHOR_CUSTOMERS.map((c) => c.name),
  ...ANCHOR_BOOKINGS.map((b) => b.guestName),
  ...specialCustomerDrafts.map((c) => c.name),
]);

const generatedCustomerDrafts: Array<Omit<Customer, 'id'>> = [...specialCustomerDrafts];

let phoneCounter = 1100;
for (let i = 0; i < 72; i += 1) {
  let first = pick(FIRST_NAMES);
  let last = pick(LAST_NAMES);
  let name = `${first} ${last}`;
  let guard = 0;
  while (usedGuestNames.has(name) && guard < 200) {
    first = pick(FIRST_NAMES);
    last = pick(LAST_NAMES);
    name = `${first} ${last}`;
    guard += 1;
  }
  usedGuestNames.add(name);
  const roll = rand();
  const tier: Customer['tier'] = roll < 0.12 ? 'VIP' : roll < 0.46 ? 'Returning' : 'Standard';
  const totalStays = tier === 'VIP' ? randInt(5, 14) : tier === 'Returning' ? randInt(2, 6) : randInt(1, 2);
  phoneCounter += 1;
  const phone = `+1 (415) 555-${String(phoneCounter).padStart(4, '0')}`;
  const email = `${slugify(first)}.${slugify(last)}@${pick(EMAIL_DOMAINS)}`;
  generatedCustomerDrafts.push({
    name,
    phone,
    email,
    tier,
    totalStays,
    lifetimeSpend: totalStays * randInt(280, 740),
    lastVisit: addDays(TODAY, -randInt(0, 95)),
    notes: pick(GUEST_NOTES),
  });
}

const allCustomers: Customer[] = [
  ...ANCHOR_CUSTOMERS,
  ...generatedCustomerDrafts.map((draft, idx) => ({
    ...draft,
    id: `cus-${ANCHOR_CUSTOMERS.length + 1 + idx}`,
  })),
];

interface GuestProfile {
  name: string;
  phone: string;
  email: string;
}

const guestPool: GuestProfile[] = allCustomers.map((c) => ({
  name: c.name,
  phone: c.phone,
  email: c.email,
}));

/* ------------------------------------------------------------------ */
/* Room bookings (anchors + generated, non-overlapping)                */
/* ------------------------------------------------------------------ */

const BOOKING_NOTES = [
  'Late arrival requested after 8 PM.',
  'High floor preferred if available.',
  'Anniversary celebration — sparkling wine on arrival.',
  'Extra pillow and blanket requested.',
  'Early check-in requested around noon.',
  'Airport sedan pickup noted on reservation.',
  'Quiet room away from elevator requested.',
  'Extra towels and bath robes requested.',
];

const busyByRoom = new Map<string, Array<[string, string]>>();

function isRoomBusy(roomId: string, start: string, end: string): boolean {
  const list = busyByRoom.get(roomId) ?? [];
  return list.some(([s, e]) => start < e && s < end);
}

function markRoomBusy(roomId: string, start: string, end: string): void {
  const list = busyByRoom.get(roomId) ?? [];
  list.push([start, end]);
  busyByRoom.set(roomId, list);
}

ANCHOR_BOOKINGS.forEach((b) => {
  if (b.status !== 'Cancelled' && b.status !== 'Checked Out') {
    markRoomBusy(b.roomId, b.checkIn, b.checkOut);
  }
});

function findFreeRoom(start: string, end: string): Room | null {
  const candidates = allRoomsBase.filter(
    (room) => room.number !== '302' && !isRoomBusy(room.id, start, end)
  );
  if (candidates.length === 0) return null;
  return pick(candidates);
}

function makeGuestsSummary(room: Room): string {
  const adults = randInt(1, Math.max(1, Math.min(2, room.maxAdults)));
  const children =
    room.maxChildren > 0 && chance(room.type === 'Family Room' ? 0.55 : 0.3)
      ? randInt(1, Math.min(2, room.maxChildren))
      : 0;
  return `${adults} ${adults === 1 ? 'Adult' : 'Adults'}, ${children} ${children === 1 ? 'Child' : 'Children'}`;
}

interface BookingDraft {
  guest: GuestProfile;
  room: Room;
  checkIn: string;
  checkOut: string;
  status: BookingStatus;
  ratePerNight: number;
  discountOrExtra: number;
  totalAmount: number;
  paidAmount: number;
  guestsSummary: string;
  notes?: string;
  createdAt: string;
}

const generatedBookingDrafts: BookingDraft[] = [];
const bookingDraftSeed = new Map<BookingDraft, number>();

function pushBookingDraft(
  room: Room,
  guest: GuestProfile,
  checkIn: string,
  checkOut: string,
  status: BookingStatus,
  paidMode: 'full' | 'deposit' | 'none',
  createdAt: string
): void {
  const nights = Math.max(1, Math.round((Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / 86400000));
  const roomTypePrice = ROOM_TEMPLATES[room.type].pricePerNight;
  const ratePerNight = room.pricePerNight || roomTypePrice;
  let discountOrExtra = 0;
  if (chance(0.16)) discountOrExtra = chance(0.55) ? -randInt(10, 40) : randInt(15, 65);
  const totalAmount = Math.max(0, nights * ratePerNight + discountOrExtra);
  let paidAmount = 0;
  if (paidMode === 'full' || status === 'Checked Out') paidAmount = totalAmount;
  else if (paidMode === 'deposit') paidAmount = Math.min(totalAmount, Math.round(ratePerNight * (chance(0.3) ? 1.5 : 1)));
  else if (status === 'Checked In') paidAmount = Math.min(totalAmount, ratePerNight);

  const draft: BookingDraft = {
    guest,
    room,
    checkIn,
    checkOut,
    status,
    ratePerNight,
    discountOrExtra,
    totalAmount,
    paidAmount,
    guestsSummary: makeGuestsSummary(room),
    notes: chance(0.35) ? pick(BOOKING_NOTES) : undefined,
    createdAt,
  };
  generatedBookingDrafts.push(draft);
  bookingDraftSeed.set(draft, randInt(1, 100000));
}

function createdAtFor(checkIn: string, leadMin = 2, leadMax = 18): string {
  const createdDate = addDays(checkIn, -randInt(leadMin, leadMax));
  return isoFromStamp(createdDate, randInt(8, 20), randInt(0, 59));
}

// 1. In-house stays covering today
for (let i = 0; i < 10; i += 1) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const checkIn = addDays(TODAY, -randInt(1, 3));
    const checkOut = addDays(TODAY, randInt(1, 4));
    const room = findFreeRoom(checkIn, checkOut);
    if (!room) continue;
    markRoomBusy(room.id, checkIn, checkOut);
    const paidMode = chance(0.55) ? 'full' : 'deposit';
    pushBookingDraft(room, pick(guestPool), checkIn, checkOut, 'Checked In', paidMode, createdAtFor(checkIn));
    break;
  }
}

// 2. Departures today (checked in, checkout this morning)
for (let i = 0; i < 5; i += 1) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const checkIn = addDays(TODAY, -randInt(1, 4));
    const checkOut = TODAY;
    const room = findFreeRoom(checkIn, checkOut);
    if (!room) continue;
    markRoomBusy(room.id, checkIn, checkOut);
    pushBookingDraft(room, pick(guestPool), checkIn, checkOut, 'Checked In', 'full', createdAtFor(checkIn));
    break;
  }
}

// 3. Arrivals today
for (let i = 0; i < 10; i += 1) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const checkIn = TODAY;
    const checkOut = addDays(TODAY, randInt(1, 4));
    const room = findFreeRoom(checkIn, checkOut);
    if (!room) continue;
    const status: BookingStatus = chance(0.85) ? 'Confirmed' : 'Pending';
    markRoomBusy(room.id, checkIn, checkOut);
    pushBookingDraft(
      room,
      pick(guestPool),
      checkIn,
      checkOut,
      status,
      status === 'Confirmed' ? (chance(0.3) ? 'full' : 'deposit') : chance(0.4) ? 'deposit' : 'none',
      createdAtFor(checkIn, 0, 6)
    );
    break;
  }
}

// 4. Future confirmed / pending reservations
for (let i = 0; i < 26; i += 1) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const checkIn = addDays(TODAY, randInt(1, 45));
    const checkOut = addDays(checkIn, randInt(1, 5));
    const room = findFreeRoom(checkIn, checkOut);
    if (!room) continue;
    const status: BookingStatus = chance(0.82) ? 'Confirmed' : 'Pending';
    markRoomBusy(room.id, checkIn, checkOut);
    pushBookingDraft(
      room,
      pick(guestPool),
      checkIn,
      checkOut,
      status,
      status === 'Confirmed' ? (chance(0.25) ? 'full' : 'deposit') : chance(0.35) ? 'deposit' : 'none',
      createdAtFor(TODAY, 0, 9)
    );
    break;
  }
}

// 5. Future cancelled reservations
for (let i = 0; i < 3; i += 1) {
  const checkIn = addDays(TODAY, randInt(3, 40));
  const checkOut = addDays(checkIn, randInt(1, 4));
  const room = pick(allRoomsBase.filter((r) => r.number !== '302'));
  pushBookingDraft(room, pick(guestPool), checkIn, checkOut, 'Cancelled', 'none', createdAtFor(TODAY, 1, 10));
}

// 6. Past completed stays
for (let i = 0; i < 70; i += 1) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const checkIn = addDays(TODAY, -randInt(6, 92));
    const checkOut = addDays(checkIn, randInt(1, 6));
    if (checkOut > addDays(TODAY, -1)) continue;
    const room = findFreeRoom(checkIn, checkOut);
    if (!room) continue;
    markRoomBusy(room.id, checkIn, checkOut);
    pushBookingDraft(room, pick(guestPool), checkIn, checkOut, 'Checked Out', 'full', createdAtFor(checkIn));
    break;
  }
}

// 7. Past cancelled bookings
for (let i = 0; i < 10; i += 1) {
  const checkIn = addDays(TODAY, -randInt(5, 80));
  const checkOut = addDays(checkIn, randInt(1, 4));
  const room = pick(allRoomsBase.filter((r) => r.number !== '302'));
  pushBookingDraft(room, pick(guestPool), checkIn, checkOut, 'Cancelled', 'none', createdAtFor(checkIn));
}

const sortedBookingDrafts = [...generatedBookingDrafts].sort((a, b) =>
  a.createdAt.localeCompare(b.createdAt)
);

const generatedBookings: RoomBooking[] = sortedBookingDrafts.map((draft, idx) => ({
  id: `BK-${2056 + idx}`,
  guestName: draft.guest.name,
  guestPhone: draft.guest.phone,
  guestEmail: draft.guest.email,
  roomId: draft.room.id,
  roomNumber: draft.room.number,
  roomLabel: `${draft.room.type === 'Family Room' ? 'Family' : draft.room.type} ${draft.room.number}`,
  checkIn: draft.checkIn,
  checkOut: draft.checkOut,
  guestsSummary: draft.guestsSummary,
  ratePerNight: draft.ratePerNight,
  discountOrExtra: draft.discountOrExtra,
  totalAmount: draft.totalAmount,
  paidAmount: draft.paidAmount,
  status: draft.status,
  notes: draft.notes,
  createdAt: draft.createdAt,
}));

export const DEMO_BOOKINGS: RoomBooking[] = [...ANCHOR_BOOKINGS, ...generatedBookings].sort((a, b) =>
  b.createdAt.localeCompare(a.createdAt)
);

/* ------------------------------------------------------------------ */
/* Payments ledger                                                     */
/* ------------------------------------------------------------------ */

const PAYMENT_METHODS: Array<PaymentRecord['method']> = [
  'Card',
  'Card',
  'Card',
  'Bank Transfer',
  'Bank Transfer',
  'Cash',
  'Room Folio',
];

interface PaymentDraft {
  key: string;
  timestamp: string;
  payment: Omit<PaymentRecord, 'id' | 'timestamp'>;
}

const paymentDrafts: PaymentDraft[] = [];

function addPaymentDraft(
  key: string,
  payment: Omit<PaymentRecord, 'id' | 'timestamp'>,
  timestamp?: string
): void {
  paymentDrafts.push({
    key,
    timestamp: timestamp ?? friendlyFromKey(key),
    payment,
  });
}

sortedBookingDrafts.forEach((draft, draftIdx) => {
  const booking = generatedBookings[draftIdx];
  const createdAtDate = draft.createdAt.slice(0, 10);
  const cDate = createdAtDate;
  const cHour = Number(draft.createdAt.slice(11, 13));
  const cMin = Number(draft.createdAt.slice(14, 16));
  if (draft.status === 'Cancelled') {
    if (chance(0.45)) {
      addPaymentDraft(
        stampKey(cDate, cHour, cMin),
        {
          referenceId: booking.id,
          guestName: booking.guestName,
          category: 'Deposit',
          method: pick(['Card', 'Bank Transfer']),
          amount: draft.ratePerNight,
          status: 'Refunded',
        }
      );
    }
    return;
  }
  if (draft.paidAmount > 0) {
    if (draft.paidAmount >= draft.totalAmount) {
      const payDate = draft.status === 'Checked Out' ? draft.checkOut : draft.checkIn;
      const hour = draft.status === 'Checked Out' ? randInt(9, 11) : randInt(13, 19);
      const min = randInt(0, 59);
      addPaymentDraft(stampKey(payDate, hour, min), {
        referenceId: booking.id,
        guestName: booking.guestName,
        category: 'Room Booking',
        method: pick(PAYMENT_METHODS),
        amount: draft.paidAmount,
        status: 'Completed',
      });
    } else {
      addPaymentDraft(stampKey(cDate, cHour, cMin), {
        referenceId: booking.id,
        guestName: booking.guestName,
        category: 'Deposit',
        method: pick(['Card', 'Card', 'Bank Transfer', 'Cash']),
        amount: draft.paidAmount,
        status: 'Completed',
      });
      if (draft.status === 'Checked In' && chance(0.35)) {
        const topUp = round2(draft.totalAmount - draft.paidAmount);
        if (topUp > 0) {
          addPaymentDraft(stampKey(draft.checkIn, randInt(9, 12), randInt(0, 59)), {
            referenceId: booking.id,
            guestName: booking.guestName,
            category: 'Room Booking',
            method: pick(['Card', 'Room Folio', 'Cash']),
            amount: topUp,
            status: 'Completed',
          });
        }
      }
    }
  } else if (draft.status === 'Pending' && chance(0.6)) {
    addPaymentDraft(stampKey(cDate, cHour, cMin), {
      referenceId: booking.id,
      guestName: booking.guestName,
      category: 'Room Booking',
      method: 'Card',
      amount: draft.totalAmount,
      status: 'Pending',
    });
  }
});

/* ------------------------------------------------------------------ */
/* Food & Beverage menu                                                */
/* ------------------------------------------------------------------ */

interface NewFoodSeed {
  name: string;
  description: string;
  category: FoodCategory;
  price: number;
  unit: string;
  featured: boolean;
}

const NEW_FOOD_SEEDS: NewFoodSeed[] = [
  { name: 'Buttermilk Ricotta Pancakes', description: 'Whipped mascarpone, blueberry compote', category: 'Breakfast', price: 22, unit: 'portions', featured: false },
  { name: 'Smoked Salmon Bagel', description: 'House-cured salmon, dill cream cheese, capers', category: 'Breakfast', price: 21, unit: 'portions', featured: false },
  { name: 'Green Shakshuka Skillet', description: 'Baked eggs, kale, avocado, warm pita', category: 'Breakfast', price: 24, unit: 'portions', featured: false },
  { name: 'Acai & Granola Parfait', description: 'Toasted oats, coconut yogurt, seasonal berries', category: 'Breakfast', price: 16, unit: 'portions', featured: false },
  { name: 'Truffle Scrambled Eggs', description: 'Chives, sourdough toast, aged comte', category: 'Breakfast', price: 26, unit: 'portions', featured: true },
  { name: 'Lobster Club Sandwich', description: 'Tarragon aioli, butter lettuce, brioche', category: 'Lunch', price: 29, unit: 'portions', featured: false },
  { name: 'Heirloom Tomato Burrata', description: 'Basil oil, aged balsamic, toasted pine nuts', category: 'Lunch', price: 22, unit: 'portions', featured: false },
  { name: 'Grilled Chicken Caesar', description: 'Gem lettuce, sourdough croutons, parmigiano', category: 'Lunch', price: 23, unit: 'portions', featured: false },
  { name: 'Mushroom Truffle Flatbread', description: 'Wild mushrooms, fontina, thyme', category: 'Lunch', price: 21, unit: 'portions', featured: false },
  { name: 'Dungeness Crab Roll', description: 'Brown butter brioche, celery, lemon zest', category: 'Lunch', price: 32, unit: 'portions', featured: true },
  { name: 'Pan-Seared Duck Breast', description: 'Cherry gastrique, parsnip puree', category: 'Dinner', price: 46, unit: 'portions', featured: false },
  { name: 'Saffron Seafood Paella', description: 'Prawns, mussels, calamari, bomba rice', category: 'Dinner', price: 48, unit: 'portions', featured: true },
  { name: 'Charred Cauliflower Steak', description: 'Tahini, pomegranate, herb salad', category: 'Dinner', price: 30, unit: 'portions', featured: false },
  { name: 'Black Truffle Tagliatelle', description: 'Parmigiano cream, fresh black truffle', category: 'Dinner', price: 38, unit: 'portions', featured: false },
  { name: 'Miso Glazed Black Cod', description: 'Baby bok choy, ginger dashi', category: 'Dinner', price: 52, unit: 'portions', featured: true },
  { name: 'Herb Roasted Lamb Rack', description: 'Mint gremolata, harissa carrots', category: 'Dinner', price: 56, unit: 'portions', featured: false },
  { name: 'Yuzu Basil Spritz', description: 'Sparkling sake, yuzu, fresh basil', category: 'Beverages', price: 16, unit: 'glasses', featured: true },
  { name: 'Cold Brew Tonic', description: 'Slow-steeped coffee, citrus tonic, orange peel', category: 'Beverages', price: 9, unit: 'glasses', featured: false },
  { name: 'Golden Turmeric Latte', description: 'Oat milk, ginger, cracked pepper', category: 'Beverages', price: 8, unit: 'glasses', featured: false },
  { name: 'Sommelier Pinot Noir Glass', description: 'Sonoma Coast reserve selection', category: 'Beverages', price: 22, unit: 'glasses', featured: false },
  { name: 'Dark Chocolate Fondant', description: 'Molten ganache, vanilla bean gelato', category: 'Desserts', price: 17, unit: 'portions', featured: true },
  { name: 'Pistachio Basque Cheesecake', description: 'Burnt top, roasted pistachio crumb', category: 'Desserts', price: 16, unit: 'portions', featured: false },
  { name: 'Tiramisu Classico', description: 'Espresso-soaked savoiardi, mascarpone cream', category: 'Desserts', price: 15, unit: 'portions', featured: false },
];

const generatedFoodItems: FoodItem[] = NEW_FOOD_SEEDS.map((seed, idx) => {
  const minStock = randInt(5, 14);
  let stock = randInt(minStock + 4, 52);
  if (idx % 6 === 3) stock = Math.max(1, randInt(2, minStock - 1));
  if (idx === 18) stock = 0;
  return {
    id: `fb-${ANCHOR_FOOD_ITEMS.length + 1 + idx}`,
    name: seed.name,
    description: seed.description,
    category: seed.category,
    price: seed.price,
    stock,
    minStock,
    sold: randInt(14, 96),
    unit: seed.unit,
    featuredOnWebsite: seed.featured,
    imageUrl: DESIGN_IMAGES.foodSignature,
  };
});

export const DEMO_FOOD_ITEMS: FoodItem[] = [...ANCHOR_FOOD_ITEMS, ...generatedFoodItems];

/* ------------------------------------------------------------------ */
/* Food orders                                                         */
/* ------------------------------------------------------------------ */

const VENUES = [
  'Veranda Table 1',
  'Veranda Table 2',
  'Veranda Table 3',
  'Veranda Table 4',
  'Veranda Table 5',
  'Veranda Table 6',
  'Lakeview Terrace 1',
  'Lakeview Terrace 2',
  'Poolside Cabana 1',
  'Poolside Cabana 2',
  'The Oak Bar 3',
  'Atrium Lounge 2',
];

interface FoodOrderDraft {
  createdAt: string;
  roomNumber: string;
  guestName: string;
  items: FoodOrder['items'];
  totalAmount: number;
  status: FoodOrderStatus;
  chargedToRoom: boolean;
}

const foodOrderDrafts: FoodOrderDraft[] = [];

for (let i = 0; i < 106; i += 1) {
  const daysAgo = i < 7 ? 0 : randInt(0, 16);
  const date = addDays(TODAY, -daysAgo);
  const hour = randInt(7, 22);
  const minute = pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
  const createdAt = stampKey(date, hour, minute);
  const status: FoodOrderStatus =
    daysAgo === 0
      ? pick<FoodOrderStatus>(['Pending', 'Preparing', 'Delivered', 'Delivered'])
      : chance(0.88)
        ? 'Delivered'
        : 'Cancelled';
  const isRoomService = chance(0.72);
  const guest = pick(guestPool);
  const room = pick(allRoomsBase);
  const roomNumber = isRoomService
    ? `${room.type === 'Family Room' ? 'Family' : room.type} ${room.number}`
    : pick(VENUES);
  const itemCount = randInt(1, 3);
  const pickedItems = pickDistinct(DEMO_FOOD_ITEMS, itemCount);
  const items = pickedItems.map((food) => ({
    foodItemId: food.id,
    name: food.name,
    qty: chance(0.35) ? 2 : 1,
    unitPrice: food.price,
  }));
  const totalAmount = round2(items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0));
  foodOrderDrafts.push({
    createdAt,
    roomNumber,
    guestName: guest.name,
    items,
    totalAmount,
    status,
    chargedToRoom: isRoomService ? chance(0.86) : false,
  });
}

foodOrderDrafts.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

const generatedFoodOrders: FoodOrder[] = foodOrderDrafts.map((draft, idx) => ({
  id: `FO-${820 + idx}`,
  roomNumber: draft.roomNumber,
  guestName: draft.guestName,
  items: draft.items,
  totalAmount: draft.totalAmount,
  status: draft.status,
  createdAt: draft.createdAt,
  chargedToRoom: draft.chargedToRoom,
}));

export const DEMO_FOOD_ORDERS: FoodOrder[] = [...ANCHOR_FOOD_ORDERS, ...generatedFoodOrders].sort((a, b) =>
  b.createdAt.localeCompare(a.createdAt)
);

generatedFoodOrders.forEach((order) => {
  if (order.status === 'Cancelled') {
    if (chance(0.3)) {
      addPaymentDraft(
        order.createdAt,
        {
          referenceId: order.id,
          guestName: order.guestName,
          category: 'Food & Beverage',
          method: 'Room Folio',
          amount: order.totalAmount,
          status: 'Refunded',
        }
      );
    }
    return;
  }
  const paid = order.chargedToRoom || order.status === 'Delivered' ? chance(0.92) : false;
  if (paid) {
    addPaymentDraft(order.createdAt, {
      referenceId: order.id,
      guestName: order.guestName,
      category: 'Food & Beverage',
      method: order.chargedToRoom ? 'Room Folio' : pick(['Card', 'Cash']),
      amount: order.totalAmount,
      status: order.status === 'Pending' ? 'Pending' : 'Completed',
    });
  }
});

/* ------------------------------------------------------------------ */
/* Stock movements (order deductions + restocks)                       */
/* ------------------------------------------------------------------ */

interface MovementDraft {
  key: string;
  timestamp: string;
  foodItemId: string;
  foodItemName: string;
  title: string;
  subtitle: string;
  delta: number;
}

const movementDrafts: MovementDraft[] = [];

generatedFoodOrders.forEach((order) => {
  order.items.forEach((item) => {
    const cancelled = order.status === 'Cancelled';
    movementDrafts.push({
      key: order.createdAt,
      timestamp: friendlyFromKey(order.createdAt),
      foodItemId: item.foodItemId,
      foodItemName: item.name,
      title: `Order #${order.id} ${cancelled ? 'Cancelled' : 'Deducted'}`,
      subtitle: `${item.qty}x ${item.name} • ${order.roomNumber}`,
      delta: cancelled ? item.qty : -item.qty,
    });
  });
});

const RESTOCK_STAFF = ['E. Rostova', 'S. Takahashi', 'M. Lopez', 'D. Brooks', 'Kitchen Team', 'L. O’Connor'];
const RESTOCK_TITLES = [
  'Morning Kitchen Restock',
  'Evening Inventory Count',
  'Supplier Delivery Received',
  'Pastry Case Replenishment',
  'Bar Reserve Restock',
  'Cold Storage Transfer',
];

for (let i = 0; i < 34; i += 1) {
  const daysAgo = randInt(0, 7);
  const date = addDays(TODAY, -daysAgo);
  const hour = randInt(6, 21);
  const minute = randInt(0, 59);
  const key = stampKey(date, hour, minute);
  const food = pick(DEMO_FOOD_ITEMS);
  movementDrafts.push({
    key,
    timestamp: friendlyStamp(date, hour, minute),
    foodItemId: food.id,
    foodItemName: food.name,
    title: pick(RESTOCK_TITLES),
    subtitle: `${food.name} • ${pick(RESTOCK_STAFF)}`,
    delta: randInt(6, 28),
  });
}

movementDrafts.sort((a, b) => b.key.localeCompare(a.key));

const generatedMovements: StockMovement[] = movementDrafts.map((draft, idx) => ({
  id: `sm-${ANCHOR_STOCK_MOVEMENTS.length + 1 + idx}`,
  foodItemId: draft.foodItemId,
  foodItemName: draft.foodItemName,
  title: draft.title,
  subtitle: draft.subtitle,
  delta: draft.delta,
  timestamp: draft.timestamp,
}));

export const DEMO_STOCK_MOVEMENTS: StockMovement[] = [
  ...ANCHOR_STOCK_MOVEMENTS,
  ...generatedMovements,
];

/* ------------------------------------------------------------------ */
/* Private fleet & chauffeur bookings                                  */
/* ------------------------------------------------------------------ */

const EXTRA_VEHICLE_SEEDS: Array<
  Pick<Vehicle, 'category' | 'model' | 'plateNumber' | 'capacityLabel' | 'description' | 'ratePerDay'>
> = [
  {
    category: 'Sedan',
    model: 'Audi A8 L Executive',
    plateNumber: 'AUR-104',
    capacityLabel: 'Up to 3 passengers',
    description: 'Quattro all-wheel drive • Quiet cabin for airport transfers.',
    ratePerDay: 115,
  },
  {
    category: 'Sedan',
    model: 'Genesis G90 Prestige',
    plateNumber: 'AUR-105',
    capacityLabel: 'Up to 3 passengers',
    description: 'Rear lounge seating • Bottled water and Wi-Fi included.',
    ratePerDay: 110,
  },
  {
    category: 'Luxury SUV',
    model: 'BMW X7 xDrive60',
    plateNumber: 'AUR-204',
    capacityLabel: 'Up to 6 passengers',
    description: 'Three-row luxury SUV for family excursions and wine country.',
    ratePerDay: 150,
  },
  {
    category: 'Luxury SUV',
    model: 'Mercedes-Benz GLS 580',
    plateNumber: 'AUR-205',
    capacityLabel: 'Up to 6 passengers',
    description: 'Air suspension comfort • Extended luggage bay.',
    ratePerDay: 150,
  },
  {
    category: 'Traveller',
    model: 'Toyota Alphard Executive',
    plateNumber: 'AUR-303',
    capacityLabel: 'Up to 5 passengers',
    description: 'Executive lounge seating for corporate delegations.',
    ratePerDay: 140,
  },
  {
    category: 'Traveller',
    model: 'Mercedes Sprinter Business',
    plateNumber: 'AUR-304',
    capacityLabel: 'Up to 9 passengers',
    description: 'Conference layout with onboard power and privacy glass.',
    ratePerDay: 175,
  },
];

const generatedVehicles: Vehicle[] = EXTRA_VEHICLE_SEEDS.map((seed, idx) => ({
  id: `vh-${ANCHOR_VEHICLES.length + 1 + idx}`,
  ...seed,
  status: 'Available',
  imageUrl: DESIGN_IMAGES.vehicleSedan,
}));

const allVehiclesBase: Vehicle[] = [...ANCHOR_VEHICLES, ...generatedVehicles];

const BUSY_VEHICLE_IDS = ['vh-2', 'vh-5', 'vh-12', 'vh-14', 'vh-7', 'vh-11'];
const SERVICE_VEHICLE_IDS = new Set(['vh-8']);

const VEHICLE_PICKUPS = [
  'SFO International -> Aurelia Grand',
  'SFO Private Terminal -> Aurelia Grand',
  'Aurelia Grand -> SFO International',
  'Aurelia Grand -> Marin Headlands Tour',
  'Aurelia Grand -> Napa Valley Wine Estates',
  'Aurelia Grand -> Financial District',
  'Aurelia Grand -> Golden Gate Park',
  'Aurelia Grand -> San Jose Mineta Airport',
  'Aurelia Grand -> SFMOMA & Union Square',
  'Aurelia Grand -> Half Moon Bay Ritz-Carlton',
];

const CHAUFFEURS = [
  'Arthur Pendelton',
  'Mateo Silva',
  'Elena Vasquez',
  'Noah Bennett',
  'Priya Kapoor',
  'Samuel Okafor',
  'Isabelle Laurent',
];

function inclusiveDays(start: string, end: string): number {
  return Math.max(
    1,
    Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000) + 1
  );
}

interface VehicleBookingDraft {
  vehicle: Vehicle;
  guest: GuestProfile;
  pickupLocation: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  status: VehicleBooking['status'];
  driverName: string;
}

const vehicleBookingDrafts: VehicleBookingDraft[] = [];
const nonServiceVehicles = allVehiclesBase.filter((v) => !SERVICE_VEHICLE_IDS.has(v.id));
const busyVehicles = BUSY_VEHICLE_IDS.map((id) => allVehiclesBase.find((v) => v.id === id)).filter(
  (v): v is Vehicle => Boolean(v)
);

function pushVehicleBooking(
  vehicle: Vehicle,
  startDate: string,
  endDate: string,
  status: VehicleBooking['status']
): void {
  vehicleBookingDrafts.push({
    vehicle,
    guest: pick(guestPool),
    pickupLocation: pick(VEHICLE_PICKUPS),
    startDate,
    endDate,
    totalAmount: inclusiveDays(startDate, endDate) * vehicle.ratePerDay,
    status,
    driverName: pick(CHAUFFEURS),
  });
}

// Active charters today
for (let i = 0; i < 8; i += 1) {
  const vehicle = busyVehicles[i % busyVehicles.length];
  const startDate = addDays(TODAY, -randInt(0, 1));
  const endDate = addDays(TODAY, randInt(1, 3));
  pushVehicleBooking(vehicle, startDate, endDate, 'Active');
}

// Upcoming confirmed charters
for (let i = 0; i < 9; i += 1) {
  const vehicle = busyVehicles[(i + 2) % busyVehicles.length];
  const startDate = addDays(TODAY, randInt(1, 24));
  const endDate = addDays(startDate, randInt(0, 3));
  pushVehicleBooking(vehicle, startDate, endDate, 'Confirmed');
}

// Past completed charters
for (let i = 0; i < 30; i += 1) {
  const vehicle = pick(nonServiceVehicles);
  const startDate = addDays(TODAY, -randInt(2, 70));
  const endDate = addDays(startDate, randInt(0, 3));
  pushVehicleBooking(vehicle, startDate, endDate, 'Completed');
}

// Past cancelled charters
for (let i = 0; i < 5; i += 1) {
  const vehicle = pick(nonServiceVehicles);
  const startDate = addDays(TODAY, -randInt(2, 45));
  const endDate = addDays(startDate, randInt(0, 2));
  pushVehicleBooking(vehicle, startDate, endDate, 'Cancelled');
}

vehicleBookingDrafts.sort((a, b) => {
  const cmp = a.startDate.localeCompare(b.startDate);
  return cmp !== 0 ? cmp : a.vehicle.id.localeCompare(b.vehicle.id);
});

const generatedVehicleBookings: VehicleBooking[] = vehicleBookingDrafts.map((draft, idx) => ({
  id: `VB-${109 + idx}`,
  vehicleId: draft.vehicle.id,
  vehicleModel: draft.vehicle.model,
  guestName: draft.guest.name,
  guestPhone: draft.guest.phone,
  pickupLocation: draft.pickupLocation,
  startDate: draft.startDate,
  endDate: draft.endDate,
  totalAmount: draft.totalAmount,
  status: draft.status,
  driverName: draft.driverName,
}));

export const DEMO_VEHICLE_BOOKINGS: VehicleBooking[] = [
  ...ANCHOR_VEHICLE_BOOKINGS,
  ...generatedVehicleBookings,
].sort((a, b) => {
  const cmp = b.startDate.localeCompare(a.startDate);
  return cmp !== 0 ? cmp : b.id.localeCompare(a.id);
});

generatedVehicleBookings.forEach((booking) => {
  if (booking.status === 'Cancelled') {
    if (chance(0.4)) {
      addPaymentDraft(stampKey(booking.startDate, randInt(8, 10), randInt(0, 59)), {
        referenceId: booking.id,
        guestName: booking.guestName,
        category: 'Vehicle Rental',
        method: pick(['Card', 'Room Folio']),
        amount: booking.totalAmount,
        status: 'Refunded',
      });
    }
    return;
  }
  const pending = booking.status === 'Confirmed' && chance(0.35);
  addPaymentDraft(stampKey(booking.startDate, randInt(8, 11), randInt(0, 59)), {
    referenceId: booking.id,
    guestName: booking.guestName,
    category: 'Vehicle Rental',
    method: pick(['Room Folio', 'Card', 'Card', 'Bank Transfer']),
    amount: booking.totalAmount,
    status: pending ? 'Pending' : 'Completed',
  });
});

export const DEMO_VEHICLES: Vehicle[] = allVehiclesBase.map((vehicle) => {
  if (SERVICE_VEHICLE_IDS.has(vehicle.id)) return { ...vehicle, status: 'Service' as VehicleStatus };
  const committed = DEMO_VEHICLE_BOOKINGS.some(
    (b) => b.vehicleId === vehicle.id && (b.status === 'Active' || b.status === 'Confirmed')
  );
  const status: VehicleStatus = committed ? 'Booked' : 'Available';
  return { ...vehicle, status };
});

/* ------------------------------------------------------------------ */
/* Operating expenses                                                  */
/* ------------------------------------------------------------------ */

interface ExpenseCategoryTemplate {
  category: ExpenseRecord['category'];
  vendors: string[];
  items: Array<{ title: string; min: number; max: number }>;
}

const EXPENSE_TEMPLATES: ExpenseCategoryTemplate[] = [
  {
    category: 'Kitchen & F&B',
    vendors: ['Bayshore Artisanal Foods', 'Golden Gate Produce Co.', 'Blue Bottle Wholesale', 'Napa Cellars Direct', 'Valley Mills Baking', 'Pacific Seafood Collective'],
    items: [
      { title: 'Veranda Fresh Seafood & Produce Delivery', min: 320, max: 1280 },
      { title: 'Artisan Coffee Roasters Weekly Supply', min: 180, max: 620 },
      { title: 'Dry Goods & Pantry Restock', min: 210, max: 860 },
      { title: 'Sommelier Wine Cellar Replenishment', min: 420, max: 1650 },
      { title: 'Pastry Kitchen Butter & Flour Order', min: 150, max: 540 },
      { title: 'Seasonal Truffle & Mushroom Shipment', min: 240, max: 980 },
    ],
  },
  {
    category: 'Housekeeping',
    vendors: ['atelier Linens Co.', 'Bay Breeze Laundry', 'Rosewood Amenities', 'Purehaus Cleaning'],
    items: [
      { title: 'Egyptian Cotton Linen & Bath Amenities', min: 140, max: 640 },
      { title: 'Laundry & Dry Cleaning Service', min: 90, max: 420 },
      { title: 'Guest Amenities Restock (Slippers & Robes)', min: 110, max: 480 },
      { title: 'Eco Cleaning Supplies Delivery', min: 85, max: 360 },
    ],
  },
  {
    category: 'Maintenance',
    vendors: ['Pacific Climate Systems', 'Kone Service Partners', 'Bay Plumbing Works', 'Lumen Electrical', 'Vertex AV Solutions'],
    items: [
      { title: 'HVAC Filter Replacement & Coil Service', min: 180, max: 920 },
      { title: 'Elevator Quarterly Inspection', min: 340, max: 1100 },
      { title: 'Plumbing Valve Repair Parts', min: 120, max: 760 },
      { title: 'Lobby & Corridor Lighting Maintenance', min: 140, max: 680 },
      { title: 'Guest Room TV & Wi-Fi Firmware Service', min: 110, max: 540 },
    ],
  },
  {
    category: 'Fleet & Fuel',
    vendors: ['Marin Concierge Auto', 'Shell Commercial Fleet', 'Bay Tire & Auto', 'Golden Gate Underwriters'],
    items: [
      { title: 'Fleet Detailing & Premium Fuel Ledger', min: 120, max: 620 },
      { title: 'Chauffeur Fleet Fuel Top-Up', min: 140, max: 780 },
      { title: 'Tire Rotation & Alignment', min: 110, max: 540 },
      { title: 'Vehicle Insurance Premium Installment', min: 480, max: 1680 },
    ],
  },
  {
    category: 'Utilities',
    vendors: ['PG&E Commercial', 'SF Water Utility', 'Aurelia Fiber Link', 'Recology Golden Gate'],
    items: [
      { title: 'Monthly Electricity & Gas', min: 640, max: 2480 },
      { title: 'Water & Sewer Utility Bill', min: 240, max: 980 },
      { title: 'High-Speed Fiber Internet', min: 280, max: 620 },
      { title: 'Waste Management Service', min: 150, max: 520 },
    ],
  },
];

const expenseWeightedCategories = EXPENSE_TEMPLATES.flatMap((tpl) => [tpl, tpl, tpl, tpl]);

interface ExpenseDraft {
  date: string;
  key: string;
  expense: Omit<ExpenseRecord, 'id'>;
}

const expenseDrafts: ExpenseDraft[] = [];

for (let i = 0; i < 136; i += 1) {
  const daysAgo = i < 12 ? randInt(0, 3) : randInt(0, 78);
  const date = addDays(TODAY, -daysAgo);
  const tpl = pick(expenseWeightedCategories);
  const item = pick(tpl.items);
  const status: ExpenseRecord['status'] = daysAgo <= 2 && chance(0.35) ? 'Scheduled' : 'Paid';
  expenseDrafts.push({
    date,
    key: `${date} ${pad2(randInt(7, 19))}:${pad2(randInt(0, 59))}`,
    expense: {
      title: item.title,
      category: tpl.category,
      vendor: pick(tpl.vendors),
      amount: randInt(item.min, item.max),
      date,
      status,
    },
  });
}

expenseDrafts.sort((a, b) => b.key.localeCompare(a.key));

const generatedExpenses: ExpenseRecord[] = expenseDrafts.map((draft, idx) => ({
  id: `EXP-${1001 + idx}`,
  ...draft.expense,
}));

export const DEMO_EXPENSES: ExpenseRecord[] = [...ANCHOR_EXPENSES, ...generatedExpenses];

/* ------------------------------------------------------------------ */
/* Housekeeping                                                        */
/* ------------------------------------------------------------------ */

const HOUSEKEEPERS = ['Maria Lopez', 'Sora Takahashi', 'Devon Brooks', 'Aisha Rahman', 'Tomas Novak', 'Grace Kim'];
const HK_NOTES: Record<HousekeepingStatus, string[]> = {
  Dirty: [
    'Guest departed — full turnover clean required.',
    'Bathroom refresh and linen change pending.',
    'Terrace furniture and glass doors need wiping.',
    'Minibar restock and turndown service required.',
  ],
  Cleaning: [
    'Housekeeper assigned — deep clean in progress.',
    'Linens stripped; bathroom sanitization underway.',
    'VIP arrival preparation — fresh flowers and fruit plate.',
    'Balcony sweep and carpet extraction underway.',
  ],
  Inspected: [
    'Supervisor inspection complete — awaiting final touches.',
    'Amenities replenished and room inspected.',
    'Ready for afternoon arrival after pillow check.',
  ],
  Ready: [
    'Turnover complete — room inspected and ready for sale.',
    'Fresh linens, minibar stocked, and keys tested.',
    'VIP arrival setup complete with welcome amenity.',
    'Room refreshed and released to front desk inventory.',
  ],
};

interface HousekeepingDraft {
  key: string;
  room: Room;
  assignee: string;
  priority: HousekeepingTask['priority'];
  status: HousekeepingStatus;
  notes: string;
}

const housekeepingDrafts: HousekeepingDraft[] = [];

for (let i = 0; i < 44; i += 1) {
  const daysAgo = chance(0.7) ? 0 : 1;
  const date = addDays(TODAY, -daysAgo);
  const hour = randInt(7, 18);
  const minute = randInt(0, 59);
  const roll = rand();
  const status: HousekeepingStatus =
    roll < 0.2 ? 'Dirty' : roll < 0.48 ? 'Cleaning' : roll < 0.68 ? 'Inspected' : 'Ready';
  const priorityRoll = rand();
  const priority: HousekeepingTask['priority'] =
    priorityRoll < 0.15 ? 'VIP' : priorityRoll < 0.45 ? 'Turnaround' : 'Standard';
  const room = pick(allRoomsBase);
  housekeepingDrafts.push({
    key: stampKey(date, hour, minute),
    room,
    assignee: pick(HOUSEKEEPERS),
    priority,
    status,
    notes: `${pick(HK_NOTES[status])} (${room.type === 'Family Room' ? 'Family' : room.type} ${room.number})`,
  });
}

housekeepingDrafts.sort((a, b) => b.key.localeCompare(a.key));

const generatedHousekeeping: HousekeepingTask[] = housekeepingDrafts.map((draft, idx) => ({
  id: `HK-${105 + idx}`,
  roomNumber: draft.room.number,
  roomType: draft.room.type,
  assignee: draft.assignee,
  priority: draft.priority,
  status: draft.status,
  notes: draft.notes,
  updatedAt: friendlyFromKey(draft.key),
}));

export const DEMO_HOUSEKEEPING: HousekeepingTask[] = [
  ...ANCHOR_HOUSEKEEPING,
  ...generatedHousekeeping,
];

/* ------------------------------------------------------------------ */
/* Maintenance tickets                                                 */
/* ------------------------------------------------------------------ */

const ENGINEERS = [
  'Victor Vance (Chief Engineer)',
  'Liam O’Connor',
  'Maya Chen',
  'Carlos Mendez',
  'Priya Kapoor (Facilities)',
];

const MAINTENANCE_ISSUES: Array<{ issue: string; priority: MaintenanceTicket['priority'] }> = [
  { issue: 'Bathroom rain shower head descaling', priority: 'Low' },
  { issue: 'Bedside reading lamp dimmer flicker', priority: 'Low' },
  { issue: 'Sliding balcony door track lubrication', priority: 'Low' },
  { issue: 'Minibar refrigerator temperature calibration', priority: 'Medium' },
  { issue: 'Smart TV casting service intermittent', priority: 'Low' },
  { issue: 'Toilet flush valve slow refill', priority: 'Medium' },
  { issue: 'Air conditioning thermostat sensor drift', priority: 'Medium' },
  { issue: 'Wardrobe door hinge alignment', priority: 'Low' },
  { issue: 'Desk power outlet loose connection', priority: 'Medium' },
  { issue: 'Terrace drain leaf blockage', priority: 'Low' },
  { issue: 'Corridor door closer adjustment', priority: 'Low' },
  { issue: 'Washbasin faucet aerator replacement', priority: 'Low' },
  { issue: 'Window seal condensation inspection', priority: 'Medium' },
  { issue: 'Ceiling smoke detector battery replacement', priority: 'Medium' },
  { issue: 'Espresso machine steam wand service (service pantry)', priority: 'Medium' },
];

interface MaintenanceDraft {
  date: string;
  room: Room;
  issue: string;
  priority: MaintenanceTicket['priority'];
  assignedTo: string;
  status: MaintenanceStatus;
}

const maintenanceDrafts: MaintenanceDraft[] = [];

for (let i = 0; i < 17; i += 1) {
  const daysAgo = randInt(0, 30);
  const date = addDays(TODAY, -daysAgo);
  const roll = rand();
  const status: MaintenanceStatus = roll < 0.5 ? 'Resolved' : roll < 0.76 ? 'In Progress' : 'Open';
  const template = pick(MAINTENANCE_ISSUES);
  const room = pick(allRoomsBase.filter((r) => r.number !== '302'));
  maintenanceDrafts.push({
    date,
    room,
    issue: template.issue,
    priority: template.priority,
    assignedTo: pick(ENGINEERS),
    status,
  });
}

maintenanceDrafts.sort((a, b) => b.date.localeCompare(a.date));

const generatedMaintenance: MaintenanceTicket[] = maintenanceDrafts.map((draft, idx) => ({
  id: `MT-${205 + idx}`,
  roomNumber: draft.room.number,
  issue: `${draft.issue} (Room ${draft.room.number})`,
  priority: draft.priority,
  blocksBooking: false,
  assignedTo: draft.assignedTo,
  status: draft.status,
  createdAt: draft.date,
}));

export const DEMO_MAINTENANCE: MaintenanceTicket[] = [
  ...ANCHOR_MAINTENANCE,
  ...generatedMaintenance,
];

/* ------------------------------------------------------------------ */
/* Gallery                                                             */
/* ------------------------------------------------------------------ */

const GALLERY_SEEDS: Array<{ category: GalleryCategory; titles: string[] }> = [
  {
    category: 'hotel',
    titles: [
      'Lakeview promenade at dawn',
      'The Oak Library Lounge',
      'Afternoon tea in the atrium',
      'Grand staircase travertine detail',
      'Rooftop terrace skyline',
      'Veranda bar evening ambiance',
      'Historic facade architectural detail',
      'Private dining salon',
    ],
  },
  {
    category: 'rooms',
    titles: [
      'Premium Lakeview terrace',
      'Family Connecting lounge',
      'Corner Deluxe King daylight',
      'Executive Suite dining nook',
      'Standard Courtyard morning light',
      'Suite soaking tub and marble bath',
    ],
  },
  {
    category: 'food',
    titles: [
      'Herb-crusted sea bass plating',
      'Champagne citrus tart',
      'Truffle wild mushroom risotto service',
      'Morning pastry table',
      'Artisan espresso reserve pour',
      'Seasonal sorbet trio',
    ],
  },
  {
    category: 'vehicles',
    titles: [
      'Range Rover at porte-cochere',
      'Sprinter Executive cabin',
      'S-Class twilight arrival',
      'Cadillac Escalade ESV ready for dispatch',
      'Chauffeur airport transfer detail',
      'Luxury SUV wine country departure',
    ],
  },
];

const galleryImageByCategory = (category: GalleryCategory, index: number): string => {
  if (category === 'hotel') return index % 2 === 0 ? DESIGN_IMAGES.galleryLobby : DESIGN_IMAGES.heroExterior;
  if (category === 'rooms') return index % 2 === 0 ? DESIGN_IMAGES.roomDeluxe : DESIGN_IMAGES.roomSuite;
  if (category === 'food') return DESIGN_IMAGES.foodSignature;
  return DESIGN_IMAGES.vehicleSedan;
};

const galleryDrafts: Array<{ category: GalleryCategory; title: string; imageUrl: string; visible: boolean }> = [];
GALLERY_SEEDS.forEach((group) => {
  group.titles.forEach((title, index) => {
    galleryDrafts.push({
      category: group.category,
      title,
      imageUrl: galleryImageByCategory(group.category, index),
      visible: true,
    });
  });
});
// Hide a few gallery images so the admin visibility toggle has real state
[6, 14, 21].forEach((idx) => {
  if (galleryDrafts[idx]) galleryDrafts[idx].visible = false;
});

const generatedGallery: GalleryItem[] = galleryDrafts.map((draft, idx) => ({
  id: `gal-${ANCHOR_GALLERY.length + 1 + idx}`,
  ...draft,
}));

export const DEMO_GALLERY: GalleryItem[] = [...ANCHOR_GALLERY, ...generatedGallery];

/* ------------------------------------------------------------------ */
/* Concierge inquiries                                                 */
/* ------------------------------------------------------------------ */

const INQUIRY_MESSAGES: Record<ConciergeInquiry['interest'], string[]> = {
  'Room Inquiry': [
    'Inquiring about 2 Deluxe King rooms for Dec 24–27, arriving around 9 PM.',
    'Do you have connecting Family Rooms available for New Year weekend?',
    'Looking for an Executive Suite for a three-night anniversary stay in January.',
    'Could you share rates for a Premium Lakeview room for four nights in February?',
    'Are any Standard Courtyard rooms available for a last-minute stay this weekend?',
    'Requesting availability for a corporate block of 6 rooms mid-January.',
  ],
  'Dining Reservation': [
    'Table for four at The Veranda on Friday at 7:30 PM to celebrate an engagement.',
    'Would like to book the tasting menu for two on Saturday evening.',
    'Party of eight for afternoon tea in the atrium next Sunday.',
    'Can we reserve a quiet corner table for a business dinner on Dec 21?',
    'Birthday brunch for six guests — do you offer a celebration cake?',
  ],
  'Chauffeur Service': [
    'Requesting airport pickup from SFO on Dec 22 for 3 passengers with luggage.',
    'Interested in a Range Rover charter to Napa Valley for a full day on Dec 28.',
    'Need an executive sedan from the Financial District to Aurelia Grand on Friday.',
    'Can we arrange a Sprinter for a group of 8 arriving at SFO Private Terminal?',
    'Looking for a chauffeur-driven SUV for a half-day city tour next week.',
  ],
  General: [
    'Is breakfast included with the Executive Suite rate?',
    'Do you offer luggage storage after checkout on Sunday afternoon?',
    'Can you recommend seasonal spa and wellness experiences nearby?',
    'What are the parking options for guests arriving by car?',
    'Are pets allowed in the Family Connecting rooms?',
  ],
};

interface InquiryDraft {
  key: string;
  guest: GuestProfile;
  interest: ConciergeInquiry['interest'];
  message: string;
  resolved: boolean;
}

const inquiryDrafts: InquiryDraft[] = [];

for (let i = 0; i < 25; i += 1) {
  const daysAgo = randInt(0, 11);
  const date = addDays(TODAY, -daysAgo);
  const key = stampKey(date, randInt(8, 21), randInt(0, 59));
  const guest = pick(guestPool);
  const interest = pick<ConciergeInquiry['interest']>([
    'Room Inquiry',
    'Room Inquiry',
    'Room Inquiry',
    'Dining Reservation',
    'Dining Reservation',
    'Chauffeur Service',
    'Chauffeur Service',
    'General',
  ]);
  inquiryDrafts.push({
    key,
    guest,
    interest,
    message: pick(INQUIRY_MESSAGES[interest]),
    resolved: daysAgo > 3 ? chance(0.62) : chance(0.14),
  });
}

inquiryDrafts.sort((a, b) => b.key.localeCompare(a.key));

const generatedInquiries: ConciergeInquiry[] = inquiryDrafts.map((draft, idx) => ({
  id: `INQ-${102 + idx}`,
  name: draft.guest.name,
  contact: chance(0.75) ? draft.guest.email : draft.guest.phone,
  interest: draft.interest,
  message: draft.message,
  createdAt: draft.key,
  resolved: draft.resolved,
}));

export const DEMO_INQUIRIES: ConciergeInquiry[] = [
  ...ANCHOR_INQUIRIES,
  ...generatedInquiries,
];

/* ------------------------------------------------------------------ */
/* Payments assembly (after all booking/order/fleet drafts exist)      */
/* ------------------------------------------------------------------ */

const sortedPaymentDrafts = [...paymentDrafts].sort((a, b) => b.key.localeCompare(a.key));

const generatedPayments: PaymentRecord[] = sortedPaymentDrafts.map((draft, idx) => ({
  id: `PAY-${1000 + idx}`,
  ...draft.payment,
  timestamp: draft.timestamp,
}));

export const DEMO_PAYMENTS: PaymentRecord[] = [...ANCHOR_PAYMENTS, ...generatedPayments];

/* ------------------------------------------------------------------ */
/* Final room statuses derived from live bookings & maintenance        */
/* ------------------------------------------------------------------ */

const activeBlockingTickets = DEMO_MAINTENANCE.filter(
  (ticket) => ticket.blocksBooking && ticket.status !== 'Resolved'
);

export const DEMO_ROOMS: Room[] = allRoomsBase.map((room) => {
  const blocking = activeBlockingTickets.find((ticket) => ticket.roomNumber === room.number);
  if (blocking) {
    return { ...room, status: 'Maintenance' as RoomStatus, maintenanceNote: blocking.issue };
  }
  const roomBookings = DEMO_BOOKINGS.filter((b) => b.roomId === room.id);
  const occupied = roomBookings.some(
    (b) => b.status === 'Checked In' && b.checkIn <= TODAY && TODAY <= b.checkOut
  );
  if (occupied) return { ...room, status: 'Occupied' as RoomStatus, maintenanceNote: undefined };
  const arrivingToday = roomBookings.some((b) => b.status === 'Confirmed' && b.checkIn === TODAY);
  if (arrivingToday) return { ...room, status: 'Reserved' as RoomStatus, maintenanceNote: undefined };
  return { ...room, status: 'Available' as RoomStatus, maintenanceNote: undefined };
});

export const DEMO_CUSTOMERS: Customer[] = allCustomers;

