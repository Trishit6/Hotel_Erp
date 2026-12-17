export type PropertyId = 'main' | 'annex';

export type ModuleId =
  | 'overview'
  | 'reservations'
  | 'rooms'
  | 'crm'
  | 'fnb'
  | 'room-service'
  | 'car-service'
  | 'housekeeping'
  | 'billing'
  | 'staff'
  | 'inventory'
  | 'reports'
  | 'notifications'
  | 'settings'
  | 'audit';

export type RoomCategory = 'Deluxe King' | 'Executive Suite' | 'Penthouse' | 'Garden Double';

export type BookingStatus = 'Checked In' | 'Confirmed' | 'Pending OTP' | 'Checked Out' | 'Cancelled';
export type PaymentStatus = 'Paid in Full' | 'Advance Paid' | 'Pending Payment' | 'Refunded';

export interface Booking {
  id: string;
  ref: string;
  propertyId: PropertyId;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  roomNumber: string;
  roomCategory: RoomCategory;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  nights: number;
  guestsCount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  nightlyRate: number;
  amount: number;
  source: 'Direct' | 'Manual Desk' | 'Public Site' | 'Corporate';
  notes?: string;
  createdAt: string;
}

export type RoomOperationalStatus =
  | 'Available'
  | 'Occupied'
  | 'Reserved'
  | 'Cleaning / Insp.'
  | 'Maintenance';

export type HousekeepingState = 'Approved' | 'Cleaned' | 'In Progress' | 'Pending' | 'Inspection Req.';

export interface Room {
  id: string;
  propertyId: PropertyId;
  number: string;
  category: RoomCategory;
  floor: string;
  wing: string;
  nightlyRate: number;
  maxGuests: number;
  sizeSqFt: number;
  status: RoomOperationalStatus;
  housekeeping: HousekeepingState;
  currentGuest?: string;
  currentBookingRef?: string;
  amenities: string[];
  notes?: string;
}

export type OtpStatus = 'WhatsApp Verified' | 'SMS Verified' | 'Pending';
export type GuestTier = 'Standard' | 'Gold' | 'VIP';

export interface Guest {
  id: string;
  propertyId: PropertyId;
  name: string;
  phone: string;
  email: string;
  otpStatus: OtpStatus;
  stays: number;
  lifetimeSpend: number;
  tier: GuestTier;
  preferences: string;
  lastStay: string;
}

export type FnbOrderStatus = 'New' | 'Preparing' | 'Ready' | 'Delivered';

export interface MenuItem {
  id: string;
  name: string;
  category: 'Mains' | 'Starters' | 'Beverages' | 'Desserts';
  price: number;
  prepMinutes: number;
  available: boolean;
}

export interface FnbOrder {
  id: string;
  propertyId: PropertyId;
  orderCode: string;
  roomNumber: string;
  guestName: string;
  itemsSummary: string;
  itemCount: number;
  status: FnbOrderStatus;
  amount: number;
  orderedAt: string;
}

export type PriorityLevel = 'Normal' | 'High' | 'Urgent';
export type RoomServiceStatus = 'Pending' | 'Assigned' | 'In Progress' | 'Completed';

export interface RoomServiceRequest {
  id: string;
  propertyId: PropertyId;
  requestCode: string;
  roomNumber: string;
  guestName: string;
  details: string;
  priority: PriorityLevel;
  assignee: string;
  status: RoomServiceStatus;
  requestedAt: string;
}

export type TransferStatus = 'Confirmed' | 'Driver Assigned' | 'En Route' | 'Completed';

export interface CarTransfer {
  id: string;
  propertyId: PropertyId;
  tripCode: string;
  guestName: string;
  roomNumber: string;
  vehicleType: 'Sedan' | 'SUV' | 'Sprinter Van';
  driverName: string;
  route: string;
  pickupTime: string;
  status: TransferStatus;
  fare: number;
}

export type HousekeepingTaskStatus = 'Pending' | 'In Progress' | 'Inspection Required' | 'Approved';

