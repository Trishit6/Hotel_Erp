import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Car,
  Check,
  ConciergeBell,
  Copy,
  ReceiptText,
  Bath,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { PAYMENT_METHODS, ROOM_MAP } from '../data/hotelData';
import {
  GuestProfile,
  OtpChannel,
  PortalTab,
  Reservation,
  ServiceModalType,
  ServiceRequest,
} from '../types';
import {
  calculateInvoiceBreakdown,
  calculateNights,
  formatCompactRange,
  formatCurrency,
  formatDateRange,
  formatShortDate,
} from '../utils/format';
import { ResilientImage } from './ResilientImage';
import { getReservationTone, getServiceTone, StatusBadge } from './StatusBadge';

interface GuestPortalProps {
  guest: GuestProfile;
  activeStay: Reservation | undefined;
  reservations: Reservation[];
  serviceRequests: ServiceRequest[];
  pendingIncidentalsTotal: number;
  activeTab: PortalTab;
  selectedInvoiceId: string;
  toastMessage: string | null;
  onDismissToast: () => void;
  onChangeTab: (tab: PortalTab) => void;
  onSelectInvoiceId: (id: string) => void;
  onOpenHome: () => void;
  onOpenErp: () => void;
  onOpenServiceModal: (type: ServiceModalType) => void;
  onOpenReceipt: (reservation: Reservation) => void;
  onVerifyOtp: (channel: OtpChannel, phone: string, code: string) => void;
  onPayReservation: (reservationId: string, paymentMethod: string) => void;
  onPayIncidentals: (reservationId: string) => void;
  onCancelReservation: (reservationId: string) => void;
  onCancelService: (serviceId: string) => void;
}

const PORTAL_TABS: { id: PortalTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'otp-payment', label: 'OTP & Checkout' },
  { id: 'services', label: 'Hotel Services' },
];

