import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bath,
  Car,
  Check,
  ChevronDown,
  ConciergeBell,
  Copy,
  KeyRound,
  Menu,
  MessageCircle,
  Moon,
  UtensilsCrossed,
  Wifi,
  X,
} from 'lucide-react';
import { PAYMENT_METHODS, ROOM_MAP } from '../data/hotelData';
import {
  GuestProfile,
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
import { ConciergeDrawer } from './ConciergeDrawer';
import { GrandviewCrest } from './GuestBrand';
import { Reveal3D, Tilt3DCard } from './Motion3D';
import { ResilientImage } from './ResilientImage';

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
  onPayReservation: (reservationId: string, paymentMethod: string) => void;
  onPayIncidentals: (reservationId: string) => void;
  onCancelReservation: (reservationId: string) => void;
  onCancelService: (serviceId: string) => void;
}

const PORTAL_TABS: { id: PortalTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'stays', label: 'My Stays' },
  { id: 'services', label: 'Dining & Spa' },
  { id: 'checkout', label: 'Billing & Checkout' },
];

function getFloorOrdinal(roomNumber?: string): string {
  if (!roomNumber) return '';
  const match = roomNumber.match(/^\d/);
  if (!match) return '';
  const num = Number(match[0]);
  if (Number.isNaN(num) || num <= 0) return '';
  if (num === 1) return '1st floor';
  if (num === 2) return '2nd floor';
  if (num === 3) return '3rd floor';
  return `${num}th floor`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'G';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatHumanService(sr: ServiceRequest): {
  heading: string;
  narrative: string;
  badgeLabel: string;
  badgeClass: string;
  dotClass: string;
} {
  // Hand-crafted warm storytelling for seeded active requests
  if (sr.id === 'FNB-4091') {
    return {
      heading: 'In-Room Dining',
      narrative: 'Chef Marcus is preparing your Grilled Sea Bass & Sparkling Water',
      badgeLabel: sr.status === 'Preparing' ? 'Arriving in ~15 mins' : sr.status,
      badgeClass:
        sr.status === 'Preparing'
          ? 'bg-guest-terracotta-tint text-guest-terracotta-ink'
          : sr.status === 'Cancelled'
            ? 'bg-[#FDECEC] text-[#6E1919]'
            : 'bg-guest-forest-tint text-guest-forest',
      dotClass:
        sr.status === 'Preparing'
          ? 'bg-guest-terracotta'
          : sr.status === 'Cancelled'
            ? 'bg-[#B83A3A]'
            : 'bg-guest-forest',
    };
  }
  if (sr.id === 'TRP-118') {
    return {
      heading: 'Airport Sedan',
      narrative: 'Driver Raj is assigned for your departure transfer',
      badgeLabel: sr.status === 'Assigned' ? 'Confirmed' : sr.status,
      badgeClass:
        sr.status === 'Cancelled'
          ? 'bg-[#FDECEC] text-[#6E1919]'
          : 'bg-guest-forest-tint text-guest-forest',
      dotClass: sr.status === 'Cancelled' ? 'bg-[#B83A3A]' : 'bg-guest-forest',
    };
  }
  if (sr.id === 'HSK-204') {
    return {
      heading: 'Housekeeping',
      narrative: 'Fresh bath towels were placed in Room 402 at 9:15 AM',
      badgeLabel: sr.status,
      badgeClass: 'bg-guest-sand text-guest-ink-muted',
      dotClass: 'bg-guest-ink-subtle',
    };
  }

  // Warm defaults for any newly created guest requests
  const baseHeading =
    sr.category === 'dining'
      ? 'In-Room Dining'
      : sr.category === 'transport'
        ? 'Chauffeur Transfer'
        : 'Housekeeping';

  const summaryClean = sr.summary.replace(/\s*·\s*₹[\d,.]+$/, '').trim();
  const narrative =
    sr.category === 'dining'
      ? `Our kitchen hosts are preparing your ${summaryClean}`
      : sr.category === 'transport'
        ? `Your host team is coordinating ${summaryClean}`
        : `${summaryClean} — scheduled for Room ${sr.roomNumber}`;

  if (sr.status === 'Preparing' || sr.status === 'Requested') {
    return {
      heading: baseHeading,
      narrative,
      badgeLabel: sr.category === 'dining' ? 'Arriving in ~20 mins' : 'In Progress',
      badgeClass: 'bg-guest-terracotta-tint text-guest-terracotta-ink',
      dotClass: 'bg-guest-terracotta',
    };
  }
  if (sr.status === 'Assigned') {
    return {
      heading: baseHeading,
      narrative,
      badgeLabel: 'Confirmed',
      badgeClass: 'bg-guest-forest-tint text-guest-forest',
      dotClass: 'bg-guest-forest',
    };
  }
  if (sr.status === 'Cancelled') {
    return {
      heading: baseHeading,
      narrative,
      badgeLabel: 'Cancelled',
      badgeClass: 'bg-[#FDECEC] text-[#6E1919]',
      dotClass: 'bg-[#B83A3A]',
    };
  }
  return {
    heading: baseHeading,
    narrative,
    badgeLabel: sr.status,
    badgeClass: 'bg-guest-sand text-guest-ink-muted',
    dotClass: 'bg-guest-ink-subtle',
  };
}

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
  onPayReservation,
  onPayIncidentals,
  onCancelReservation,
  onCancelService,
}: GuestPortalProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [conciergePrompt, setConciergePrompt] = useState('');
  const [wifiCopied, setWifiCopied] = useState(false);
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(null);
  const [confirmCancelResId, setConfirmCancelResId] = useState<string | null>(null);

  // Checkout state
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [justPaidBanner, setJustPaidBanner] = useState<string | null>(null);

  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileNavOpen]);

  const firstName = guest.name.trim().split(/\s+/)[0] || 'Guest';
  const initials = getInitials(guest.name);
  const floorLabel = getFloorOrdinal(activeStay?.roomNumber);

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

  const openConcierge = (prompt = '') => {
    setConciergePrompt(prompt);
    setConciergeOpen(true);
  };

  const handleCopyWifi = async () => {
    if (!activeStay?.wifiCode) return;
    try {
      await navigator.clipboard.writeText(activeStay.wifiCode);
    } catch {
      // Clipboard may be blocked in restricted iframes; still display feedback.
    }
    setWifiCopied(true);
    window.setTimeout(() => setWifiCopied(false), 2000);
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
    onChangeTab('checkout');
  };

  const activeRoomNumber = activeStay?.roomNumber || '402';

  const renderReservationCard = (res: Reservation) => {
    const room = ROOM_MAP[res.roomCategoryId];
    const nights = calculateNights(res.checkIn, res.checkOut);
    const baseTotal = res.nightlyRate * nights;
    const adultText = res.guestsLabel.replace(' · 0 Children', '');
    const isConfirmingCancel = confirmCancelResId === res.id;

    const statusBadgeClass =
      res.status === 'Confirmed'
        ? 'bg-guest-forest-tint text-guest-forest'
        : res.status === 'Checked In'
          ? 'bg-guest-terracotta-tint text-guest-terracotta-ink'
          : res.status === 'Cancelled'
            ? 'bg-[#FDECEC] text-[#6E1919]'
            : 'bg-guest-sand text-guest-ink-muted';

    return (
      <article
        key={res.id}
        className="rounded-2xl border border-guest-border bg-guest-surface p-5 sm:p-6 hover:border-guest-brass/50 hover:shadow-[0_14px_32px_-20px_rgba(28,27,25,0.18)] transition-all duration-300 flex flex-col gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <ResilientImage
              src={room.image}
              alt={room.name}
              fallbackLabel={room.shortName}
              className="w-20 h-16 sm:w-24 sm:h-[72px] rounded-xl object-cover shrink-0 border border-guest-border"
            />
            <div className="min-w-0 flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusBadgeClass}`}
                >
                  {res.status}
                </span>
                {res.paymentStatus === 'Paid' && res.status === 'Confirmed' && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-guest-brass-tint text-[#7A5B2C] text-[11px] font-semibold">
                    Paid
                  </span>
                )}
              </div>
              <p className="font-editorial text-[22px] font-semibold leading-tight tracking-[-0.02em] text-guest-ink truncate">
                {res.roomNumber ? `Room ${res.roomNumber} · ` : ''}
                {room.name}
              </p>
              <p className="text-[13px] text-guest-ink-muted tabular-nums">
                {formatDateRange(res.checkIn, res.checkOut)} · {nights}{' '}
                {nights === 1 ? 'Night' : 'Nights'}
                {res.status === 'Confirmed' ? ` · ${adultText}` : ''}
                <span className="block sm:inline-block text-guest-ink-subtle font-mono text-[11px] sm:ml-2 whitespace-nowrap">
                  Ref. {res.id}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between sm:flex-col sm:items-end gap-2 pt-3 border-t border-guest-border/80 sm:pt-0 sm:border-t-0 shrink-0">
            <span className="text-[17px] font-semibold text-guest-ink tabular-nums">
              {formatCurrency(baseTotal)}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {res.status === 'Confirmed' && res.paymentStatus === 'Pending' ? (
                <button
                  type="button"
                  onClick={() => openInvoiceFor(res.id)}
                  className="inline-flex items-center min-h-[36px] px-4 rounded-full bg-guest-forest text-guest-bg text-[12px] font-semibold hover:bg-guest-forest-hover transition-colors whitespace-nowrap"
                >
                  Pay &amp; View Invoice
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenReceipt(res)}
                  className="inline-flex items-center min-h-[36px] text-[12px] font-medium text-guest-ink-muted hover:text-guest-forest underline decoration-guest-border underline-offset-4 hover:decoration-guest-forest transition-colors whitespace-nowrap"
                >
                  View Receipt
                </button>
              )}
              {res.status === 'Confirmed' && (
                <button
                  type="button"
                  onClick={() =>
                    openConcierge(`I'd like to modify my ${room.name} stay (${res.id}).`)
                  }
                  className="inline-flex items-center min-h-[36px] text-[12px] font-medium text-guest-ink-muted hover:text-guest-ink underline decoration-guest-border underline-offset-4 hover:decoration-guest-ink transition-colors whitespace-nowrap"
                >
                  Modify Stay
                </button>
              )}
              {res.status === 'Confirmed' && (
                <button
                  type="button"
                  onClick={() =>
                    setConfirmCancelResId(isConfirmingCancel ? null : res.id)
                  }
                  className="inline-flex items-center min-h-[36px] text-[12px] font-medium text-[#A23B3B] hover:underline whitespace-nowrap"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>

        {isConfirmingCancel && (
          <div className="rounded-xl bg-[#FDECEC] border border-[#EBC7C7] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#6E1919]">
            <span>Would you like to cancel your {room.name} reservation?</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmCancelResId(null)}
                className="min-h-[36px] px-3.5 rounded-full bg-guest-surface border border-guest-border text-guest-ink font-medium text-[12px]"
              >
                Keep Stay
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelReservation(res.id);
                  setConfirmCancelResId(null);
                }}
                className="min-h-[36px] px-3.5 rounded-full bg-[#B83A3A] text-white font-semibold text-[12px]"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-guest-bg text-guest-ink font-human">
      {/* Elevated Sticky Translucent Header (72px) */}
      <header className="sticky top-0 z-40 h-[72px] border-b border-guest-border bg-guest-bg/90 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-full flex items-center justify-between gap-3">
          {/* Left Zone: Brand Crest + Wordmark + Subtitle */}
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open portal navigation"
              aria-expanded={mobileNavOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-guest-border bg-guest-surface text-guest-ink hover:bg-guest-sand transition-colors shrink-0"
            >
              <Menu className="w-4.5 h-4.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('overview')}
              className="flex items-center gap-2.5 text-left min-w-0 rounded-lg"
            >
              <GrandviewCrest className="w-8 h-8 sm:w-9 sm:h-9" />
              <div className="leading-none min-w-0">
                <span className="block font-editorial text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em] text-guest-ink truncate">
                  Grandview
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-guest-ink-subtle mt-0.5 whitespace-nowrap">
                  Guest Portal
                </span>
              </div>
            </button>
          </div>

          {/* Center Zone: Primary Nav with Warm Sand Pill + Animated Bottom Indicator */}
          <nav
            aria-label="Customer portal navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {PORTAL_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-4 py-2 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-guest-sand text-guest-ink font-semibold'
                      : 'text-guest-ink-muted hover:text-guest-ink hover:bg-guest-sand/50'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="guest-nav-indicator absolute left-4 right-4 -bottom-[17px] h-[2px] rounded-full bg-guest-forest"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Zone: 24/7 Concierge + Hotel Website + Monogram Avatar */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openConcierge()}
              aria-label="Open 24/7 Concierge"
              className="inline-flex items-center gap-2 h-10 px-3 sm:px-3.5 rounded-full border border-guest-border bg-guest-surface text-guest-ink hover:bg-guest-sand hover:border-guest-brass/50 transition-colors whitespace-nowrap shrink-0"
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="concierge-dot-pulse absolute inline-flex h-full w-full rounded-full bg-[#2E7D5B]" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2E7D5B]" />
              </span>
              <MessageCircle className="w-4 h-4 text-guest-forest shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline text-[13px] font-medium">24/7 Concierge</span>
            </button>

            <button
              type="button"
              onClick={onOpenHome}
              className="hidden xl:inline-flex items-center gap-1 h-10 px-2.5 text-[13px] font-medium text-guest-ink-muted hover:text-guest-forest transition-colors whitespace-nowrap shrink-0"
            >
              <span>Hotel Website</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label={`Guest profile: ${guest.name}`}
                className="flex items-center gap-2.5 h-10 pl-1 pr-2 sm:pr-3 rounded-full border border-guest-border bg-guest-surface hover:bg-guest-sand transition-colors whitespace-nowrap shrink-0"
              >
                <span className="w-8 h-8 rounded-full bg-guest-forest text-guest-bg text-[11px] font-semibold tracking-wider inline-flex items-center justify-center shrink-0">
                  {initials}
                </span>
                <span className="hidden sm:inline text-[13px] font-medium text-guest-ink max-w-[140px] truncate">
                  {guest.name}
                </span>
                <ChevronDown
                  className={`hidden sm:block w-3.5 h-3.5 text-guest-ink-subtle transition-transform duration-200 ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2.5 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-guest-border bg-guest-surface p-4 shadow-[0_24px_50px_-20px_rgba(28,27,25,0.22)] z-50"
                >
                  <div className="flex items-center gap-3 pb-3.5 border-b border-guest-border">
                    <span className="w-10 h-10 rounded-full bg-guest-forest text-guest-bg text-[13px] font-semibold inline-flex items-center justify-center shrink-0">
                      {initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-guest-ink truncate">
                        {guest.name}
                      </p>
                      <p className="text-[12px] text-guest-ink-muted truncate">{guest.email}</p>
                    </div>
                  </div>
                  <div className="py-2.5 border-b border-guest-border flex items-center justify-between text-[12px]">
                    <span className="text-guest-brass font-semibold">{guest.membershipTier}</span>
                    <span className="text-guest-ink-subtle tabular-nums">
                      {guest.staysCount} Stays
                    </span>
                  </div>
                  <div className="pt-2 flex flex-col gap-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onChangeTab('stays');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-[13px] text-guest-ink hover:bg-guest-sand transition-colors"
                    >
                      My Stays &amp; Receipts
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenHome();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-[13px] text-guest-ink hover:bg-guest-sand transition-colors flex items-center justify-between"
                    >
                      <span>Hotel Website</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-guest-ink-subtle" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenErp();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-[13px] text-guest-ink-subtle hover:text-guest-forest hover:bg-guest-forest-tint transition-colors"
                    >
                      Staff Workspace
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Slide-Out Navigation Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-guest-ink/35 backdrop-blur-[2px]"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Portal navigation menu"
            onClick={(e) => e.stopPropagation()}
            className="w-80 max-w-[85vw] h-dvh bg-guest-surface border-r border-guest-border shadow-2xl flex flex-col animate-drawer-in pt-[env(safe-area-inset-top)] pb-[max(1.5rem,env(safe-area-inset-bottom))]"
          >
            <div className="h-[72px] px-5 border-b border-guest-border flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <GrandviewCrest className="w-8 h-8" />
                <div className="leading-none">
                  <span className="block font-editorial text-[20px] font-semibold tracking-[-0.02em] text-guest-ink">
                    Grandview
                  </span>
                  <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-guest-ink-subtle mt-0.5">
                    Guest Portal
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close portal navigation"
                className="w-10 h-10 rounded-full border border-guest-border bg-guest-bg text-guest-ink inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile portal navigation" className="flex-1 px-4 py-5 flex flex-col gap-1">
              {PORTAL_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      onChangeTab(tab.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full min-h-[48px] text-left px-4 rounded-xl text-[15px] font-medium flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-guest-sand text-guest-ink font-semibold'
                        : 'text-guest-ink-muted hover:bg-guest-sand/50'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-guest-forest" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="px-5 pt-4 border-t border-guest-border flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onOpenHome();
                }}
                className="w-full min-h-[44px] px-4 rounded-full border border-guest-border bg-guest-bg text-[13px] font-medium text-guest-ink inline-flex items-center justify-center gap-1.5"
              >
                <span>Hotel Website</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 pt-8 pb-[max(3rem,env(safe-area-inset-bottom))] sm:py-10 flex flex-col gap-8 sm:gap-10">
        {/* Personalized Warm Hero Greeting + Context Pill + Decluttered CTAs */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-3 min-w-0">
            <div className="inline-flex flex-wrap items-center gap-2 self-start px-3.5 py-1.5 rounded-full border border-guest-border bg-guest-surface text-[12px] font-medium text-guest-ink-muted shadow-[0_2px_10px_-6px_rgba(28,27,25,0.12)]">
              <Moon className="w-3.5 h-3.5 text-guest-brass shrink-0" aria-hidden="true" />
              <span className="tabular-nums">24°C · Clear Evening</span>
              <span className="w-1 h-1 rounded-full bg-guest-border" aria-hidden="true" />
              <span className="tabular-nums text-guest-forest font-semibold">Day 2 of 3</span>
            </div>

            <h1 className="font-editorial text-[34px] sm:text-[42px] lg:text-[46px] font-semibold leading-[1.08] tracking-[-0.02em] text-guest-ink text-balance">
              Good evening, {firstName}
              {floorLabel ? (
                <span className="text-guest-ink-muted font-medium">
                  {' '}
                  — we hope you&apos;re enjoying the {floorLabel}
                </span>
              ) : null}
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openConcierge()}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 rounded-full border border-guest-border bg-guest-sand text-guest-ink hover:bg-guest-border/60 transition-colors whitespace-nowrap text-[14px] font-medium"
            >
              <MessageCircle className="w-4 h-4 text-guest-forest" aria-hidden="true" />
              <span>Message Concierge</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('services')}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 rounded-full bg-guest-forest text-guest-bg hover:bg-guest-forest-hover active:scale-[0.98] transition-all whitespace-nowrap text-[14px] font-semibold shadow-sm"
            >
              <ConciergeBell className="w-4 h-4" aria-hidden="true" />
              <span>Request Service</span>
            </button>
          </div>
        </section>

        {/* Dismissible Action Toast */}
        {toastMessage && (
          <div
            role="status"
            className="rounded-2xl border border-guest-forest/20 bg-guest-forest-tint px-5 py-3.5 text-guest-forest text-[14px] font-medium flex items-center justify-between gap-4"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={onDismissToast}
              aria-label="Dismiss message"
              className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-guest-surface/60 transition-colors shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Active Stay Hero Card (Overview & My Stays) */}
        {(activeTab === 'overview' || activeTab === 'stays') && (
          activeStay && activeStayRoom ? (
            <Reveal3D variant="depth">
              <Tilt3DCard
                maxTilt={2}
                innerClassName="rounded-2xl border border-guest-border bg-guest-surface overflow-hidden shadow-[0_18px_45px_-28px_rgba(28,27,25,0.2)] hover:shadow-[0_24px_54px_-26px_rgba(28,27,25,0.24)] transition-shadow duration-300"
              >
                <section className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-5 relative overflow-hidden">
                    <ResilientImage
                      src={activeStayRoom.image}
                      alt={`${activeStayRoom.name} ${activeStay.roomNumber ? `Room ${activeStay.roomNumber}` : ''}`}
                      fallbackLabel={activeStayRoom.name}
                      className="w-full h-56 sm:h-64 lg:h-full object-cover"
                    />
                  </div>

                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-7">
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-guest-forest-tint text-guest-forest text-[12px] font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-guest-forest" aria-hidden="true" />
                          In Residence
                        </span>
                        <span
                          title={`Reservation reference ${activeStay.id}`}
                          className="text-[11px] font-mono text-guest-ink-subtle/80 tabular-nums"
                        >
                          Ref. {activeStay.id}
                        </span>
                      </div>

                      <div>
                        <h2 className="font-editorial text-[30px] sm:text-[36px] font-semibold leading-[1.08] tracking-[-0.02em] text-guest-ink">
                          {activeStay.roomNumber ? `Room ${activeStay.roomNumber} · ` : ''}
                          {activeStayRoom.name}
                        </h2>
                        <p className="text-[14px] text-guest-ink-muted mt-1">
                          {activeStayRoom.sqm} sqm · {activeStayRoom.viewLabel}
                        </p>
                      </div>

                      {/* Tactile Room Essentials Strip */}
                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        {activeStay.wifiCode && (
                          <button
                            type="button"
                            onClick={handleCopyWifi}
                            aria-live="polite"
                            className={`inline-flex items-center gap-2 min-h-[38px] px-3.5 rounded-full border text-[12px] font-medium transition-all duration-200 active:scale-[0.97] ${
                              wifiCopied
                                ? 'border-guest-forest/30 bg-guest-forest-tint text-guest-forest'
                                : 'border-guest-border bg-guest-bg text-guest-ink hover:bg-guest-sand hover:border-guest-brass/60'
                            }`}
                          >
                            {wifiCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span className="font-semibold">Copied!</span>
                              </>
                            ) : (
                              <>
                                <Wifi className="w-3.5 h-3.5 text-guest-brass shrink-0" aria-hidden="true" />
                                <span>Copy Wi-Fi</span>
                                <span className="font-mono text-[11px] text-guest-ink-muted">
                                  ({activeStay.wifiCode})
                                </span>
                                <Copy className="w-3 h-3 text-guest-ink-subtle shrink-0" aria-hidden="true" />
                              </>
                            )}
                          </button>
                        )}

                        <span className="inline-flex items-center gap-2 min-h-[38px] px-3.5 rounded-full border border-guest-border bg-guest-brass-tint/70 text-[#6F5227] text-[12px] font-semibold">
                          <KeyRound className="w-3.5 h-3.5 text-guest-brass shrink-0" aria-hidden="true" />
                          <span>Digital Key · Ready</span>
                        </span>
                      </div>
                    </div>

                    {/* 4-Column Stay Summary */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-6 border-t border-guest-border">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-guest-ink-subtle mb-1">
                          Check-in
                        </p>
                        <p className="text-[15px] font-semibold text-guest-ink tabular-nums">
                          {formatShortDate(activeStay.checkIn)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-guest-ink-subtle mb-1">
                          Check-out
                        </p>
                        <p className="text-[15px] font-semibold text-guest-ink tabular-nums">
                          {formatShortDate(activeStay.checkOut)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-guest-ink-subtle mb-1">
                          Room Total
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenReceipt(activeStay)}
                          className="text-[15px] font-semibold text-guest-ink hover:text-guest-forest hover:underline underline-offset-4 tabular-nums text-left transition-colors"
                        >
                          {formatCurrency(activeStayRoomTotal)}
                          <span className="block text-[11px] font-medium text-guest-ink-subtle">
                            {activeStay.paymentStatus}
                          </span>
                        </button>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-guest-ink-subtle mb-1">
                          Incidentals
                        </p>
                        {pendingIncidentalsTotal > 0 ? (
                          <button
                            type="button"
                            onClick={() => openInvoiceFor('INCIDENTALS')}
                            className="text-[15px] font-semibold text-guest-terracotta-ink hover:underline underline-offset-4 tabular-nums text-left"
                          >
                            {formatCurrency(pendingIncidentalsTotal)}
                            <span className="block text-[11px] font-medium">
                              Settle at checkout
                            </span>
                          </button>
                        ) : (
                          <p className="text-[15px] font-semibold text-guest-forest tabular-nums">
                            ₹0.00
                            <span className="block text-[11px] font-medium text-guest-ink-subtle">
                              All settled
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              </Tilt3DCard>
            </Reveal3D>
          ) : (
            <section className="rounded-2xl border border-guest-border bg-guest-surface p-10 text-center">
              <h2 className="font-editorial text-[30px] font-semibold text-guest-ink mb-2">
                No active stay right now
              </h2>
              <p className="text-[14px] text-guest-ink-muted mb-5">
                Explore our sunlit suites whenever you&apos;re ready to return.
              </p>
              <button
                type="button"
                onClick={onOpenHome}
                className="min-h-[44px] px-6 rounded-full bg-guest-forest text-guest-bg text-[14px] font-semibold"
              >
                Browse Suites
              </button>
            </section>
          )
        )}

        {/* Tab 1: Overview (Warm 8 / 4 Editorial Split) */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 Cols: Upcoming & Past Reservations */}
            <section className="lg:col-span-8 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-editorial text-[28px] sm:text-[32px] font-semibold tracking-[-0.02em] text-guest-ink">
                  Upcoming &amp; Past Reservations
                </h2>
                <button
                  type="button"
                  onClick={onOpenHome}
                  className="inline-flex items-center min-h-[36px] text-[13px] font-semibold text-guest-forest hover:underline underline-offset-4 whitespace-nowrap"
                >
                  + Book Another Stay
                </button>
              </div>

              {otherReservations.length === 0 ? (
                <div className="rounded-2xl border border-guest-border bg-guest-surface p-8 text-center text-[14px] text-guest-ink-muted">
                  No additional upcoming or past reservations yet.
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {otherReservations.map(renderReservationCard)}
                </div>
              )}
            </section>

            {/* Right 4 Cols: Humanized Service Activity & Alerts */}
            <aside className="lg:col-span-4 rounded-2xl border border-guest-border bg-guest-surface p-6 shadow-[0_12px_30px_-24px_rgba(28,27,25,0.18)] flex flex-col gap-5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-editorial text-[26px] font-semibold tracking-[-0.02em] text-guest-ink">
                  Service Activity
                </h2>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-guest-ink-subtle">
                  Live
                </span>
              </div>

              {serviceRequests.length === 0 ? (
                <p className="text-[14px] leading-relaxed text-guest-ink-muted">
                  All quiet for now. Request dining, housekeeping, or a private transfer whenever
                  you&apos;d like.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {serviceRequests.slice(0, 6).map((sr) => {
                    const human = formatHumanService(sr);
                    const expanded = expandedServiceId === sr.id;
                    const canCancel = sr.status === 'Requested' || sr.status === 'Preparing';
                    return (
                      <div
                        key={sr.id}
                        className="rounded-xl border border-guest-border bg-guest-bg/75 p-4 transition-colors hover:border-guest-brass/50"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedServiceId(expanded ? null : sr.id)}
                          aria-expanded={expanded}
                          className="w-full text-left flex flex-col gap-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[13px] font-semibold text-guest-ink">
                              {human.heading}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${human.badgeClass}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${human.dotClass}`}
                                aria-hidden="true"
                              />
                              {human.badgeLabel}
                            </span>
                          </div>
                          <p className="text-[13px] leading-relaxed text-guest-ink-muted">
                            {human.narrative}
                          </p>
                        </button>

                        {expanded && (
                          <div className="mt-3 pt-3 border-t border-guest-border flex flex-col gap-2">
                            {sr.details && (
                              <p className="text-[12px] text-guest-ink-muted">{sr.details}</p>
                            )}
                            <div className="flex items-center justify-between gap-2 text-[12px]">
                              <span className="text-guest-ink-subtle tabular-nums">
                                Requested {sr.createdAtLabel}
                              </span>
                              {canCancel && (
                                <button
                                  type="button"
                                  onClick={() => onCancelService(sr.id)}
                                  className="font-medium text-[#A23B3B] hover:underline"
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

              {/* Warm Concierge Footer Prompt */}
              <div className="pt-4 border-t border-guest-border flex items-center justify-between gap-3 text-[13px]">
                <span className="text-guest-ink-muted">Need anything else?</span>
                <button
                  type="button"
                  onClick={() => openConcierge()}
                  className="font-semibold text-guest-forest hover:underline underline-offset-4 whitespace-nowrap"
                >
                  Ask your concierge
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Tab 2: My Stays */}
        {activeTab === 'stays' && (
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-editorial text-[28px] sm:text-[32px] font-semibold tracking-[-0.02em] text-guest-ink">
                Upcoming &amp; Past Stays
              </h2>
              <button
                type="button"
                onClick={onOpenHome}
                className="inline-flex items-center min-h-[38px] px-4 rounded-full bg-guest-forest text-guest-bg text-[12px] font-semibold hover:bg-guest-forest-hover transition-colors whitespace-nowrap"
              >
                + Book Another Stay
              </button>
            </div>
            {otherReservations.length === 0 ? (
              <div className="rounded-2xl border border-guest-border bg-guest-surface p-8 text-center text-[14px] text-guest-ink-muted">
                No other stays on file yet.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {otherReservations.map(renderReservationCard)}
              </div>
            )}
          </section>
        )}

        {/* Tab 3: Billing & Checkout */}
        {activeTab === 'checkout' && (
          <div className="max-w-2xl w-full mx-auto">
            <section className="rounded-2xl border border-guest-border bg-guest-surface p-6 sm:p-8 shadow-[0_18px_45px_-28px_rgba(28,27,25,0.18)] flex flex-col gap-6">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-guest-brass">
                  Billing &amp; Checkout
                </span>
                <h2 className="font-editorial text-[32px] font-semibold tracking-[-0.02em] text-guest-ink mt-1">
                  Reservation Invoice &amp; Settlement
                </h2>
              </div>

              {checkoutOptions.length > 1 && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-guest-ink-subtle">
                    Select Folio
                  </span>
                  <select
                    value={effectiveCheckoutId}
                    onChange={(e) => {
                      setJustPaidBanner(null);
                      onSelectInvoiceId(e.target.value);
                    }}
                    className="w-full min-w-0 min-h-[44px] rounded-xl border border-guest-border bg-guest-bg px-3.5 py-2 text-[14px] text-guest-ink focus:border-guest-forest focus:ring-1 focus:ring-guest-forest focus:outline-none"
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
                  <div className="flex flex-col gap-2.5 border-b border-guest-border pb-5 text-[14px] tabular-nums">
                    {unpaidIncidentalsItems.map((item) => {
                      const human = formatHumanService(item);
                      return (
                        <div key={item.id} className="flex justify-between gap-4">
                          <span className="truncate text-guest-ink">
                            {human.heading} — {item.summary.replace(/\s*·\s*₹[\d,.]+$/, '')}
                          </span>
                          <span className="font-mono whitespace-nowrap">
                            {formatCurrency(item.amount)}
                          </span>
                        </div>
                      );
                    })}
                    <div className="flex justify-between text-[16px] font-semibold text-guest-ink pt-3 border-t border-guest-border/60">
                      <span>Final Payable Amount</span>
                      <span className="font-mono">{formatCurrency(pendingIncidentalsTotal)}</span>
                    </div>
                  </div>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-guest-ink-subtle">
                      Payment Method
                    </span>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full min-w-0 min-h-[44px] rounded-xl border border-guest-border bg-guest-bg px-3.5 py-2 text-[14px] text-guest-ink focus:border-guest-forest focus:ring-1 focus:ring-guest-forest focus:outline-none"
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
                    className="w-full min-h-[48px] rounded-full bg-guest-forest text-guest-bg hover:bg-guest-forest-hover disabled:opacity-50 text-[14px] font-semibold transition-colors tabular-nums"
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
                      <div className="flex flex-col gap-2.5 border-b border-guest-border pb-5 text-[14px] tabular-nums">
                        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                          <span className="min-w-0 text-guest-ink">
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
                          <div className="flex justify-between gap-4 text-guest-ink-muted">
                            <span>City Occupancy &amp; VAT (12%)</span>
                            <span className="font-mono">{formatCurrency(tax)}</span>
                          </div>
                        )}
                        {discount > 0 && (
                          <div className="flex justify-between gap-4 text-guest-forest">
                            <span>Returning Guest Credit</span>
                            <span className="font-mono">{formatCurrency(-discount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-[16px] font-semibold text-guest-ink pt-3 border-t border-guest-border/60">
                          <span>{isPaid ? 'Total Settled' : 'Final Payable Amount'}</span>
                          <span className="font-mono">{formatCurrency(total)}</span>
                        </div>
                      </div>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-guest-ink-subtle">
                          Payment Method
                        </span>
                        <select
                          value={paymentMethod}
                          disabled={isPaid}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-full min-w-0 min-h-[44px] rounded-xl border border-guest-border bg-guest-bg px-3.5 py-2 text-[14px] text-guest-ink disabled:opacity-60 focus:border-guest-forest focus:ring-1 focus:ring-guest-forest focus:outline-none"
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
                          className="w-full min-h-[48px] rounded-full border border-guest-forest/30 bg-guest-forest-tint text-guest-forest hover:bg-guest-forest hover:text-guest-bg text-[14px] font-semibold transition-colors"
                        >
                          View Receipt #{selectedCheckoutReservation.invoiceId}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleCheckoutPay}
                          className="w-full min-h-[48px] rounded-full bg-guest-forest text-guest-bg hover:bg-guest-forest-hover text-[14px] font-semibold transition-colors tabular-nums"
                        >
                          Pay {formatCurrency(total)}
                        </button>
                      )}
                    </>
                  );
                })()
              ) : (
                <p className="text-[14px] text-guest-ink-muted">
                  All reservations and incidentals are settled. Thank you for staying with us.
                </p>
              )}

              {justPaidBanner && (
                <div
                  role="status"
                  className="rounded-xl bg-guest-forest-tint text-guest-forest px-4 py-3 text-[13px] font-medium flex flex-wrap items-center justify-between gap-2"
                >
                  <span>{justPaidBanner}</span>
                  {selectedCheckoutReservation &&
                    selectedCheckoutReservation.paymentStatus === 'Paid' && (
                      <button
                        type="button"
                        onClick={() => onOpenReceipt(selectedCheckoutReservation)}
                        className="font-semibold underline whitespace-nowrap"
                      >
                        Open Receipt
                      </button>
                    )}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab 4: Dining & Spa Services */}
        {activeTab === 'services' && (
          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              <Reveal3D delayMs={0} className="h-full">
                <Tilt3DCard
                  maxTilt={3}
                  className="h-full"
                  innerClassName="h-full rounded-2xl border border-guest-border bg-guest-surface p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-sm hover:shadow-[0_20px_40px_-24px_rgba(28,27,25,0.18)] transition-shadow duration-300"
                >
                  <div>
                    <div className="w-11 h-11 rounded-full bg-guest-forest-tint text-guest-forest flex items-center justify-center mb-4">
                      <UtensilsCrossed className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-editorial text-[26px] font-semibold tracking-[-0.02em] text-guest-ink mb-1.5">
                      In-Room Dining
                    </h3>
                    <p className="text-[14px] leading-relaxed text-guest-ink-muted">
                      Seasonal breakfast, coastal mains, and evening pours delivered warmly to Room{' '}
                      {activeRoomNumber}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenServiceModal('dining')}
                    className="w-full min-h-[44px] rounded-full bg-guest-forest text-guest-bg hover:bg-guest-forest-hover text-[13px] font-semibold transition-colors"
                  >
                    Browse Dining Menu
                  </button>
                </Tilt3DCard>
              </Reveal3D>

              <Reveal3D delayMs={70} className="h-full">
                <Tilt3DCard
                  maxTilt={3}
                  className="h-full"
                  innerClassName="h-full rounded-2xl border border-guest-border bg-guest-surface p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-sm hover:shadow-[0_20px_40px_-24px_rgba(28,27,25,0.18)] transition-shadow duration-300"
                >
                  <div>
                    <div className="w-11 h-11 rounded-full bg-guest-brass-tint text-[#7A5B2C] flex items-center justify-center mb-4">
                      <Bath className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-editorial text-[26px] font-semibold tracking-[-0.02em] text-guest-ink mb-1.5">
                      Housekeeping &amp; Spa
                    </h3>
                    <p className="text-[14px] leading-relaxed text-guest-ink-muted">
                      Schedule evening turndown, extra linens, pillow menu, or suite refresh at
                      your preferred hour.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenServiceModal('housekeeping')}
                    className="w-full min-h-[44px] rounded-full bg-guest-forest text-guest-bg hover:bg-guest-forest-hover text-[13px] font-semibold transition-colors"
                  >
                    Request Suite Care
                  </button>
                </Tilt3DCard>
              </Reveal3D>

              <Reveal3D delayMs={140} className="h-full">
                <Tilt3DCard
                  maxTilt={3}
                  className="h-full"
                  innerClassName="h-full rounded-2xl border border-guest-border bg-guest-surface p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-sm hover:shadow-[0_20px_40px_-24px_rgba(28,27,25,0.18)] transition-shadow duration-300"
                >
                  <div>
                    <div className="w-11 h-11 rounded-full bg-guest-terracotta-tint text-guest-terracotta-ink flex items-center justify-center mb-4">
                      <Car className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-editorial text-[26px] font-semibold tracking-[-0.02em] text-guest-ink mb-1.5">
                      Private Chauffeur
                    </h3>
                    <p className="text-[14px] leading-relaxed text-guest-ink-muted">
                      Arrange an executive sedan or airport transfer synced directly to your flight
                      schedule.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenServiceModal('transport')}
                    className="w-full min-h-[44px] rounded-full bg-guest-forest text-guest-bg hover:bg-guest-forest-hover text-[13px] font-semibold transition-colors"
                  >
                    Book Car Transfer
                  </button>
                </Tilt3DCard>
              </Reveal3D>
            </div>

            {serviceRequests.length > 0 && (
              <section className="rounded-2xl border border-guest-border bg-guest-sand/55 p-6 sm:p-7">
                <div className="flex items-center justify-between gap-2 mb-5">
                  <h2 className="font-editorial text-[26px] font-semibold tracking-[-0.02em] text-guest-ink">
                    Your Active Requests
                  </h2>
                  <span className="text-[12px] text-guest-ink-subtle tabular-nums">
                    {serviceRequests.length} total
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {serviceRequests.slice(0, 6).map((sr) => {
                    const human = formatHumanService(sr);
                    return (
                      <div
                        key={sr.id}
                        className="rounded-xl border border-guest-border bg-guest-surface p-4 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span className="text-[13px] font-semibold text-guest-ink">
                              {human.heading}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${human.badgeClass}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${human.dotClass}`}
                                aria-hidden="true"
                              />
                              {human.badgeLabel}
                            </span>
                          </div>
                          <p className="text-[13px] leading-relaxed text-guest-ink-muted">
                            {human.narrative}
                          </p>
                        </div>
                        <p className="text-[11px] text-guest-ink-subtle tabular-nums">
                          {sr.assignedTo ? `${sr.assignedTo} · ` : ''}
                          {sr.createdAtLabel}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <ConciergeDrawer
        open={conciergeOpen}
        onClose={() => {
          setConciergeOpen(false);
          setConciergePrompt('');
        }}
        context="portal"
        guestName={guest.name}
        roomLabel={activeStay?.roomNumber ? `Room ${activeStay.roomNumber}` : undefined}
        initialPrompt={conciergePrompt}
      />
    </div>
  );
}
