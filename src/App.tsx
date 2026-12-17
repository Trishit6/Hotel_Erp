/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { BookingModal } from './components/BookingModal';
import { GuestPortal } from './components/GuestPortal';
import { PolicyModal } from './components/PolicyModal';
import { PublicHomepage } from './components/PublicHomepage';
import { ReceiptModal } from './components/ReceiptModal';
import { ServiceRequestModal } from './components/ServiceRequestModal';
import { StaffERP } from './components/StaffERP';
import { CreateReservationInput, useHotelStore } from './hooks/useHotelStore';
import {
  AppView,
  PolicyType,
  PortalTab,
  Reservation,
  RoomCategoryId,
  SearchCriteria,
  ServiceModalType,
} from './types';

function readInitialView(): AppView {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'portal') return 'portal';
  if (hash === 'erp') return 'erp';
  return 'home';
}

export default function App() {
  const store = useHotelStore();

  const [view, setView] = useState<AppView>(readInitialView);
  const [portalTab, setPortalTab] = useState<PortalTab>('overview');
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

  // Sync document title & browser hash on view change
  useEffect(() => {
    if (view === 'portal') {
      document.title = 'Guest Portal — Grandview Hotel & Suites';
      if (window.location.hash !== '#/portal') window.history.replaceState(null, '', '#/portal');
    } else if (view === 'erp') {
      document.title = 'Staff ERP — Grandview Hotel & Suites';
      if (window.location.hash !== '#/erp') window.history.replaceState(null, '', '#/erp');
    } else {
      document.title = 'Grandview Hotel & Suites — Luxury Hospitality';
      if (window.location.hash === '#/portal' || window.location.hash === '#/erp') {
        window.history.replaceState(null, '', '#/');
      }
    }
  }, [view]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
      if (hash === 'portal') setView('portal');
      else if (hash === 'erp') setView('erp');
      else if (hash === '' || hash === 'top') setView('home');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPortal = (requestedService?: ServiceModalType) => {
    if (requestedService) {
      setPortalTab('services');
      setServiceModal(requestedService);
    } else {
      setPortalTab('overview');
    }
    navigateTo('portal');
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
      setPortalTab('otp-payment');
      setPortalToast(
        `Reservation ${created.id} created. Verify your OTP or complete checkout below.`
      );
      navigateTo('portal');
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

  return (
    <>
      {view === 'home' && (
        <PublicHomepage
          searchCriteria={searchCriteria}
          onUpdateSearch={setSearchCriteria}
          availabilityByCategory={store.availabilityByCategory}
          onOpenBooking={(roomId) => handleOpenBooking(roomId, 'guest')}
          onOpenPortal={handleOpenPortal}
          onOpenErp={() => navigateTo('erp')}
          onOpenPolicy={setPolicyModal}
        />
      )}

      {view === 'portal' && (
        <GuestPortal
          guest={store.state.guest}
          activeStay={store.activeStay}
          reservations={store.primaryReservations}
          serviceRequests={store.primaryServiceRequests}
          pendingIncidentalsTotal={store.pendingIncidentalsTotal}
          activeTab={portalTab}
          selectedInvoiceId={selectedInvoiceId}
          toastMessage={portalToast}
          onDismissToast={() => setPortalToast(null)}
          onChangeTab={setPortalTab}
          onSelectInvoiceId={setSelectedInvoiceId}
          onOpenHome={() => navigateTo('home')}
          onOpenErp={() => navigateTo('erp')}
          onOpenServiceModal={setServiceModal}
          onOpenReceipt={setReceiptReservation}
          onVerifyOtp={store.verifyGuestOtp}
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
      )}

      {view === 'erp' && (
        <StaffERP
          reservations={store.state.reservations}
          serviceRequests={store.state.serviceRequests}
          availabilityByCategory={store.availabilityByCategory}
          occupiedRoomsCount={store.occupiedRoomsCount}
          onOpenHome={() => navigateTo('home')}
          onOpenPortal={() => handleOpenPortal()}
          onOpenWalkInBooking={() => handleOpenBooking('deluxe-king', 'walkin')}
          onOpenReceipt={setReceiptReservation}
          onUpdateReservationStatus={store.updateReservationStatus}
          onMarkPaid={store.payReservation}
          onUpdateServiceStatus={store.updateServiceStatus}
          onResetDemoData={store.resetDemoData}
        />
      )}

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
