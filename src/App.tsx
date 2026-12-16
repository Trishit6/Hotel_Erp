import React, { useEffect, useState } from 'react';
import { HotelProvider, useHotel } from './context/HotelContext';
import { PublicWebsite } from './components/PublicWebsite';
import { AdminLayout } from './components/admin/AdminLayout';
import { DashboardView } from './components/admin/DashboardView';
import { RoomsView } from './components/admin/RoomsView';
import { RoomBookingsView } from './components/admin/RoomBookingsView';
import { FoodBeverageView } from './components/admin/FoodBeverageView';
import { FoodOrdersView } from './components/admin/FoodOrdersView';
import {
  GalleryManagementView,
  WebsiteManagementView,
} from './components/admin/WebsiteAndGalleryViews';
import { VehicleBookingsView, VehiclesView } from './components/admin/FleetViews';
import {
  CustomersView,
  ExpensesView,
  PaymentsView,
  ReportsView,
} from './components/admin/CrmAndFinanceViews';
import {
  HousekeepingView,
  MaintenanceView,
  SettingsView,
} from './components/admin/OpsAndSettingsViews';
import { BookingModal } from './components/admin/BookingModal';
import { AdminModule, RoomBooking } from './types/hotel';

function AppShell() {
  const { toastMessage } = useHotel();

  const [mode, setMode] = useState<'public' | 'admin'>(() => {
    return window.location.hash.startsWith('#/admin') ? 'admin' : 'public';
  });

  const [activeModule, setActiveModule] = useState<AdminModule>(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#/admin/')) {
      const seg = hash.slice('#/admin/'.length) as AdminModule;
      return seg || 'dashboard';
    }
    return 'dashboard';
  });

  const [darkMode, setDarkMode] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<RoomBooking | null>(null);
  const [defaultRoomId, setDefaultRoomId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (mode === 'admin' && darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [mode, darkMode]);

  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash;
      if (h.startsWith('#/admin/')) {
        setMode('admin');
        const mod = h.slice('#/admin/'.length) as AdminModule;
        if (mod) setActiveModule(mod);
      } else if (h === '#/admin') {
        setMode('admin');
      } else if (h === '' || h === '#/' || h === '#public') {
        setMode('public');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openAdmin = (mod: AdminModule = 'dashboard') => {
    setMode('admin');
    setActiveModule(mod);
    window.location.hash = `#/admin/${mod}`;
    window.scrollTo({ top: 0 });
  };

  const openPublic = () => {
    setMode('public');
    window.location.hash = '#/';
    window.scrollTo({ top: 0 });
  };

  const openNewBookingModal = (roomId?: string) => {
    setEditingBooking(null);
    setDefaultRoomId(roomId);
    setBookingModalOpen(true);
  };

  const openEditBookingModal = (booking: RoomBooking) => {
    setEditingBooking(booking);
    setDefaultRoomId(undefined);
    setBookingModalOpen(true);
  };

  const renderAdminModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardView onNavigate={openAdmin} onOpenPublicSite={openPublic} />;
      case 'website':
        return <WebsiteManagementView onPreviewPublic={openPublic} />;
      case 'gallery':
        return <GalleryManagementView />;
      case 'rooms':
        return <RoomsView onBookRoom={(roomId) => openNewBookingModal(roomId)} />;
      case 'room-bookings':
        return (
          <RoomBookingsView
            onOpenNewBooking={() => openNewBookingModal()}
            onEditBooking={openEditBookingModal}
          />
        );
      case 'food':
        return <FoodBeverageView />;
      case 'food-orders':
        return <FoodOrdersView />;
      case 'vehicles':
        return <VehiclesView onScheduleTransfer={() => openAdmin('vehicle-bookings')} />;
      case 'vehicle-bookings':
        return <VehicleBookingsView />;
      case 'customers':
        return <CustomersView />;
      case 'payments':
        return <PaymentsView />;
      case 'expenses':
        return <ExpensesView />;
      case 'housekeeping':
        return <HousekeepingView />;
      case 'maintenance':
        return <MaintenanceView />;
      case 'reports':
        return <ReportsView />;
      case 'settings':
        return <SettingsView />;
    }
  };

  return (
    <>
      {mode === 'public' ? (
        <PublicWebsite onOpenAdmin={() => openAdmin('dashboard')} />
      ) : (
        <AdminLayout
          activeModule={activeModule}
          onSelectModule={(mod) => openAdmin(mod)}
          onOpenPublicSite={openPublic}
          onOpenNewBooking={() => openNewBookingModal()}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
        >
          {renderAdminModule()}
        </AdminLayout>
      )}

      <BookingModal
        open={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        editingBooking={editingBooking}
        defaultRoomId={defaultRoomId}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm rounded shadow-lg border border-warm-champagne/40 font-label text-label-md flex items-center gap-gutter-sm no-print"
        >
          <span className="material-symbols-outlined text-warm-champagne text-title-md">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <HotelProvider>
      <AppShell />
    </HotelProvider>
  );
}
