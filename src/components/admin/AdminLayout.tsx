import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useHotel } from '../../context/HotelContext';
import { AdminModule } from '../../types/hotel';
import { EASE_OUT } from '../motion';

interface NavItem {
  id: AdminModule;
  label: string;
  icon: string;
}

export const ADMIN_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'website', label: 'Website Management', icon: 'web' },
  { id: 'gallery', label: 'Gallery', icon: 'photo_library' },
  { id: 'rooms', label: 'Rooms', icon: 'bed' },
  { id: 'room-bookings', label: 'Room Bookings', icon: 'calendar_month' },
  { id: 'food', label: 'Food & Beverage', icon: 'restaurant_menu' },
  { id: 'food-orders', label: 'Food Orders', icon: 'receipt_long' },
  { id: 'vehicles', label: 'Vehicles', icon: 'directions_car' },
  { id: 'vehicle-bookings', label: 'Vehicle Bookings', icon: 'commute' },
  { id: 'customers', label: 'Customers / CRM', icon: 'group' },
  { id: 'payments', label: 'Payments', icon: 'payments' },
  { id: 'expenses', label: 'Expenses', icon: 'account_balance_wallet' },
  { id: 'housekeeping', label: 'Housekeeping', icon: 'cleaning_services' },
  { id: 'maintenance', label: 'Maintenance', icon: 'build' },
  { id: 'reports', label: 'Reports', icon: 'bar_chart' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

interface AdminLayoutProps {
  activeModule: AdminModule;
  onSelectModule: (mod: AdminModule) => void;
  onOpenPublicSite: () => void;
  onOpenNewBooking: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeModule,
  onSelectModule,
  onOpenPublicSite,
  onOpenNewBooking,
  darkMode,
  onToggleDarkMode,
  children,
}) => {
  const { bookings, rooms, customers, foodItems, inquiries, maintenance } = useHotel();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const activeLabel =
    ADMIN_NAV_ITEMS.find((n) => n.id === activeModule)?.label ?? 'Dashboard';

  const alerts = useMemo(() => {
    const list: { id: string; title: string; detail: string; target: AdminModule; tone: string }[] = [];
    const lowStock = foodItems.filter((f) => f.stock > 0 && f.stock <= f.minStock);
    lowStock.forEach((f) =>
      list.push({
        id: `low-${f.id}`,
        title: `Low Stock: ${f.name}`,
        detail: `${f.stock} ${f.unit} remaining (Min: ${f.minStock})`,
        target: 'food',
        tone: 'text-warning',
      })
    );
    const openInq = inquiries.filter((i) => !i.resolved);
    openInq.forEach((i) =>
      list.push({
        id: `inq-${i.id}`,
        title: `Concierge Inquiry: ${i.name}`,
        detail: i.interest,
        target: 'website',
        tone: 'text-light-primary dark:text-dark-primary',
      })
    );
    const critMaint = maintenance.filter((m) => m.status !== 'Resolved' && m.blocksBooking);
    critMaint.forEach((m) =>
      list.push({
        id: `mt-${m.id}`,
        title: `Room ${m.roomNumber} Maintenance Lock`,
        detail: m.issue,
        target: 'maintenance',
        tone: 'text-error',
      })
    );
    return list;
  }, [foodItems, inquiries, maintenance]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matches: { id: string; label: string; sub: string; module: AdminModule }[] = [];
    bookings.forEach((b) => {
      if (
        b.id.toLowerCase().includes(q) ||
        b.guestName.toLowerCase().includes(q) ||
        b.roomNumber.includes(q)
      ) {
        matches.push({
          id: b.id,
          label: `${b.id} · ${b.guestName}`,
          sub: `${b.roomLabel} (${b.status})`,
          module: 'room-bookings',
        });
      }
    });
    rooms
      .filter((r) => !r.archived)
      .forEach((r) => {
        if (r.number.includes(q) || r.name.toLowerCase().includes(q)) {
          matches.push({
            id: r.id,
            label: `Room ${r.number} · ${r.name}`,
            sub: `${r.status} · $${r.pricePerNight}/nt`,
            module: 'rooms',
          });
        }
      });
    customers.forEach((c) => {
      if (c.name.toLowerCase().includes(q) || c.phone.includes(q)) {
        matches.push({
          id: c.id,
          label: c.name,
          sub: `${c.tier} · ${c.phone}`,
          module: 'customers',
        });
      }
    });
    return matches.slice(0, 6);
  }, [searchQuery, bookings, rooms, customers]);

  return (
    <div className="min-h-screen flex bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Collapsible Admin Sidebar (16 Modules) — stays deep navy in both themes */}
      <aside
        className={`${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } shrink-0 bg-deep-navy text-pure-white min-h-screen flex flex-col justify-between border-r border-pure-white/10 transition-[width] duration-300 ease-out no-print`}
      >
        <div>
          <div className="px-gutter-md py-gutter-lg flex items-center justify-between border-b border-pure-white/10">
            <div className="flex items-center gap-gutter-sm overflow-hidden">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-warm-champagne text-on-accent shrink-0">
                <span className="material-symbols-outlined text-title-md">apartment</span>
              </span>
              {!sidebarCollapsed && (
                <div className="truncate">
                  <span className="font-headline text-headline-sm text-pure-white block leading-none">
                    Aurelia ERP
                  </span>
                  <span className="font-label text-label-sm text-warm-champagne">
                    Admin Console
                  </span>
                </div>
              )}
            </div>
          </div>

          <nav aria-label="Admin sidebar navigation" className="p-gutter-sm flex flex-col gap-gutter-xs">
            {ADMIN_NAV_ITEMS.map((item) => {
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={sidebarCollapsed ? item.label : undefined}
                  onClick={() => onSelectModule(item.id)}
                  className={`relative w-full flex items-center ${
                    sidebarCollapsed ? 'justify-center' : ''
                  } gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-left transition-colors duration-state-change whitespace-nowrap ${
                    active
                      ? 'text-pure-white'
                      : 'text-pure-white/70 hover:text-pure-white hover:bg-pure-white/5'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-nav-active"
                      className="absolute inset-0 rounded bg-muted-teal"
                      transition={{ type: 'spring', stiffness: 520, damping: 42 }}
                    />
                  )}
                  <span className="relative z-10 material-symbols-outlined text-title-md shrink-0">
                    {item.icon}
                  </span>
                  {!sidebarCollapsed && (
                    <span className="relative z-10 font-label text-label-md truncate">
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-gutter-md border-t border-pure-white/10 flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={onOpenPublicSite}
            title="View Public Hotel Website"
            className={`w-full flex items-center ${
              sidebarCollapsed ? 'justify-center' : ''
            } gap-gutter-sm px-gutter-sm py-gutter-xs rounded border border-pure-white/20 text-warm-champagne hover:bg-pure-white/10 transition-colors whitespace-nowrap`}
          >
            <span className="material-symbols-outlined text-title-md shrink-0">open_in_new</span>
            {!sidebarCollapsed && (
              <span className="font-label text-label-md">Public Website</span>
            )}
          </button>

          <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : ''} gap-gutter-sm`}>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-warm-champagne text-on-accent font-label text-label-md shrink-0">
              ER
            </span>
            {!sidebarCollapsed && (
              <div className="truncate">
                <p className="font-label text-label-md text-pure-white leading-tight">
                  Elena Rostova
                </p>
                <p className="font-body text-body-sm text-pure-white/60">
                  Single Admin Role
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-md no-print">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              aria-label="Toggle sidebar"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
            >
              <span className="material-symbols-outlined text-title-md">menu_open</span>
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs text-body-sm">
              <button
                type="button"
                onClick={() => onSelectModule('dashboard')}
                className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
              >
                Admin
              </button>
              <span className="material-symbols-outlined text-body-sm text-light-on-surface-variant">
                chevron_right
              </span>
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                {activeLabel}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-gutter-sm">
            {/* Global Search */}
            <div className="relative hidden sm:block">
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bookings, rooms, guests..."
                aria-label="Global admin search"
                className="pl-9 pr-gutter-md py-gutter-xs w-64 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant"
              />
              <AnimatePresence>
                {searchResults.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="absolute right-0 mt-1 w-80 origin-top-right bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-lg z-40 divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
                  >
                    {searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => {
                          onSelectModule(res.module);
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-gutter-md py-gutter-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container flex flex-col"
                      >
                        <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                          {res.label}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {res.sub}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              aria-label="Toggle dark mode"
              onClick={onToggleDarkMode}
              className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
            >
              <span className="material-symbols-outlined text-title-md">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label={`Notifications (${alerts.length} alerts)`}
                onClick={() => setNotificationsOpen((o) => !o)}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                <span className="material-symbols-outlined text-title-md">notifications</span>
                {alerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-4 h-4 rounded-full bg-error text-on-error font-label text-label-sm tabular-nums">
                    {alerts.length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="absolute right-0 mt-2 w-80 origin-top-right bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-lg z-40"
                  >
                  <div className="px-gutter-md py-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                      Active Operational Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-body-sm text-light-on-surface-variant hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-72 overflow-y-auto">
                    {alerts.length === 0 ? (
                      <p className="p-gutter-md text-body-sm text-light-on-surface-variant">
                        All systems nominal.
                      </p>
                    ) : (
                      alerts.map((al) => (
                        <button
                          key={al.id}
                          type="button"
                          onClick={() => {
                            onSelectModule(al.target);
                            setNotificationsOpen(false);
                          }}
                          className="w-full text-left p-gutter-md hover:bg-light-surface-container dark:hover:bg-dark-surface-container flex flex-col gap-0.5"
                        >
                          <span className={`font-label text-label-md ${al.tone}`}>{al.title}</span>
                          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {al.detail}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={onOpenNewBooking}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary/90 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-md">New Room Booking</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="p-gutter-lg flex flex-col gap-gutter-lg flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="flex flex-col gap-gutter-lg flex-1"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
