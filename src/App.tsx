/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { AdminLoginPage } from './components/AdminLoginPage';
import { AdminPanel } from './components/AdminPanel';
import { BookingModal } from './components/BookingModal';
import { GuestLoginPage } from './components/GuestLoginPage';
import { GuestPortal } from './components/GuestPortal';
import { NotFoundPage } from './components/NotFoundPage';
import { PolicyModal } from './components/PolicyModal';
import { PublicHomepage } from './components/PublicHomepage';
import { ReceiptModal } from './components/ReceiptModal';
import { ServiceRequestModal } from './components/ServiceRequestModal';
import { CreateReservationInput, useHotelStore } from './hooks/useHotelStore';
import { PORTAL_TAB_PATHS } from './routes';
import {
  PolicyType,
  PortalTab,
  Reservation,
  RoomCategoryId,
  SearchCriteria,
  ServiceModalType,
} from './types';

function getPageTitle(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  if (clean === '/portal/login') return 'Guest Login — Grandview Hotel & Suites';
  if (clean === '/portal/stays') return 'My Stays — Guest Portal — Grandview';
  if (clean === '/portal/services') return 'Dining & Spa — Guest Portal — Grandview';
  if (clean === '/portal/billing') return 'Billing & Checkout — Guest Portal — Grandview';
  if (clean === '/portal') return 'Guest Portal — Grandview Hotel & Suites';
  if (clean === '/admin/login') return 'Admin Sign In — Grandview Hotel & Suites';
  if (clean.startsWith('/admin')) return 'Admin Panel — Grandview Hotel & Suites';
  if (clean === '/suites') return 'Suites & Residences — Grandview Hotel & Suites';
  if (clean === '/dining') return 'Dining & Culinary — Grandview Hotel & Suites';
  if (clean === '/services') return 'Chauffeur & Spa — Grandview Hotel & Suites';
  if (clean === '/gallery') return 'Gallery — Grandview Hotel & Suites';
  if (clean === '/about') return 'Our Story — Grandview Hotel & Suites';
  if (clean === '/contact') return 'Contact Admin — Grandview Hotel & Suites';
  if (clean === '/') return 'Grandview Hotel & Suites — Luxury Hospitality';
  return 'Page Not Found — Grandview Hotel & Suites';
}

