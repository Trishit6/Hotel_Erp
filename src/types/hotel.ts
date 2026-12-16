export type RoomType = 'Standard' | 'Deluxe' | 'Premium' | 'Suite' | 'Family Room';
export type RoomStatus = 'Available' | 'Reserved' | 'Occupied' | 'Maintenance' | 'Cleaning';

export interface Room {
  id: string;
  number: string;
  name: string;
  floor: string;
  bedConfig: string;
  type: RoomType;
  capacityLabel: string;
  maxAdults: number;
  maxChildren: number;
  areaSqm: number;
  facilities: string;
  pricePerNight: number;
  status: RoomStatus;
  maintenanceNote?: string;
  imageUrl: string;
  archived?: boolean;
}

export type BookingStatus = 'Pending' | 'Confirmed' | 'Checked In' | 'Checked Out' | 'Cancelled';

export interface RoomBooking {
  id: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  roomId: string;
  roomNumber: string;
  roomLabel: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  guestsSummary: string;
  ratePerNight: number;
  discountOrExtra: number;
  totalAmount: number;
  paidAmount: number;
  status: BookingStatus;
  notes?: string;
  createdAt: string;
}

export type FoodCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Beverages' | 'Desserts';

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  category: FoodCategory;
  price: number;
  stock: number;
  minStock: number;
  sold: number;
  unit: string;
  featuredOnWebsite: boolean;
  imageUrl: string;
}

export interface StockMovement {
  id: string;
  foodItemId: string;
  foodItemName: string;
  title: string;
  subtitle: string;
  delta: number;
  timestamp: string;
}

export type FoodOrderStatus = 'Pending' | 'Preparing' | 'Delivered' | 'Cancelled';

export interface FoodOrderItem {
  foodItemId: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface FoodOrder {
  id: string;
  roomNumber: string; // e.g. "Suite 401" or "Veranda Table 4"
  guestName: string;
  items: FoodOrderItem[];
  totalAmount: number;
  status: FoodOrderStatus;
  createdAt: string;
  chargedToRoom: boolean;
}

export type VehicleStatus = 'Available' | 'Booked' | 'Service';

export interface Vehicle {
  id: string;
  category: 'Sedan' | 'Luxury SUV' | 'Traveller';
  model: string;
  plateNumber: string;
  capacityLabel: string;
  description: string;
  ratePerDay: number;
  status: VehicleStatus;
  imageUrl: string;
}

export interface VehicleBooking {
  id: string;
  vehicleId: string;
  vehicleModel: string;
  guestName: string;
  guestPhone: string;
  pickupLocation: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  status: 'Confirmed' | 'Active' | 'Completed' | 'Cancelled';
  driverName: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  tier: 'Standard' | 'Returning' | 'VIP';
  totalStays: number;
  lifetimeSpend: number;
  lastVisit: string;
  notes: string;
}

export interface PaymentRecord {
  id: string;
  referenceId: string; // BK-2048, FO-819, VB-104
  guestName: string;
  category: 'Room Booking' | 'Food & Beverage' | 'Vehicle Rental' | 'Deposit';
  method: 'Card' | 'Cash' | 'Bank Transfer' | 'Room Folio';
  amount: number;
  status: 'Completed' | 'Pending' | 'Refunded';
  timestamp: string;
}

export interface ExpenseRecord {
  id: string;
  title: string;
  category: 'Kitchen & F&B' | 'Housekeeping' | 'Maintenance' | 'Fleet & Fuel' | 'Utilities';
  vendor: string;
  amount: number;
  date: string;
  status: 'Paid' | 'Scheduled';
}

export type HousekeepingStatus = 'Dirty' | 'Cleaning' | 'Inspected' | 'Ready';

export interface HousekeepingTask {
  id: string;
  roomNumber: string;
  roomType: RoomType;
  assignee: string;
  priority: 'Standard' | 'Turnaround' | 'VIP';
  status: HousekeepingStatus;
  notes: string;
  updatedAt: string;
}

export type MaintenanceStatus = 'Open' | 'In Progress' | 'Resolved';

export interface MaintenanceTicket {
  id: string;
  roomNumber: string;
  issue: string;
  priority: 'Low' | 'Medium' | 'Critical';
  blocksBooking: boolean;
  assignedTo: string;
  status: MaintenanceStatus;
  createdAt: string;
}

export type GalleryCategory = 'hotel' | 'rooms' | 'food' | 'vehicles';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  visible: boolean;
}

export interface WebsiteSettings {
  hotelName: string;
  hotelSubtitle: string;
  tagline: string;
  heroHeadline: string;
  heroDescription: string;
  aboutHeadline: string;
  aboutDescription: string;
  diningHeadline: string;
  diningDescription: string;
  address: string;
  locationNote: string;
  phone: string;
  email: string;
  whatsappUrl: string;
  published: boolean;
  taxRatePercent: number;
  currency: string;
  checkInTime: string;
  checkOutTime: string;
}

export interface ConciergeInquiry {
  id: string;
  name: string;
  contact: string;
  interest: 'Room Inquiry' | 'Dining Reservation' | 'Chauffeur Service' | 'General';
  message: string;
  createdAt: string;
  resolved: boolean;
}

export type AdminModule =
  | 'dashboard'
  | 'website'
  | 'gallery'
  | 'rooms'
  | 'room-bookings'
  | 'food'
  | 'food-orders'
  | 'vehicles'
  | 'vehicle-bookings'
  | 'customers'
  | 'payments'
  | 'expenses'
  | 'housekeeping'
  | 'maintenance'
  | 'reports'
  | 'settings';
