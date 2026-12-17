export type AppView = 'home' | 'portal' | 'erp';

export type PortalTab = 'overview' | 'otp-payment' | 'services';

export type ErpTab = 'overview' | 'reservations' | 'services';

export type ServiceModalType = 'dining' | 'housekeeping' | 'transport' | null;

export type PolicyType = 'faq' | 'privacy' | 'terms' | null;

export type OtpChannel = 'SMS' | 'WhatsApp';

export type RoomCategoryId = 'deluxe-king' | 'executive-corner' | 'penthouse-residence';

export interface RoomCategory {
  id: RoomCategoryId;
  name: string;
  shortName: string;
  rate: number;
  baseAvailable: number;
  totalUnits: number;
  sqm: number;
  maxGuests: number;
  viewLabel: string;
  description: string;
  highlights: string[];
  image: string;
  lowStockThreshold: number;
}

export type ReservationStatus = 'Checked In' | 'Confirmed' | 'Completed' | 'Cancelled';

export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded';

export interface Reservation {
  id: string;
  invoiceId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  isPrimaryGuest: boolean;
  roomCategoryId: RoomCategoryId;
  roomNumber?: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  guestsLabel: string;
  guestCount: number;
  nightlyRate: number;
  discount: number;
  status: ReservationStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  paidAt?: string;
  otpVerified: boolean;
  otpChannel: OtpChannel;
  wifiCode?: string;
  specialRequests?: string;
  createdAt: string;
}

export type ServiceCategory = 'dining' | 'housekeeping' | 'transport';

export type ServiceStatus =
  | 'Requested'
  | 'Preparing'
  | 'Assigned'
  | 'Delivered'
  | 'Completed'
  | 'Cancelled';

export interface ServiceRequest {
  id: string;
  reservationId: string;
  guestName: string;
  roomNumber: string;
  category: ServiceCategory;
  title: string;
  summary: string;
  details?: string;
  amount: number;
  billedToIncidentals: boolean;
  incidentalsPaid: boolean;
  status: ServiceStatus;
  assignedTo?: string;
  scheduledFor?: string;
  createdAtLabel: string;
}

export interface GuestProfile {
  name: string;
  email: string;
  phone: string;
  membershipTier: string;
  staysCount: number;
  otpVerified: boolean;
  otpChannel: OtpChannel;
  lastVerifiedCode: string;
}

export interface SearchCriteria {
  checkIn: string;
  checkOut: string;
  guestsLabel: string;
  guestCount: number;
  categoryFilter: string; // 'All Categories' or RoomCategoryId
  searched: boolean;
}

export interface DiningMenuItem {
  id: string;
  name: string;
  course: 'Breakfast' | 'Mains' | 'Beverages';
  description: string;
  price: number;
  dietary?: string;
}

export interface HotelState {
  guest: GuestProfile;
  reservations: Reservation[];
  serviceRequests: ServiceRequest[];
  nextReservationSeq: number;
  nextFnbSeq: number;
  nextTrpSeq: number;
  nextHskSeq: number;
}
