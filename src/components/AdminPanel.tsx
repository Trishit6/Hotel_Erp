import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  BedDouble,
  Bell,
  BellRing,
  Brush,
  CalendarDays,
  Car,
  CreditCard,
  History,
  IdCard,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  Users,
  Utensils,
  X,
  type LucideIcon,
} from 'lucide-react';
import { BookingDrawer, GuestDrawer, InvoiceDrawer, RoomDrawer } from './DetailDrawers';
import { ManualBookingModal } from './ManualBookingModal';
import {
  CarServiceModule,
  CrmModule,
  FnbModule,
  RoomServiceModule,
} from './modules/CrmAndServicesModules';
import {
  BillingModule,
  HousekeepingModule,
  InventoryModule,
  StaffModule,
} from './modules/OperationsModules';
import { ReservationsModule } from './modules/ReservationsModule';
import { RoomsModule } from './modules/RoomsModule';
import {
  AuditModule,
  NotificationsModule,
  ReportsModule,
  SettingsModule,
} from './modules/SystemModules';
import { OverviewView } from './OverviewView';
import { NAV_ITEMS, PROPERTIES } from '../data/seed';
import { ADMIN_MODULE_PATHS, getAdminModuleFromPath } from '../routes';
import { useErpStore } from '../store/useErpStore';
import type { ModuleId, PropertyId, RoomOperationalStatus } from '../types/erp';

interface AdminPanelProps {
  onOpenHome: () => void;
  onOpenPortal: () => void;
}

const MODULE_ICONS: Record<ModuleId, LucideIcon> = {
  overview: LayoutDashboard,
  reservations: CalendarDays,
  rooms: BedDouble,
  crm: Users,
  fnb: Utensils,
  'room-service': BellRing,
  'car-service': Car,
  housekeeping: Brush,
  billing: CreditCard,
  staff: IdCard,
  inventory: Package,
  reports: BarChart3,
  notifications: Bell,
  settings: Settings,
  audit: History,
};