export function GuestPortal({
  guest,
  activeStay,
  reservations,
  serviceRequests,
  pendingIncidentalsTotal,
  activeTab,
  selectedInvoiceId,
  toastMessage,
  onDismissToast,
  onChangeTab,
  onSelectInvoiceId,
  onOpenHome,
  onOpenErp,
  onOpenServiceModal,
  onOpenReceipt,
  onVerifyOtp,
  onPayReservation,
  onPayIncidentals,
  onCancelReservation,
  onCancelService,
}: GuestPortalProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [wifiCopied, setWifiCopied] = useState(false);
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(null);
  const [confirmCancelResId, setConfirmCancelResId] = useState<string | null>(null);

  // OTP state
  const [otpChannel, setOtpChannel] = useState<OtpChannel>('SMS');
  const [otpPhone, setOtpPhone] = useState(guest.phone);
  const [otpCode, setOtpCode] = useState(guest.lastVerifiedCode || '482910');
  const [expectedOtp, setExpectedOtp] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(28);
  const [otpFeedback, setOtpFeedback] = useState<{
    tone: 'success' | 'info' | 'error';
    text: string;
  }>({
    tone: 'success',
    text: 'Verified via SMS OTP (Preview verification active).',
  });

  // Checkout state
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [justPaidBanner, setJustPaidBanner] = useState<string | null>(null);

  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOtpPhone(guest.phone);
  }, [guest.phone]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const firstName = guest.name.trim().split(/\s+/)[0] || 'Guest';

  const otherReservations = useMemo(() => {
    if (!activeStay) return reservations;
    return reservations.filter((r) => r.id !== activeStay.id);
  }, [reservations, activeStay]);

  const checkoutOptions = useMemo(() => {
    const list: { id: string; label: string }[] = [];
    for (const r of reservations) {
      if (r.id === activeStay?.id && r.paymentStatus === 'Paid') continue;
      if (r.status === 'Cancelled' && r.paymentStatus !== 'Pending') continue;
      const room = ROOM_MAP[r.roomCategoryId];
      list.push({
        id: r.id,
        label: `${r.id} · ${room.name} (${r.paymentStatus})`,
      });
    }
    if (activeStay && pendingIncidentalsTotal > 0) {
      list.push({
        id: 'INCIDENTALS',
        label: `Room ${activeStay.roomNumber || '402'} Incidentals (${formatCurrency(
          pendingIncidentalsTotal
        )} due)`,
      });
    }
    return list;
  }, [reservations, activeStay, pendingIncidentalsTotal]);

  const effectiveCheckoutId = useMemo(() => {
    if (checkoutOptions.some((o) => o.id === selectedInvoiceId)) return selectedInvoiceId;
    return checkoutOptions[0]?.id ?? '';
  }, [checkoutOptions, selectedInvoiceId]);

  const selectedCheckoutReservation = useMemo(
    () => reservations.find((r) => r.id === effectiveCheckoutId),
    [reservations, effectiveCheckoutId]
  );

  const activeStayRoom = activeStay ? ROOM_MAP[activeStay.roomCategoryId] : undefined;
  const activeStayNights = activeStay ? calculateNights(activeStay.checkIn, activeStay.checkOut) : 0;
  const activeStayRoomTotal = activeStay ? activeStay.nightlyRate * activeStayNights : 0;

  const unpaidIncidentalsItems = useMemo(() => {
    if (!activeStay) return [];
    return serviceRequests.filter(
      (sr) =>
        sr.reservationId === activeStay.id &&
        sr.billedToIncidentals &&
        !sr.incidentalsPaid &&
        sr.status !== 'Cancelled'
    );
  }, [activeStay, serviceRequests]);

  const handleCopyWifi = async () => {
    if (!activeStay?.wifiCode) return;
    try {
      await navigator.clipboard.writeText(activeStay.wifiCode);
    } catch {
      // Clipboard may be blocked in restricted iframes; still display feedback.
    }
    setWifiCopied(true);
    window.setTimeout(() => setWifiCopied(false), 1800);
  };

  const handleSwitchChannel = (channel: OtpChannel) => {
    setOtpChannel(channel);
    setOtpFeedback({
      tone: 'info',
      text: `Channel switched to ${channel} OTP. Enter a 6-digit code or resend below.`,
    });
  };

  const handleResendOtp = () => {
    const generated = String(Math.floor(100000 + Math.random() * 900000));
    setExpectedOtp(generated);
    setOtpCode(generated);
    setResendSeconds(30);
    setOtpFeedback({
      tone: 'info',
      text: `New ${otpChannel} code dispatched to ${otpPhone}. Preview code: ${generated}.`,
    });
  };

  const handleVerifyOtp = () => {
    const cleaned = otpCode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setOtpFeedback({
        tone: 'error',
        text: 'Please enter a valid 6-digit numeric verification code.',
      });
      return;
    }
    if (expectedOtp && cleaned !== expectedOtp) {
      setOtpFeedback({
        tone: 'error',
        text: `Code does not match the latest preview code (${expectedOtp}).`,
      });
      return;
    }
    onVerifyOtp(otpChannel, otpPhone, cleaned);
    setExpectedOtp(null);
    setOtpFeedback({
      tone: 'success',
      text: `Code ${cleaned} verified via ${otpChannel} OTP for ${otpPhone}.`,
    });
  };

  const handleCheckoutPay = () => {
    if (effectiveCheckoutId === 'INCIDENTALS' && activeStay) {
      const paidAmount = pendingIncidentalsTotal;
      onPayIncidentals(activeStay.id);
      setJustPaidBanner(
        `Incidentals of ${formatCurrency(paidAmount)} settled for Room ${
          activeStay.roomNumber || '402'
        }.`
      );
      return;
    }
    if (selectedCheckoutReservation && selectedCheckoutReservation.paymentStatus === 'Pending') {
      onPayReservation(selectedCheckoutReservation.id, paymentMethod);
      setJustPaidBanner(
        `Payment recorded. Receipt #${selectedCheckoutReservation.invoiceId} is ready to print or download.`
      );
    }
  };

  const openInvoiceFor = (id: string) => {
    setJustPaidBanner(null);
    onSelectInvoiceId(id);
    onChangeTab('otp-payment');
  };

  const activeRoomNumber = activeStay?.roomNumber || '402';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Clean White Portal Header */}
      <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface-container-lowest pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl h-16 flex items-center justify-between gap-gutter-sm sm:gap-gutter-md">
          <div className="flex items-center gap-gutter-lg min-w-0">
            <button
              type="button"
              onClick={onOpenHome}
              className="flex items-center gap-2 font-headline text-headline-sm text-light-on-surface min-w-0 rounded"
            >
              <span className="w-2 h-2 rounded-full bg-light-gold shrink-0" aria-hidden="true" />
              <span className="truncate sm:whitespace-nowrap">
                <span className="sm:hidden">Guest Portal</span>
                <span className="hidden sm:inline">Grandview Guest Portal</span>
              </span>
            </button>

            <nav
              aria-label="Customer portal navigation"
              className="hidden md:flex items-center gap-gutter-xs"
            >
              {PORTAL_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChangeTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`px-3.5 py-1.5 rounded-lg font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-light-primary-tint text-light-primary-container'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onOpenHome}
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low font-label text-label-sm transition-colors whitespace-nowrap shrink-0"
            >
              Hotel Website
            </button>

            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label={`Guest profile: ${guest.name}`}
                className="flex items-center gap-1.5 sm:gap-2 min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0"
              >
                <BadgeCheck className="w-4 h-4 text-light-success shrink-0" aria-hidden="true" />
                <span className="font-label text-label-md text-light-on-surface max-w-[110px] sm:max-w-none truncate">
                  <span className="sm:hidden">{firstName}</span>
                  <span className="hidden sm:inline">{guest.name}</span>
                </span>
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-xl z-50"
                >
                  <div className="pb-3 border-b border-light-outline-variant">
                    <p className="font-title text-title-sm text-light-on-surface">{guest.name}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {guest.email}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {guest.phone}
                    </p>
                    <p className="font-label text-label-sm text-light-on-gold-container mt-1.5">
                      {guest.membershipTier} · {guest.staysCount} Stays
                    </p>
                  </div>
                  <div className="pt-2 flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onChangeTab('otp-payment');
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low"
                    >
                      Phone &amp; OTP Verification ({guest.otpChannel})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenHome();
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low sm:hidden"
                    >
                      Hotel Website
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenErp();
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg font-body text-body-sm text-light-primary hover:bg-light-primary-tint"
                    >
                      Switch to Admin Panel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <nav
          aria-label="Mobile portal navigation"
          className="md:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar"
        >
          {PORTAL_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`flex-1 min-h-[40px] px-2.5 py-1.5 rounded-lg font-label text-label-sm sm:text-label-md whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-light-primary-tint text-light-primary-container'
                    : 'text-light-on-surface-variant'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-md lg:px-gutter-xl pt-gutter-lg pb-[max(2rem,env(safe-area-inset-bottom))] sm:py-gutter-xl flex flex-col gap-gutter-lg sm:gap-gutter-xl">
        {/* Personalized Editorial Greeting */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-gold-container">
              Active Guest Stay
            </span>
            <h1 className="font-display text-display-sm-mobile md:text-display-sm text-light-on-surface">
              Welcome back, {firstName}
            </h1>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap gap-gutter-sm">
            <button
              type="button"
              onClick={() => onChangeTab('services')}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap"
            >
              <ConciergeBell className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg">Request Service</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('otp-payment')}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
            >
              <ReceiptText className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg">Invoice &amp; Checkout</span>
            </button>
          </div>
        </div>

        {/* Dismissible Action Toast */}
        {toastMessage && (
          <div
            role="status"
            className="rounded-lg border border-light-outline-variant bg-light-info-container px-gutter-md py-3 text-light-on-info-container font-body text-body-md flex items-center justify-between gap-gutter-md"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={onDismissToast}
              aria-label="Dismiss message"
              className="p-1 rounded hover:bg-light-surface-container-lowest/40 transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Prominent Active Stay Hero Card */}
        {activeStay && activeStayRoom ? (
          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-4">
              <ResilientImage
                src={activeStayRoom.image}
                alt={`${activeStayRoom.name} ${activeStay.roomNumber ? `Room ${activeStay.roomNumber}` : ''}`}
                fallbackLabel={activeStayRoom.name}
                className="w-full h-48 sm:h-56 lg:h-full object-cover"
              />
            </div>

            <div className="lg:col-span-8 p-gutter-md sm:p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-md sm:gap-gutter-lg">
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="font-mono text-mono-md text-light-primary tabular-nums">
                    {activeStay.id}
                  </span>
                  <StatusBadge
                    label={activeStay.status}
                    tone={getReservationTone(activeStay.status)}
                  />
                  <StatusBadge
                    label={
                      activeStay.otpVerified
                        ? `${activeStay.otpChannel} OTP Verified`
                        : 'Pending OTP'
                    }
                    tone={activeStay.otpVerified ? 'success' : 'warning'}
                  />
                </div>
                <h2 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
                  {activeStay.roomNumber ? `Room ${activeStay.roomNumber} · ` : ''}
                  {activeStayRoom.name}
                </h2>
                <div className="flex flex-wrap items-center gap-2 font-body text-body-md text-light-on-surface-variant">
                  <span>
                    {activeStayRoom.sqm} sqm · {activeStayRoom.viewLabel}
                    {activeStay.wifiCode
                      ? ` · Wi-Fi Network: Grandview-Guest (Code: ${activeStay.wifiCode})`
                      : ''}
                  </span>
                  {activeStay.wifiCode && (
                    <button
                      type="button"
                      onClick={handleCopyWifi}
                      className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
                    >
                      {wifiCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">Check-in</p>
                  <p className="font-title text-title-md text-light-on-surface tabular-nums">
                    {formatShortDate(activeStay.checkIn)}
                  </p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">Check-out</p>
                  <p className="font-title text-title-md text-light-on-surface tabular-nums">
                    {formatShortDate(activeStay.checkOut)}
                  </p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Room Total
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenReceipt(activeStay)}
                    className="font-mono text-mono-md text-light-on-surface hover:text-light-primary hover:underline tabular-nums text-left"
                  >
                    {formatCurrency(activeStayRoomTotal)} {activeStay.paymentStatus}
                  </button>
                </div>
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Incidentals
                  </p>
                  {pendingIncidentalsTotal > 0 ? (
                    <button
                      type="button"
                      onClick={() => openInvoiceFor('INCIDENTALS')}
                      className="font-mono text-mono-md text-light-primary hover:underline tabular-nums text-left"
                    >
                      {formatCurrency(pendingIncidentalsTotal)} Pending
                    </button>
                  ) : (
                    <p className="font-mono text-mono-md text-light-success tabular-nums">
                      ₹0.00 Settled
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center">
            <h2 className="font-headline text-headline-md text-light-on-surface mb-1">
              No active reservation found
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mb-gutter-md">
              Explore our sunlit suites to schedule your next stay at Grandview.
            </p>
            <button
              type="button"
              onClick={onOpenHome}
              className="px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Browse Suites
            </button>
          </section>
        )}

        {/* Tab 1: Overview (Asymmetric 8/4 Split) */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left 8 Cols: Upcoming & Past Reservations */}
            <section className="lg:col-span-8 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-md">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Upcoming &amp; Past Reservations
                </h2>
                <button
                  type="button"
                  onClick={onOpenHome}
                  className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                >
                  + Book Another Stay
                </button>
              </div>

              {otherReservations.length === 0 ? (
                <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">
                  No additional upcoming or past reservations yet.
                </div>
              ) : (
                <div className="flex flex-col gap-gutter-md">
                  {otherReservations.map((res) => {
                    const room = ROOM_MAP[res.roomCategoryId];
                    const nights = calculateNights(res.checkIn, res.checkOut);
                    const baseTotal = res.nightlyRate * nights;
                    const adultText = res.guestsLabel.replace(' · 0 Children', '');
                    const isConfirmingCancel = confirmCancelResId === res.id;

                    return (
                      <article
                        key={res.id}
                        className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md flex flex-col gap-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                          <div className="flex items-center gap-gutter-sm sm:gap-gutter-md min-w-0">
                            <ResilientImage
                              src={room.image}
                              alt={room.name}
                              fallbackLabel={room.shortName}
                              className="w-16 h-14 sm:w-20 sm:h-16 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                <span
                                  className={`font-mono text-mono-sm tabular-nums ${
                                    res.status === 'Completed' || res.status === 'Cancelled'
                                      ? 'text-light-on-surface-variant'
                                      : 'text-light-primary'
                                  }`}
                                >
                                  {res.id}
                                </span>
                                <StatusBadge
                                  label={res.status}
                                  tone={getReservationTone(res.status)}
                                />
                                {res.paymentStatus === 'Paid' && res.status === 'Confirmed' && (
                                  <StatusBadge label="Paid" tone="primary" />
                                )}
                              </div>
                              <p className="font-title text-title-md text-light-on-surface truncate">
                                {res.roomNumber ? `Room ${res.roomNumber} · ` : ''}
                                {room.name}
                              </p>
                              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                {formatDateRange(res.checkIn, res.checkOut)} · {nights}{' '}
                                {nights === 1 ? 'Night' : 'Nights'}
                                {res.status === 'Confirmed' ? ` · ${adultText}` : ''}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between sm:flex-col sm:items-end gap-1.5 pt-2 border-t border-light-outline-variant sm:pt-0 sm:border-t-0 shrink-0">
                            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                              {formatCurrency(baseTotal)}
                            </span>
                            <div className="flex flex-wrap items-center gap-3">
                              {res.status === 'Confirmed' && res.paymentStatus === 'Pending' ? (
                                <button
                                  type="button"
                                  onClick={() => openInvoiceFor(res.id)}
                                  className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
                                >
                                  Pay &amp; View Invoice
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => onOpenReceipt(res)}
                                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary hover:underline whitespace-nowrap"
                                >
                                  Receipt #{res.invoiceId}
                                </button>
                              )}
                              {res.status === 'Confirmed' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmCancelResId(isConfirmingCancel ? null : res.id)
                                  }
                                  className="font-label text-label-sm text-light-error hover:underline whitespace-nowrap"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {isConfirmingCancel && (
                          <div className="rounded-lg bg-light-error-container px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-body-sm text-light-on-error-container">
                            <span>Cancel reservation {res.id}?</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmCancelResId(null)}
                                className="px-2.5 py-1 rounded bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm"
                              >
                                Keep Stay
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onCancelReservation(res.id);
                                  setConfirmCancelResId(null);
                                }}
                                className="px-2.5 py-1 rounded bg-light-error text-light-on-error font-label text-label-sm"
                              >
                                Confirm Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Right 4 Cols: Service Activity & Notifications on Soft Beige */}
            <aside className="lg:col-span-4 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Service Activity &amp; Alerts
                </h2>
              </div>

              {serviceRequests.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  No service requests yet. Use Hotel Services to order dining, housekeeping, or a
                  chauffeur transfer.
                </p>
              ) : (
                <div className="flex flex-col gap-gutter-sm">
                  {serviceRequests.slice(0, 6).map((sr) => {
                    const expanded = expandedServiceId === sr.id;
                    const canCancel = sr.status === 'Requested' || sr.status === 'Preparing';
                    return (
                      <div
                        key={sr.id}
                        className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedServiceId(expanded ? null : sr.id)}
                          aria-expanded={expanded}
                          className="w-full text-left"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-title text-title-sm text-light-on-surface truncate">
                              {sr.title}
                            </span>
                            <StatusBadge label={sr.status} tone={getServiceTone(sr.status)} />
                          </div>
                          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                            {sr.summary}
                          </p>
                        </button>

                        {expanded && (
                          <div className="mt-2 pt-2 border-t border-light-outline-variant flex flex-col gap-2">
                            {sr.details && (
                              <p className="font-body text-body-sm text-light-on-surface-variant">
                                {sr.details}
                              </p>
                            )}
                            <div className="flex items-center justify-between gap-2 text-body-sm">
                              <span className="text-light-on-surface-variant tabular-nums">
                                Logged {sr.createdAtLabel}
                              </span>
                              {canCancel && (
                                <button
                                  type="button"
                                  onClick={() => onCancelService(sr.id)}
                                  className="font-label text-label-sm text-light-error hover:underline"
                                >
                                  Cancel Request
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </aside>
          </div>
        )}

        {/* Tab 2: OTP Verification & Online Checkout */}
        {activeTab === 'otp-payment' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl items-start">
            {/* Left: SMS & WhatsApp OTP Verification */}
            <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                SMS &amp; WhatsApp OTP Verification
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Verify your mobile number for express digital check-in and booking security.
              </p>

              <div className="flex gap-gutter-sm">
                {(['SMS', 'WhatsApp'] as OtpChannel[]).map((ch) => {
                  const active = otpChannel === ch;
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => handleSwitchChannel(ch)}
                      className={`flex-1 min-h-[44px] py-2 rounded-lg border font-label text-label-md transition-colors whitespace-nowrap ${
                        active
                          ? 'border-light-primary bg-light-primary text-light-on-primary'
                          : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      {ch} OTP
                    </button>
                  );
                })}
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Phone Number</span>
                <input
                  type="tel"
                  value={otpPhone}
                  onChange={(e) => setOtpPhone(e.target.value)}
                  className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  6-Digit Verification Code
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md tracking-widest text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary tabular-nums"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                {resendSeconds > 0 ? (
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    Resend available in 00:{String(resendSeconds).padStart(2, '0')}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="min-h-[40px] font-label text-label-md text-light-primary hover:underline"
                  >
                    Resend {otpChannel} Code
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  className="min-h-[44px] px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors whitespace-nowrap"
                >
                  Verify OTP
                </button>
              </div>

              <div
                role="status"
                className={`rounded-lg border border-light-outline-variant px-gutter-md py-2 font-body text-body-sm ${
                  otpFeedback.tone === 'success'
                    ? 'bg-light-success-container text-light-on-success-container'
                    : otpFeedback.tone === 'error'
                      ? 'bg-light-error-container text-light-on-error-container'
                      : 'bg-light-info-container text-light-on-info-container'
                }`}
              >
                {otpFeedback.text}
              </div>
            </section>

            {/* Right: Reservation Invoice & Checkout */}
            <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Reservation Invoice &amp; Checkout
                </h2>
              </div>

              {checkoutOptions.length > 1 && (
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    Select Folio
                  </span>
                  <select
                    value={effectiveCheckoutId}
                    onChange={(e) => {
                      setJustPaidBanner(null);
                      onSelectInvoiceId(e.target.value);
                    }}
                    className="w-full min-w-0 rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  >
                    {checkoutOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {effectiveCheckoutId === 'INCIDENTALS' && activeStay ? (
                <>
                  <div className="flex flex-col gap-2 border-b border-light-outline-variant pb-gutter-md font-body text-body-md tabular-nums">
                    {unpaidIncidentalsItems.map((item) => (
                      <div key={item.id} className="flex justify-between gap-gutter-md">
                        <span className="truncate">{item.title}</span>
                        <span className="font-mono whitespace-nowrap">
                          {formatCurrency(item.amount)}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between font-title text-title-md pt-2">
                      <span>Final Payable Amount</span>
                      <span className="font-mono">{formatCurrency(pendingIncidentalsTotal)}</span>
                    </div>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-light-on-surface">
                      Payment Method
                    </span>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full min-w-0 rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    >
                      {PAYMENT_METHODS.map((method) => (
                        <option key={method} value={method}>
                          {method}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    disabled={pendingIncidentalsTotal <= 0}
                    onClick={handleCheckoutPay}
                    className="w-full min-h-[44px] py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-50 font-label text-label-lg transition-colors tabular-nums"
                  >
                    Settle {formatCurrency(pendingIncidentalsTotal)}
                  </button>
                </>
              ) : selectedCheckoutReservation ? (
                (() => {
                  const room = ROOM_MAP[selectedCheckoutReservation.roomCategoryId];
                  const includeTax = selectedCheckoutReservation.id !== 'RES-2026-0511';
                  const { subtotal, tax, discount, total } = calculateInvoiceBreakdown(
                    selectedCheckoutReservation,
                    includeTax
                  );
                  const isPaid = selectedCheckoutReservation.paymentStatus === 'Paid';
                  return (
                    <>
                      <div className="flex flex-col gap-2 border-b border-light-outline-variant pb-gutter-md font-body text-body-md tabular-nums">
                        <div className="flex flex-wrap justify-between gap-x-gutter-md gap-y-1">
                          <span className="min-w-0">
                            {room.name} (
                            {formatCompactRange(
                              selectedCheckoutReservation.checkIn,
                              selectedCheckoutReservation.checkOut
                            )}
                            )
                          </span>
                          <span className="font-mono whitespace-nowrap">
                            {formatCurrency(subtotal)}
                          </span>
                        </div>
                        {tax > 0 && (
                          <div className="flex justify-between gap-gutter-md text-light-on-surface-variant">
                            <span>City Occupancy &amp; VAT (12%)</span>
                            <span className="font-mono">{formatCurrency(tax)}</span>
                          </div>
                        )}
                        {discount > 0 && (
                          <div className="flex justify-between gap-gutter-md text-light-success">
                            <span>Returning Guest Discount</span>
                            <span className="font-mono">{formatCurrency(-discount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-title text-title-md pt-2">
                          <span>{isPaid ? 'Total Settled' : 'Final Payable Amount'}</span>
                          <span className="font-mono">{formatCurrency(total)}</span>
                        </div>
                      </div>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-md text-light-on-surface">
                          Payment Method
                        </span>
                        <select
                          value={paymentMethod}
                          disabled={isPaid}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface disabled:opacity-60 focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                        >
                          {PAYMENT_METHODS.map((method) => (
                            <option key={method} value={method}>
                              {method}
                            </option>
                          ))}
                        </select>
                      </label>

                      {isPaid ? (
                        <button
                          type="button"
                          onClick={() => onOpenReceipt(selectedCheckoutReservation)}
                          className="w-full min-h-[44px] py-2.5 rounded-lg border border-light-primary bg-light-primary-tint text-light-primary-container hover:bg-light-primary hover:text-light-on-primary font-label text-label-lg transition-colors"
                        >
                          View Receipt #{selectedCheckoutReservation.invoiceId}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleCheckoutPay}
                          className="w-full min-h-[44px] py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors tabular-nums"
                        >
                          Pay {formatCurrency(total)}
                        </button>
                      )}
                    </>
                  );
                })()
              ) : (
                <p className="font-body text-body-md text-light-on-surface-variant">
                  All reservations and incidentals are settled.
                </p>
              )}

              {justPaidBanner && (
                <div
                  role="status"
                  className="rounded-lg bg-light-success-container text-light-on-success-container px-gutter-md py-2 font-body text-body-sm flex items-center justify-between gap-2"
                >
                  <span>{justPaidBanner}</span>
                  {selectedCheckoutReservation &&
                    selectedCheckoutReservation.paymentStatus === 'Paid' && (
                      <button
                        type="button"
                        onClick={() => onOpenReceipt(selectedCheckoutReservation)}
                        className="font-label text-label-sm underline whitespace-nowrap"
                      >
                        Open Receipt
                      </button>
                    )}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab 3: Customer Services */}
        {activeTab === 'services' && (
          <div className="flex flex-col gap-gutter-xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md sm:gap-gutter-lg items-stretch">
              <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg flex flex-col justify-between gap-gutter-md">
                <div>
                  <UtensilsCrossed
                    className="w-6 h-6 text-light-primary mb-gutter-sm"
                    aria-hidden="true"
                  />
                  <h3 className="font-headline text-headline-sm text-light-on-surface mb-1">
                    Order Food &amp; Beverage
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Browse breakfast, lunch, dinner, and beverages delivered to Room{' '}
                    {activeRoomNumber}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenServiceModal('dining')}
                  className="w-full min-h-[44px] py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors"
                >
                  Place F&amp;B Order
                </button>
              </article>

              <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg flex flex-col justify-between gap-gutter-md">
                <div>
                  <Bath className="w-6 h-6 text-light-primary mb-gutter-sm" aria-hidden="true" />
                  <h3 className="font-headline text-headline-sm text-light-on-surface mb-1">
                    Request Room Service
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Schedule housekeeping refresh, extra pillows, laundry pickup, or maintenance.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenServiceModal('housekeeping')}
                  className="w-full min-h-[44px] py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors"
                >
                  Request Housekeeping
                </button>
              </article>

              <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg flex flex-col justify-between gap-gutter-md">
                <div>
                  <Car className="w-6 h-6 text-light-primary mb-gutter-sm" aria-hidden="true" />
                  <h3 className="font-headline text-headline-sm text-light-on-surface mb-1">
                    Request Transportation
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Book a private sedan or airport shuttle with live driver assignment.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenServiceModal('transport')}
                  className="w-full min-h-[44px] py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors"
                >
                  Book Car Transfer
                </button>
              </article>
            </div>

            {serviceRequests.length > 0 && (
              <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-gutter-md sm:p-gutter-lg">
                <div className="flex items-center justify-between gap-2 mb-gutter-md">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Active &amp; Recent Requests
                  </h2>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {serviceRequests.length} total
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
                  {serviceRequests.slice(0, 6).map((sr) => (
                    <div
                      key={sr.id}
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-title text-title-sm text-light-on-surface truncate">
                            {sr.title}
                          </span>
                          <StatusBadge label={sr.status} tone={getServiceTone(sr.status)} />
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                          {sr.summary}
                        </p>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {sr.assignedTo ? `Desk: ${sr.assignedTo} · ` : ''}
                        {sr.createdAtLabel}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