export interface HousekeepingTask {
  id: string;
  propertyId: PropertyId;
  roomNumber: string;
  roomCategory: RoomCategory;
  assignee: string;
  task: string;
  priority: PriorityLevel;
  status: HousekeepingTaskStatus;
  updatedAt: string;
}

export type InvoiceStatus = 'Paid' | 'Partial' | 'Pending' | 'Refunded';

export interface InvoiceLineItem {
  label: string;
  amount: number;
}

export interface Invoice {
  id: string;
  propertyId: PropertyId;
  invoiceCode: string;
  bookingRef: string;
  guestName: string;
  roomNumber: string;
  status: InvoiceStatus;
  subtotal: number;
  tax: number;
  amount: number;
  paidAmount: number;
  issuedDate: string;
  method?: 'Card' | 'Bank Transfer' | 'Cash' | 'Corporate Folio';
  lineItems: InvoiceLineItem[];
}

export type StaffDutyStatus = 'On Duty' | 'Break' | 'Off Duty';

export interface StaffMember {
  id: string;
  propertyId: PropertyId;
  empCode: string;
  name: string;
  department: 'Administration' | 'Front Desk' | 'Housekeeping' | 'F&B' | 'Transportation' | 'Maintenance';
  role: string;
  shift: string;
  phone: string;
  status: StaffDutyStatus;
}

export interface InventoryItem {
  id: string;
  propertyId: PropertyId;
  sku: string;
  name: string;
  category: 'Housekeeping' | 'F&B' | 'Amenities' | 'Engineering';
  quantity: number;
  unit: string;
  reorderLevel: number;
  supplier: string;
}

export type NotificationSeverity = 'Info' | 'Warning' | 'Success' | 'Error';

export interface NotificationItem {
  id: string;
  propertyId: PropertyId;
  time: string;
  moduleLabel: string;
  targetModule: ModuleId;
  message: string;
  severity: NotificationSeverity;
  read: boolean;
}

export interface AuditLogEntry {
  id: string;
  propertyId: PropertyId;
  timestamp: string;
  user: string;
  module: string;
  action: string;
  record: string;
}

export interface PropertySettings {
  propertyId: PropertyId;
  propertyName: string;
  address: string;
  contactEmail: string;
  contactPhone: string;
  taxRatePercent: number;
  currency: 'INR';
  checkInTime: string;
  checkOutTime: string;
  otpProvider: 'SMS & WhatsApp' | 'SMS Only' | 'WhatsApp Only';
  requireOtpForPublic: boolean;
  paymentGateway: 'Stripe Connect' | 'Adyen Hospitality';
  autoAssignHousekeepingOnCheckout: boolean;
}

export interface ChartPoint {
  label: string;
  occupancyPct: number;
  revenueK: number;
  roomsOccupied: number;
  adr: number;
}

export interface PropertyOverviewBaseline {
  totalRooms: number;
  available: number;
  occupied: number;
  reserved: number;
  maintenance: number;
  checkInsToday: number;
  checkOutsToday: number;
  upcomingReservations: number;
  monthlyRevenue: number;
  revenueDeltaText: string;
  pendingBookings: number;
  pendingRequests: number;
  pendingPaymentsAmount: number;
}

export interface ErpState {
  activeProperty: PropertyId;
  bookings: Booking[];
  rooms: Room[];
  guests: Guest[];
  menu: MenuItem[];
  fnbOrders: FnbOrder[];
  roomServices: RoomServiceRequest[];
  carTransfers: CarTransfer[];
  housekeepingTasks: HousekeepingTask[];
  invoices: Invoice[];
  staff: StaffMember[];
  inventory: InventoryItem[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
  settings: Record<PropertyId, PropertySettings>;
  bookingCounter: number;
  fnbCounter: number;
  rsCounter: number;
  tripCounter: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone?: 'success' | 'info' | 'warning';
}

export interface NavItemConfig {
  id: ModuleId;
  label: string;
  title: string;
  subtitle: string;
}