function AppRoutes() {
  const store = useHotelStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>('RES-2027-0019');
  const [portalToast, setPortalToast] = useState<string | null>(null);

  const [bookingModalRoom, setBookingModalRoom] = useState<RoomCategoryId | null>(null);
  const [bookingModalMode, setBookingModalMode] = useState<'guest' | 'walkin'>('guest');
  const [serviceModal, setServiceModal] = useState<ServiceModalType>(null);
  const [receiptReservation, setReceiptReservation] = useState<Reservation | null>(null);
  const [policyModal, setPolicyModal] = useState<PolicyType>(null);

  const [searchCriteria, setSearchCriteria] = useState<SearchCriteria>({
    checkIn: '2026-12-18',
    checkOut: '2026-12-21',
    guestsLabel: '2 Adults · 0 Children',
    guestCount: 2,
    categoryFilter: 'All Categories',
    searched: false,
  });

  useEffect(() => {
    document.title = getPageTitle(location.pathname);
  }, [location.pathname]);

  const handleOpenPortal = (requestedService?: ServiceModalType) => {
    if (requestedService) {
      setServiceModal(requestedService);
      navigate('/portal/services');
    } else {
      navigate('/portal');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangePortalTab = (tab: PortalTab) => {
    navigate(PORTAL_TAB_PATHS[tab]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBooking = (roomCategoryId: RoomCategoryId, mode: 'guest' | 'walkin' = 'guest') => {
    setBookingModalMode(mode);
    setBookingModalRoom(roomCategoryId);
  };

  const handleConfirmBooking = (input: CreateReservationInput) => {
    const created = store.createReservation(input);
    setBookingModalRoom(null);

    if (bookingModalMode === 'guest') {
      setSelectedInvoiceId(created.id);
      setPortalToast(`Reservation ${created.id} created. Complete checkout below.`);
      navigate('/portal/billing');
    }
  };

  const handleSubmitDining = (
    items: { name: string; qty: number; price: number }[],
    notes: string
  ) => {
    const id = store.createDiningOrder(items, notes);
    setServiceModal(null);
    if (id) {
      setPortalToast(
        `In-room dining order #${id} queued for Room ${store.activeStay?.roomNumber || '402'}.`
      );
    }
  };

  const handleSubmitHousekeeping = (taskLabel: string, preferredTime: string, notes: string) => {
    store.createHousekeepingRequest(taskLabel, preferredTime, notes);
    setServiceModal(null);
    setPortalToast(
      `Housekeeping request (${taskLabel}) assigned for Room ${
        store.activeStay?.roomNumber || '402'
      }.`
    );
  };

  const handleSubmitTransport = (
    vehicleName: string,
    rate: number,
    dateLabel: string,
    timeLabel: string,
    destination: string,
    flightNumber: string
  ) => {
    const id = store.createTransportRequest(
      vehicleName,
      rate,
      dateLabel,
      timeLabel,
      destination,
      flightNumber
    );
    setServiceModal(null);
    if (id) {
      setPortalToast(`${vehicleName} dispatch request #${id} sent to the transport desk.`);
    }
  };

  const renderPublic = (
    activeSection: 'home' | 'suites' | 'dining' | 'services' | 'gallery' | 'about' | 'contact'
  ) => (
    <PublicHomepage
      activeSection={activeSection}
      searchCriteria={searchCriteria}
      onUpdateSearch={setSearchCriteria}
      availabilityByCategory={store.availabilityByCategory}
      onOpenBooking={(roomId) => handleOpenBooking(roomId, 'guest')}
      onOpenPortal={handleOpenPortal}
      onOpenErp={() => navigate('/admin/login')}
      onOpenPolicy={setPolicyModal}
    />
  );

  const renderPortal = (activeTab: PortalTab) => (
    <GuestPortal
      guest={store.state.guest}
      activeStay={store.activeStay}
      reservations={store.primaryReservations}
      serviceRequests={store.primaryServiceRequests}
      pendingIncidentalsTotal={store.pendingIncidentalsTotal}
      activeTab={activeTab}
      selectedInvoiceId={selectedInvoiceId}
      toastMessage={portalToast}
      onDismissToast={() => setPortalToast(null)}
      onChangeTab={handleChangePortalTab}
      onSelectInvoiceId={setSelectedInvoiceId}
      onOpenHome={() => navigate('/')}
      onOpenErp={() => navigate('/admin')}
      onOpenServiceModal={setServiceModal}
      onOpenReceipt={setReceiptReservation}
      onPayReservation={store.payReservation}
      onPayIncidentals={store.payIncidentals}
      onCancelReservation={(id) => {
        store.updateReservationStatus(id, 'Cancelled');
        setPortalToast(`Reservation ${id} has been cancelled.`);
      }}
      onCancelService={(id) => {
        store.updateServiceStatus(id, 'Cancelled');
        setPortalToast(`Service request #${id} has been cancelled.`);
      }}
    />
  );

  const renderAdmin = () => (
    <AdminPanel
      onOpenHome={() => navigate('/')}
      onOpenPortal={() => navigate('/portal')}
    />
  );

  return (
    <>
      <Routes>
        {/* Public Website Routes */}
        <Route path="/" element={renderPublic('home')} />
        <Route path="/suites" element={renderPublic('suites')} />
        <Route path="/dining" element={renderPublic('dining')} />
        <Route path="/services" element={renderPublic('services')} />
        <Route path="/gallery" element={renderPublic('gallery')} />
        <Route path="/about" element={renderPublic('about')} />
        <Route path="/contact" element={renderPublic('contact')} />

        {/* Guest Portal Routes */}
        <Route path="/portal/login" element={<GuestLoginPage />} />
        <Route path="/portal" element={renderPortal('overview')} />
        <Route path="/portal/stays" element={renderPortal('stays')} />
        <Route path="/portal/services" element={renderPortal('services')} />
        <Route path="/portal/billing" element={renderPortal('checkout')} />

        {/* Admin Panel Routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={renderAdmin()} />
        <Route path="/admin/overview" element={renderAdmin()} />
        <Route path="/admin/reservations" element={renderAdmin()} />
        <Route path="/admin/rooms" element={renderAdmin()} />
        <Route path="/admin/guests" element={renderAdmin()} />
        <Route path="/admin/dining" element={renderAdmin()} />
        <Route path="/admin/room-services" element={renderAdmin()} />
        <Route path="/admin/car-services" element={renderAdmin()} />
        <Route path="/admin/housekeeping" element={renderAdmin()} />
        <Route path="/admin/billing" element={renderAdmin()} />
        <Route path="/admin/staff" element={renderAdmin()} />
        <Route path="/admin/inventory" element={renderAdmin()} />
        <Route path="/admin/reports" element={renderAdmin()} />
        <Route path="/admin/notifications" element={renderAdmin()} />
        <Route path="/admin/settings" element={renderAdmin()} />
        <Route path="/admin/audit-logs" element={renderAdmin()} />
        <Route path="/erp" element={<Navigate to="/admin" replace />} />

        {/* Branded 404 Fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <BookingModal
        roomCategoryId={bookingModalRoom}
        searchCriteria={searchCriteria}
        guest={store.state.guest}
        availabilityByCategory={store.availabilityByCategory}
        mode={bookingModalMode}
        onClose={() => setBookingModalRoom(null)}
        onConfirm={handleConfirmBooking}
      />

      <ServiceRequestModal
        modalType={serviceModal}
        roomNumber={store.activeStay?.roomNumber || '402'}
        onClose={() => setServiceModal(null)}
        onSubmitDining={handleSubmitDining}
        onSubmitHousekeeping={handleSubmitHousekeeping}
        onSubmitTransport={handleSubmitTransport}
      />

      <ReceiptModal
        reservation={receiptReservation}
        onClose={() => setReceiptReservation(null)}
      />

      <PolicyModal policyType={policyModal} onClose={() => setPolicyModal(null)} />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