export function AdminPanel({ onOpenHome, onOpenPortal }: AdminPanelProps) {
  const store = useErpStore();
  const { state, scoped, kpis } = store;
  const location = useLocation();
  const navigate = useNavigate();

  const activeModule: ModuleId = getAdminModuleFromPath(location.pathname) ?? 'overview';
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [roomFilterSeed, setRoomFilterSeed] = useState<RoomOperationalStatus | 'All'>('All');

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [preselectedRoom, setPreselectedRoom] = useState<string | undefined>(undefined);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [selectedGuestId, setSelectedGuestId] = useState<string | null>(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchFocused(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileSidebarOpen]);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeModule) ?? NAV_ITEMS[0];

  const selectModule = (id: ModuleId) => {
    navigate(ADMIN_MODULE_PATHS[id]);
    setMobileSidebarOpen(false);
    setProfileMenuOpen(false);
    setSearchFocused(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateRoomsWithFilter = (status: RoomOperationalStatus | 'All') => {
    setRoomFilterSeed(status);
    selectModule('rooms');
  };

  const clearDrawers = () => {
    setSelectedBookingId(null);
    setSelectedRoomId(null);
    setSelectedGuestId(null);
    setSelectedInvoiceId(null);
  };

  const openBookingDrawer = (id: string) => {
    clearDrawers();
    setSelectedBookingId(id);
    setSearchFocused(false);
  };

  const openRoomDrawer = (id: string) => {
    clearDrawers();
    setSelectedRoomId(id);
    setSearchFocused(false);
  };

  const openGuestDrawer = (id: string) => {
    clearDrawers();
    setSelectedGuestId(id);
    setSearchFocused(false);
  };

  const openInvoiceDrawer = (id: string) => {
    clearDrawers();
    setSelectedInvoiceId(id);
    setSearchFocused(false);
  };

  const handleToggleSidebar = () => {
    if (window.innerWidth >= 1024) {
      setDesktopSidebarOpen((prev) => !prev);
    } else {
      setMobileSidebarOpen((prev) => !prev);
    }
  };

  const handlePropertyChange = (propertyId: PropertyId) => {
    store.setActiveProperty(propertyId);
    clearDrawers();
  };

  // Global search across active property
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const bookings = scoped.bookings
      .filter(
        (b) =>
          b.ref.toLowerCase().includes(q) ||
          b.guestName.toLowerCase().includes(q) ||
          b.roomNumber.toLowerCase().includes(q),
      )
      .slice(0, 4);
    const rooms = scoped.rooms
      .filter((r) => r.number.toLowerCase().includes(q) || r.category.toLowerCase().includes(q))
      .slice(0, 3);
    const guests = scoped.guests
      .filter((g) => g.name.toLowerCase().includes(q) || g.phone.toLowerCase().includes(q))
      .slice(0, 3);
    const invoices = scoped.invoices
      .filter((i) => i.invoiceCode.toLowerCase().includes(q) || i.guestName.toLowerCase().includes(q))
      .slice(0, 2);
    return {
      bookings,
      rooms,
      guests,
      invoices,
      total: bookings.length + rooms.length + guests.length + invoices.length,
    };
  }, [scoped.bookings, scoped.guests, scoped.invoices, scoped.rooms, searchQuery]);

  const staffNames = useMemo(() => {
    const names = scoped.staff.map((s) => s.name);
    return names.length > 0 ? names : ['A. Mercer', 'R. Patel', 'M. Santos'];
  }, [scoped.staff]);

  const housekeepingAttendants = useMemo(() => {
    const hk = scoped.staff.filter((s) => s.department === 'Housekeeping').map((s) => s.name);
    return hk.length > 0 ? hk : staffNames;
  }, [scoped.staff, staffNames]);

  const selectedBooking = selectedBookingId
    ? state.bookings.find((b) => b.id === selectedBookingId)
    : undefined;
  const selectedRoom = selectedRoomId ? state.rooms.find((r) => r.id === selectedRoomId) : undefined;
  const selectedGuest = selectedGuestId ? state.guests.find((g) => g.id === selectedGuestId) : undefined;
  const selectedInvoice = selectedInvoiceId
    ? state.invoices.find((i) => i.id === selectedInvoiceId)
    : undefined;

  const sidebarContent = (
    <>
      <div className="h-16 px-gutter-md flex items-center justify-between border-b border-light-outline-variant shrink-0">
        <button
          type="button"
          onClick={() => selectModule('overview')}
          className="flex items-center gap-2 text-left min-w-0"
        >
          <span className="w-2 h-2 rounded-full bg-light-gold shrink-0" aria-hidden="true" />
          <span className="font-headline text-headline-sm text-light-on-surface whitespace-nowrap truncate">
            Admin Panel
          </span>
        </button>
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-sm bg-light-gold-container text-light-on-gold-container font-label text-label-sm">
            ERP
          </span>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden w-9 h-9 inline-flex items-center justify-center rounded-sm text-light-on-surface hover:bg-light-surface-container-low"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <nav
        aria-label="Admin Panel Navigation"
        className="flex-1 p-gutter-sm flex flex-col gap-0.5 overflow-y-auto scrollbar-none no-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = MODULE_ICONS[item.id];
          const active = activeModule === item.id;
          return (
            <Link
              key={item.id}
              to={ADMIN_MODULE_PATHS[item.id]}
              onClick={() => {
                setMobileSidebarOpen(false);
                setProfileMenuOpen(false);
                setSearchFocused(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-current={active ? 'page' : undefined}
              className={`w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-sm transition-colors duration-state-change whitespace-nowrap ${
                active
                  ? 'bg-light-primary-tint text-light-primary-container font-label text-label-md'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low font-body text-body-md'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'reservations' && (
                <span className="font-mono text-mono-sm tabular-nums shrink-0">
                  {kpis.upcomingReservations}
                </span>
              )}
              {item.id === 'notifications' && kpis.unreadNotifications > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm tabular-nums shrink-0 leading-none">
                  {kpis.unreadNotifications}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-light-outline-variant p-gutter-sm pb-[max(0.5rem,env(safe-area-inset-bottom))] flex flex-col gap-1 shrink-0">
        <Link
          to="/"
          onClick={() => setMobileSidebarOpen(false)}
          className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-sm text-body-sm text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Public Website</span>
        </Link>
        <Link
          to="/portal"
          onClick={() => setMobileSidebarOpen(false)}
          className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-sm text-body-sm text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors"
        >
          <BedDouble className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Guest Portal</span>
        </Link>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      {/* Desktop Collapsible Sidebar */}
      {desktopSidebarOpen && (
        <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-0 h-screen border-r border-light-outline-variant bg-light-surface-container-lowest">
          {sidebarContent}
        </aside>
      )}

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-light-inverse-surface/40"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex flex-col w-72 max-w-[85vw] h-dvh pt-[env(safe-area-inset-top)] border-r border-light-outline-variant bg-light-surface-container-lowest shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 min-h-16 px-gutter-sm sm:px-gutter-md lg:px-gutter-lg pt-[env(safe-area-inset-top)] border-b border-light-outline-variant bg-light-surface-container-lowest/95 backdrop-blur-xs flex items-center justify-between gap-2 sm:gap-gutter-sm">
          <div className="flex items-center gap-2 sm:gap-gutter-sm min-w-0 flex-1">
            <button
              type="button"
              onClick={handleToggleSidebar}
              aria-label="Toggle navigation"
              className="w-10 h-10 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-sm text-light-on-surface hover:bg-light-surface-container-low shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Property selector */}
            <label className="hidden sm:flex items-center gap-2 shrink-0">
              <span className="sr-only">Active property</span>
              <select
                aria-label="Property selector"
                value={state.activeProperty}
                onChange={(e) => handlePropertyChange(e.target.value as PropertyId)}
                className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-body-sm text-light-on-surface max-w-[15rem]"
              >
                {PROPERTIES.map((prop) => (
                  <option key={prop.id} value={prop.id}>
                    {prop.name}
                  </option>
                ))}
              </select>
            </label>

            {/* Global search */}
            <div ref={searchRef} className="relative flex-1 max-w-md min-w-0">
              <div className="relative">
                <Search
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  placeholder="Search bookings, rooms…"
                  aria-label="Global search"
                  className="w-full min-h-[40px] sm:min-h-0 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-1.5 text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant/70"
                />
              </div>

              {searchFocused && searchResults && (
                <div className="fixed left-3 right-3 top-[calc(4rem+env(safe-area-inset-top)+0.25rem)] sm:absolute sm:left-0 sm:right-0 sm:top-full sm:mt-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest shadow-lg z-40 max-h-[70vh] overflow-y-auto p-1.5">
                  {searchResults.total === 0 && (
                    <p className="px-3 py-3 text-body-sm text-light-on-surface-variant">
                      No matching records for “{searchQuery.trim()}”.
                    </p>
                  )}
                  {searchResults.bookings.length > 0 && (
                    <div className="mb-1">
                      <p className="px-2 py-1 font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant">
                        Reservations
                      </p>
                      {searchResults.bookings.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => openBookingDrawer(b.id)}
                          className="w-full text-left px-2 py-1.5 rounded-sm hover:bg-light-surface-container-low flex items-center justify-between gap-2"
                        >
                          <span className="font-body text-body-sm text-light-on-surface truncate">
                            {b.guestName} · Room {b.roomNumber}
                          </span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">
                            {b.ref}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.rooms.length > 0 && (
                    <div className="mb-1">
                      <p className="px-2 py-1 font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant">
                        Rooms
                      </p>
                      {searchResults.rooms.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => openRoomDrawer(r.id)}
                          className="w-full text-left px-2 py-1.5 rounded-sm hover:bg-light-surface-container-low flex items-center justify-between gap-2"
                        >
                          <span className="font-body text-body-sm text-light-on-surface truncate">
                            Room {r.number} · {r.category}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">
                            {r.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.guests.length > 0 && (
                    <div className="mb-1">
                      <p className="px-2 py-1 font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant">
                        Guests
                      </p>
                      {searchResults.guests.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => openGuestDrawer(g.id)}
                          className="w-full text-left px-2 py-1.5 rounded-sm hover:bg-light-surface-container-low flex items-center justify-between gap-2"
                        >
                          <span className="font-body text-body-sm text-light-on-surface truncate">
                            {g.name}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">
                            {g.tier}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.invoices.length > 0 && (
                    <div>
                      <p className="px-2 py-1 font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant">
                        Invoices
                      </p>
                      {searchResults.invoices.map((inv) => (
                        <button
                          key={inv.id}
                          type="button"
                          onClick={() => openInvoiceDrawer(inv.id)}
                          className="w-full text-left px-2 py-1.5 rounded-sm hover:bg-light-surface-container-low flex items-center justify-between gap-2"
                        >
                          <span className="font-body text-body-sm text-light-on-surface truncate">
                            {inv.guestName}
                          </span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">
                            {inv.invoiceCode}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => selectModule('notifications')}
              aria-label={`Notifications (${kpis.unreadNotifications} unread)`}
              className="relative w-9 h-9 inline-flex items-center justify-center rounded-sm text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"
            >
              <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              {kpis.unreadNotifications > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-error" aria-hidden="true" />
              )}
            </button>

            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={profileMenuOpen}
                className="flex items-center gap-2 rounded-sm px-1.5 py-1 hover:bg-light-surface-container-low"
              >
                <span className="w-8 h-8 rounded-full bg-light-primary-tint text-light-primary-container font-label text-label-md inline-flex items-center justify-center">
                  AM
                </span>
                <span className="hidden xl:block text-left leading-tight">
                  <span className="block font-label text-label-md text-light-on-surface">A. Mercer</span>
                  <span className="block font-body text-body-sm text-light-on-surface-variant">
                    General Manager
                  </span>
                </span>
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-1.5 w-52 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest shadow-lg p-1.5 z-40"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => selectModule('settings')}
                    className="w-full text-left px-3 py-2 rounded-sm text-body-sm text-light-on-surface hover:bg-light-surface flex items-center gap-2"
                  >
                    <Settings className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
                    System Settings
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => selectModule('audit')}
                    className="w-full text-left px-3 py-2 rounded-sm text-body-sm text-light-on-surface hover:bg-light-surface flex items-center gap-2"
                  >
                    <History className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
                    Audit Logs
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onOpenPortal();
                    }}
                    className="w-full text-left px-3 py-2 rounded-sm text-body-sm text-light-on-surface hover:bg-light-surface flex items-center gap-2"
                  >
                    <BedDouble className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
                    Guest Portal
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onOpenHome();
                    }}
                    className="w-full text-left px-3 py-2 rounded-sm text-body-sm text-light-on-surface hover:bg-light-surface flex items-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
                    Public Website
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Workspace Content */}
        <main className="flex-1 p-gutter-md lg:p-gutter-lg pb-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-col gap-gutter-md sm:gap-gutter-lg">
          {/* Mobile property selector */}
          <div className="sm:hidden">
            <select
              aria-label="Property selector mobile"
              value={state.activeProperty}
              onChange={(e) => handlePropertyChange(e.target.value as PropertyId)}
              className="w-full min-h-[44px] rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
            >
              {PROPERTIES.map((prop) => (
                <option key={prop.id} value={prop.id}>
                  {prop.name}
                </option>
              ))}
            </select>
          </div>

          {/* Breadcrumbs + Primary CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm sm:gap-gutter-md">
            <div>
              <nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-variant mb-0.5">
                <button
                  type="button"
                  onClick={() => selectModule('overview')}
                  className="hover:text-light-primary transition-colors"
                >
                  Admin Panel
                </button>{' '}
                / <span className="text-light-on-surface font-label">{currentNav.title}</span>
              </nav>
              <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">{currentNav.title}</h1>
              <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant mt-0.5">
                {currentNav.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  setPreselectedRoom(undefined);
                  setBookingModalOpen(true);
                }}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <Plus className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
                <span className="font-label text-label-md">Create Manual Booking</span>
              </button>
            </div>
          </div>

          {/* Active Module View */}
          <div key={state.activeProperty}>
            {activeModule === 'overview' && (
              <OverviewView
                propertyId={state.activeProperty}
                kpis={kpis}
                bookings={scoped.bookings}
                onNavigate={selectModule}
                onNavigateRoomsWithFilter={handleNavigateRoomsWithFilter}
                onSelectBooking={openBookingDrawer}
              />
            )}

            {activeModule === 'reservations' && (
              <ReservationsModule
                bookings={scoped.bookings}
                rooms={scoped.rooms}
                onBack={() => selectModule('overview')}
                onOpenNewBooking={() => {
                  setPreselectedRoom(undefined);
                  setBookingModalOpen(true);
                }}
                onSelectBooking={openBookingDrawer}
                onUpdateStatus={store.updateBookingStatus}
              />
            )}

            {activeModule === 'rooms' && (
              <RoomsModule
                rooms={scoped.rooms}
                initialStatusFilter={roomFilterSeed}
                onBack={() => selectModule('overview')}
                onSelectRoom={openRoomDrawer}
                onUpdateRoomStatus={(id, status) => store.updateRoom(id, { status })}
              />
            )}

            {activeModule === 'crm' && (
              <CrmModule
                guests={scoped.guests}
                onBack={() => selectModule('overview')}
                onSelectGuest={openGuestDrawer}
                onAddGuest={store.addGuest}
              />
            )}

            {activeModule === 'fnb' && (
              <FnbModule
                orders={scoped.fnbOrders}
                menu={state.menu}
                rooms={scoped.rooms}
                onBack={() => selectModule('overview')}
                onCreateOrder={store.createFnbOrder}
                onUpdateStatus={store.updateFnbOrderStatus}
                onToggleMenu={store.toggleMenuItemAvailability}
              />
            )}

            {activeModule === 'room-service' && (
              <RoomServiceModule
                requests={scoped.roomServices}
                rooms={scoped.rooms}
                staffNames={staffNames}
                onBack={() => selectModule('overview')}
                onCreate={store.createRoomService}
                onUpdate={store.updateRoomService}
              />
            )}

            {activeModule === 'car-service' && (
              <CarServiceModule
                transfers={scoped.carTransfers}
                onBack={() => selectModule('overview')}
                onCreate={store.createTransfer}
                onUpdate={store.updateTransfer}
              />
            )}

            {activeModule === 'housekeeping' && (
              <HousekeepingModule
                tasks={scoped.housekeepingTasks}
                rooms={scoped.rooms}
                attendants={housekeepingAttendants}
                onBack={() => selectModule('overview')}
                onCreate={store.createHousekeepingTask}
                onUpdate={store.updateHousekeepingTask}
              />
            )}

            {activeModule === 'billing' && (
              <BillingModule
                invoices={scoped.invoices}
                onBack={() => selectModule('overview')}
                onSelectInvoice={openInvoiceDrawer}
                onRecordPayment={(id) => store.recordInvoicePayment(id, 'Card')}
              />
            )}

            {activeModule === 'staff' && (
              <StaffModule
                staff={scoped.staff}
                onBack={() => selectModule('overview')}
                onAdd={store.addStaffMember}
                onUpdateStatus={store.updateStaffStatus}
              />
            )}

            {activeModule === 'inventory' && (
              <InventoryModule
                items={scoped.inventory}
                onBack={() => selectModule('overview')}
                onAdjust={store.adjustInventory}
                onAdd={store.addInventoryItem}
              />
            )}

            {activeModule === 'reports' && (
              <ReportsModule
                kpis={kpis}
                bookings={scoped.bookings}
                rooms={scoped.rooms}
                invoices={scoped.invoices}
                fnbOrders={scoped.fnbOrders}
                housekeepingTasks={scoped.housekeepingTasks}
                onBack={() => selectModule('overview')}
                onExportToast={(msg) => store.pushToast(msg, 'success')}
              />
            )}

            {activeModule === 'notifications' && (
              <NotificationsModule
                notifications={scoped.notifications}
                onBack={() => selectModule('overview')}
                onMarkRead={store.markNotificationRead}
                onMarkAllRead={store.markAllNotificationsRead}
                onNavigate={selectModule}
              />
            )}

            {activeModule === 'settings' && (
              <SettingsModule
                settings={scoped.settings}
                onBack={() => selectModule('overview')}
                onSave={store.updateSettings}
                onResetDemo={() => {
                  store.resetDemoData();
                  clearDrawers();
                }}
              />
            )}

            {activeModule === 'audit' && (
              <AuditModule logs={scoped.auditLogs} onBack={() => selectModule('overview')} />
            )}
          </div>
        </main>
      </div>

      {/* Create Manual Booking Modal */}
      <ManualBookingModal
        open={bookingModalOpen}
        rooms={scoped.rooms}
        preselectedRoomNumber={preselectedRoom}
        onClose={() => setBookingModalOpen(false)}
        onSave={(input) => store.createBooking(input)}
      />

      {/* Slide-Over Inspection Drawers */}
      {selectedBooking && (
        <BookingDrawer
          booking={selectedBooking}
          invoice={state.invoices.find((i) => i.bookingRef === selectedBooking.ref)}
          onClose={() => setSelectedBookingId(null)}
          onUpdateStatus={store.updateBookingStatus}
          onOpenInvoice={openInvoiceDrawer}
        />
      )}

      {selectedRoom && (
        <RoomDrawer
          room={selectedRoom}
          onClose={() => setSelectedRoomId(null)}
          onUpdateRoom={store.updateRoom}
          onBookRoom={(num) => {
            setPreselectedRoom(num);
            setBookingModalOpen(true);
          }}
        />
      )}

      {selectedGuest && (
        <GuestDrawer
          guest={selectedGuest}
          bookings={scoped.bookings}
          onClose={() => setSelectedGuestId(null)}
          onSelectBooking={openBookingDrawer}
        />
      )}

      {selectedInvoice && (
        <InvoiceDrawer
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoiceId(null)}
          onRecordPayment={store.recordInvoicePayment}
        />
      )}

      {/* Toast Feedback Stack */}
      {store.toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 right-4 sm:left-auto z-50 flex flex-col gap-2 sm:max-w-sm sm:w-full"
        >
          {store.toasts.map((toast) => (
            <div
              key={toast.id}
              className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 shadow-lg flex items-center justify-between gap-3 animate-surface-in"
            >
              <span className="font-body text-body-md text-light-on-surface">{toast.message}</span>
              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() => store.dismissToast(toast.id)}
                className="text-light-on-surface-variant hover:text-light-on-surface shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
