import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BedDouble,
  Car,
  ConciergeBell,
  KeyRound,
  Menu,
  MessageCircle,
  Search,
  ShieldCheck,
  Star,
  Utensils,
  X,
} from 'lucide-react';
import {
  GUEST_OPTIONS,
  HOTEL_IMAGES,
  ROOM_CATEGORIES,
  TESTIMONIALS,
  TOTAL_HOTEL_ROOMS,
} from '../data/hotelData';
import { PolicyType, RoomCategoryId, SearchCriteria, ServiceModalType } from '../types';
import { calculateNights, formatCurrency, formatDateRange, parseGuestCount } from '../utils/format';
import { ConciergeDrawer } from './ConciergeDrawer';
import { GrandviewCrest } from './GuestBrand';
import { HeroCarousel3D } from './HeroCarousel3D';
import { Reveal3D, Tilt3DCard } from './Motion3D';
import { ResilientImage } from './ResilientImage';

interface PublicHomepageProps {
  searchCriteria: SearchCriteria;
  onUpdateSearch: (next: SearchCriteria) => void;
  availabilityByCategory: Record<RoomCategoryId, number>;
  onOpenBooking: (roomCategoryId: RoomCategoryId) => void;
  onOpenPortal: (serviceModal?: ServiceModalType) => void;
  onOpenErp: () => void;
  onOpenPolicy: (policy: PolicyType) => void;
}

export function PublicHomepage({
  searchCriteria,
  onUpdateSearch,
  availabilityByCategory,
  onOpenBooking,
  onOpenPortal,
  onOpenErp,
  onOpenPolicy,
}: PublicHomepageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  const matchingRooms = useMemo(() => {
    if (!searchCriteria.searched) return ROOM_CATEGORIES;
    return ROOM_CATEGORIES.filter((room) => {
      const matchesCategory =
        searchCriteria.categoryFilter === 'All Categories' ||
        room.id === searchCriteria.categoryFilter;
      const matchesGuests = room.maxGuests >= searchCriteria.guestCount;
      return matchesCategory && matchesGuests;
    });
  }, [searchCriteria]);

  const matchingAvailableTotal = useMemo(
    () => matchingRooms.reduce((sum, room) => sum + availabilityByCategory[room.id], 0),
    [matchingRooms, availabilityByCategory]
  );

  const nights = calculateNights(searchCriteria.checkIn, searchCriteria.checkOut);
  const isFiltered =
    searchCriteria.searched &&
    (searchCriteria.categoryFilter !== 'All Categories' || searchCriteria.guestCount > 3);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (searchCriteria.checkOut <= searchCriteria.checkIn) {
      setSearchError('Check-out date must be after the check-in date.');
      return;
    }
    setSearchError('');
    onUpdateSearch({ ...searchCriteria, searched: true });
  };

  const resetSearchFilter = () => {
    setSearchError('');
    onUpdateSearch({
      ...searchCriteria,
      categoryFilter: 'All Categories',
      guestsLabel: '2 Adults · 0 Children',
      guestCount: 2,
      searched: false,
    });
  };

  const handleQuickBook = () => {
    const firstAvailable =
      ROOM_CATEGORIES.find((r) => availabilityByCategory[r.id] > 0) ?? ROOM_CATEGORIES[0];
    onOpenBooking(firstAvailable.id);
  };

  const navLinks = [
    { href: '#rooms', label: 'Suites' },
    { href: '#dining', label: 'Dining' },
    { href: '#transport', label: 'Chauffeur & Spa' },
    { href: '#gallery', label: 'Gallery' },
    { href: '#about', label: 'Our Story' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-guest-bg text-guest-ink font-human">
      {/* Sticky Translucent Warm Header (76px) */}
      <header className="sticky top-0 z-40 h-[76px] border-b border-guest-border bg-guest-bg/90 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-full flex items-center justify-between gap-4">
          {/* Left Zone: Brand Emblem & Wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 sm:gap-3 min-w-0 rounded-lg focus-visible:outline-guest-forest"
          >
            <GrandviewCrest className="w-8 h-8 sm:w-9 sm:h-9" />
            <div className="flex flex-col leading-none min-w-0">
              <span className="font-editorial text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em] text-guest-ink truncate">
                <span className="sm:hidden">Grandview</span>
                <span className="hidden sm:inline">Grandview Hotel &amp; Suites</span>
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.22em] text-guest-ink-subtle mt-1">
                Harbor District
              </span>
            </div>
          </a>

          {/* Center Zone: Streamlined Guest Navigation */}
          <nav
            aria-label="Primary site navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1.5 text-[14px] font-medium text-guest-ink-muted hover:text-guest-ink transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-guest-brass after:scale-x-0 after:origin-left hover:after:scale-x-100 after:transition-transform after:duration-200"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Zone: Guest-Focused Actions (No Admin Panel in public navbar) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenPortal()}
              className="hidden md:inline-flex items-center gap-2 h-10 px-4 rounded-full border border-guest-border bg-guest-surface/80 text-[13px] font-medium text-guest-ink hover:bg-guest-sand hover:border-guest-brass/50 transition-colors whitespace-nowrap shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5 text-guest-brass" aria-hidden="true" />
              <span>Guest Portal</span>
            </button>

            <button
              type="button"
              onClick={handleQuickBook}
              className="inline-flex items-center justify-center h-10 px-4 sm:px-5 rounded-full bg-guest-forest text-guest-bg text-[13px] font-semibold hover:bg-guest-forest-hover active:scale-[0.98] transition-all whitespace-nowrap shrink-0 shadow-sm"
            >
              <span>Book a Stay</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-guest-border bg-guest-surface text-guest-ink hover:bg-guest-sand transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Height Warm Ivory Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-guest-ink/35 backdrop-blur-[2px]"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            onClick={(e) => e.stopPropagation()}
            className="w-80 max-w-[88vw] h-dvh bg-guest-surface border-l border-guest-border shadow-2xl flex flex-col animate-drawer-in pt-[env(safe-area-inset-top)] pb-[max(1.5rem,env(safe-area-inset-bottom))]"
          >
            <div className="h-[76px] px-6 border-b border-guest-border flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <GrandviewCrest className="w-8 h-8" />
                <div className="leading-none">
                  <span className="font-editorial text-[20px] font-semibold tracking-[-0.02em] text-guest-ink">
                    Grandview
                  </span>
                  <span className="block text-[9px] font-semibold uppercase tracking-[0.22em] text-guest-ink-subtle mt-0.5">
                    Harbor District
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-10 h-10 rounded-full border border-guest-border bg-guest-bg text-guest-ink inline-flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile site navigation" className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[48px] flex items-center justify-between border-b border-guest-border/70 font-editorial text-[24px] font-medium tracking-[-0.01em] text-guest-ink hover:text-guest-forest transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-guest-brass" aria-hidden="true" />
                </a>
              ))}
            </nav>

            <div className="px-6 pt-4 border-t border-guest-border flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setConciergeOpen(true);
                }}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full border border-guest-border bg-guest-sand text-[14px] font-medium text-guest-ink hover:bg-guest-border/60 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-guest-forest" aria-hidden="true" />
                <span>Speak with a Host</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenPortal();
                }}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full border border-guest-border bg-guest-surface text-[14px] font-medium text-guest-ink hover:bg-guest-sand transition-colors"
              >
                <KeyRound className="w-4 h-4 text-guest-brass" aria-hidden="true" />
                <span>Guest Portal</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleQuickBook();
                }}
                className="w-full min-h-[46px] rounded-full bg-guest-forest text-guest-bg text-[14px] font-semibold hover:bg-guest-forest-hover transition-colors"
              >
                Book a Stay
              </button>
            </div>
          </aside>
        </div>
      )}

      <main id="top" className="flex-1">
        {/* Editorial Hero Section + Showcase Carousel + Floating Concierge Booking Bar */}
        <section className="bg-guest-bg pt-8 sm:pt-12 pb-14 sm:pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-8 sm:mb-10">
              <Reveal3D variant="swing-left" className="lg:col-span-7 flex flex-col gap-3">
                <div className="inline-flex items-center gap-2.5">
                  <span className="w-7 h-px bg-guest-brass" aria-hidden="true" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-guest-ink-subtle">
                    Harbor District · {TOTAL_HOTEL_ROOMS} Rooms &amp; Suites
                  </span>
                </div>
                <h1 className="font-editorial text-[40px] sm:text-[52px] lg:text-[62px] font-semibold leading-[1.03] tracking-[-0.02em] text-guest-ink text-balance">
                  Sunlit hospitality, crafted for unhurried stays
                </h1>
              </Reveal3D>

              <Reveal3D
                variant="swing-right"
                delayMs={80}
                className="lg:col-span-5 flex flex-col gap-5 lg:pb-1"
              >
                <p className="text-[15px] sm:text-[16px] leading-[1.65] text-guest-ink-muted text-pretty">
                  From personalized coastal itineraries to warm towels upon arrival, every detail
                  is tailored before you step through our doors.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                  <a
                    href="#rooms"
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-full bg-guest-forest text-guest-bg text-[14px] font-semibold hover:bg-guest-forest-hover transition-colors whitespace-nowrap shadow-sm"
                  >
                    <span>Explore Suites</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setConciergeOpen(true)}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-full border border-guest-border bg-guest-surface text-guest-ink text-[14px] font-medium hover:bg-guest-sand hover:border-guest-brass/50 transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-guest-forest" aria-hidden="true" />
                    <span>Speak with a Host</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPortal()}
                    className="sm:ml-1 inline-flex items-center justify-center min-h-[38px] text-[13px] font-medium text-guest-ink-muted hover:text-guest-forest underline decoration-guest-border underline-offset-4 hover:decoration-guest-forest transition-colors whitespace-nowrap"
                  >
                    Find My Reservation
                  </button>
                </div>
              </Reveal3D>
            </div>

            {/* Showcase Carousel + Floating Concierge Booking Bar (-32px Overlap) */}
            <div className="relative">
              <Reveal3D variant="depth" delayMs={100}>
                <HeroCarousel3D />
              </Reveal3D>

              <Reveal3D
                variant="tilt-up"
                delayMs={160}
                className="relative z-40 mt-4 lg:-mt-8 mx-auto max-w-6xl"
              >
                <form
                  onSubmit={handleSearchSubmit}
                  className="rounded-2xl border border-guest-border bg-guest-surface p-4 sm:p-6 shadow-[0_20px_50px_-18px_rgba(28,27,25,0.16)]"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-0 items-end">
                    <label className="flex flex-col gap-1.5 min-w-0 lg:pr-5 lg:border-r lg:border-guest-border">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-guest-ink-subtle">
                        Check-in
                      </span>
                      <input
                        type="date"
                        value={searchCriteria.checkIn}
                        min="2026-12-17"
                        onChange={(e) =>
                          onUpdateSearch({ ...searchCriteria, checkIn: e.target.value })
                        }
                        className="w-full min-w-0 min-h-[42px] rounded-xl border border-guest-border bg-guest-bg px-3 py-2 text-[14px] font-medium text-guest-ink focus:border-guest-forest focus:ring-1 focus:ring-guest-forest focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 min-w-0 lg:px-5 lg:border-r lg:border-guest-border">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-guest-ink-subtle">
                        Check-out
                      </span>
                      <input
                        type="date"
                        value={searchCriteria.checkOut}
                        min={searchCriteria.checkIn}
                        onChange={(e) =>
                          onUpdateSearch({ ...searchCriteria, checkOut: e.target.value })
                        }
                        className="w-full min-w-0 min-h-[42px] rounded-xl border border-guest-border bg-guest-bg px-3 py-2 text-[14px] font-medium text-guest-ink focus:border-guest-forest focus:ring-1 focus:ring-guest-forest focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 min-w-0 lg:px-5 lg:border-r lg:border-guest-border">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-guest-ink-subtle">
                        Guests
                      </span>
                      <select
                        value={searchCriteria.guestsLabel}
                        onChange={(e) =>
                          onUpdateSearch({
                            ...searchCriteria,
                            guestsLabel: e.target.value,
                            guestCount: parseGuestCount(e.target.value),
                          })
                        }
                        className="w-full min-w-0 min-h-[42px] rounded-xl border border-guest-border bg-guest-bg px-3 py-2 text-[14px] font-medium text-guest-ink focus:border-guest-forest focus:ring-1 focus:ring-guest-forest focus:outline-none"
                      >
                        {GUEST_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1.5 min-w-0 lg:px-5">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-guest-ink-subtle">
                        Room Category
                      </span>
                      <select
                        value={searchCriteria.categoryFilter}
                        onChange={(e) =>
                          onUpdateSearch({ ...searchCriteria, categoryFilter: e.target.value })
                        }
                        className="w-full min-w-0 min-h-[42px] rounded-xl border border-guest-border bg-guest-bg px-3 py-2 text-[14px] font-medium text-guest-ink focus:border-guest-forest focus:ring-1 focus:ring-guest-forest focus:outline-none"
                      >
                        <option value="All Categories">All Categories</option>
                        {ROOM_CATEGORIES.map((room) => (
                          <option key={room.id} value={room.id}>
                            {room.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="submit"
                      className="w-full sm:col-span-2 lg:col-span-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 rounded-full bg-guest-forest text-guest-bg text-[14px] font-semibold hover:bg-guest-forest-hover active:scale-[0.98] transition-all whitespace-nowrap shadow-sm"
                    >
                      <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Check Availability</span>
                    </button>
                  </div>

                  {searchError && (
                    <div className="mt-4 rounded-xl border border-[#E7C2C2] bg-[#FDECEC] px-4 py-2.5 text-[#6E1919] text-[13px] font-medium">
                      {searchError}
                    </div>
                  )}

                  {searchCriteria.searched && !searchError && (
                    <div
                      className={`mt-4 rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px] ${
                        matchingAvailableTotal > 0
                          ? 'border-guest-forest/20 bg-guest-forest-tint text-guest-forest'
                          : 'border-guest-terracotta/30 bg-guest-terracotta-tint text-guest-terracotta-ink'
                      }`}
                    >
                      <span className="tabular-nums font-medium">
                        {matchingAvailableTotal > 0
                          ? `${matchingAvailableTotal} ${
                              matchingAvailableTotal === 1 ? 'suite' : 'suites'
                            } open for ${formatDateRange(
                              searchCriteria.checkIn,
                              searchCriteria.checkOut
                            )} (${nights} ${
                              nights === 1 ? 'night' : 'nights'
                            }). Instant digital confirmation ready.`
                          : 'No suites match those exact criteria. Reset filters to browse all open categories.'}
                      </span>
                      <div className="flex items-center gap-4">
                        {isFiltered && (
                          <button
                            type="button"
                            onClick={resetSearchFilter}
                            className="font-semibold underline underline-offset-2 whitespace-nowrap"
                          >
                            Reset Filter
                          </button>
                        )}
                        {matchingAvailableTotal > 0 && (
                          <a
                            href="#rooms"
                            className="font-semibold underline underline-offset-2 whitespace-nowrap"
                          >
                            View Suites
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </form>
              </Reveal3D>
            </div>
          </div>
        </section>

        {/* Editorial Story & Thoughtful Details */}
        <section
          id="about"
          className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 border-t border-guest-border"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <Reveal3D variant="swing-left" className="lg:col-span-5 flex flex-col gap-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-guest-brass">
                The Grandview Standard
              </span>
              <h2 className="font-editorial text-[34px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.02em] text-guest-ink text-balance">
                Quiet residential comfort, connected to every service
              </h2>
              <p className="text-[15px] leading-[1.7] text-guest-ink-muted text-pretty">
                From advance reservations and seamless digital check-in to seasonal room service
                and chauffeur dispatch, our hosts attend to every detail with calm precision.
              </p>
            </Reveal3D>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-7">
              <Reveal3D
                delayMs={40}
                className="flex items-start gap-4 pb-6 border-b border-guest-border"
              >
                <div className="w-11 h-11 shrink-0 rounded-full bg-guest-forest-tint text-guest-forest flex items-center justify-center">
                  <BedDouble className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-guest-ink">
                    142 Rooms &amp; Suites
                  </h3>
                  <p className="text-[13px] leading-relaxed text-guest-ink-muted mt-1">
                    Natural oak finishes, acoustic glazing, and sunlit private corners.
                  </p>
                </div>
              </Reveal3D>

              <Reveal3D
                delayMs={100}
                className="flex items-start gap-4 pb-6 border-b border-guest-border"
              >
                <div className="w-11 h-11 shrink-0 rounded-full bg-guest-forest-tint text-guest-forest flex items-center justify-center">
                  <ConciergeBell className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-guest-ink">
                    24/7 In-Room Dining
                  </h3>
                  <p className="text-[13px] leading-relaxed text-guest-ink-muted mt-1">
                    Seasonal coastal menu with personal updates from our kitchen hosts.
                  </p>
                </div>
              </Reveal3D>

              <Reveal3D
                delayMs={160}
                className="flex items-start gap-4 pb-6 border-b border-guest-border"
              >
                <div className="w-11 h-11 shrink-0 rounded-full bg-guest-brass-tint text-[#7A5B2C] flex items-center justify-center">
                  <Car className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-guest-ink">
                    18 Chauffeur Vehicles
                  </h3>
                  <p className="text-[13px] leading-relaxed text-guest-ink-muted mt-1">
                    Flight-synced airport sedans and private harbor transfers.
                  </p>
                </div>
              </Reveal3D>

              <Reveal3D
                delayMs={220}
                className="flex items-start gap-4 pb-6 border-b border-guest-border"
              >
                <div className="w-11 h-11 shrink-0 rounded-full bg-guest-terracotta-tint text-guest-terracotta-ink flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-guest-ink">
                    Instant Confirmation
                  </h3>
                  <p className="text-[13px] leading-relaxed text-guest-ink-muted mt-1">
                    Effortless digital booking confirmation with itemized receipts.
                  </p>
                </div>
              </Reveal3D>
            </div>
          </div>
        </section>

        {/* Room Categories & Luxury Suites */}
        <section
          id="rooms"
          className="py-16 sm:py-20 bg-guest-sand/55 border-y border-guest-border"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-guest-brass">
                  Accommodations
                </span>
                <h2 className="font-editorial text-[34px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.02em] text-guest-ink mt-1">
                  Room Categories &amp; Luxury Suites
                </h2>
              </div>
              <div className="flex items-center gap-5">
                {isFiltered && (
                  <button
                    type="button"
                    onClick={resetSearchFilter}
                    className="py-1.5 text-[13px] font-medium text-guest-ink-muted hover:text-guest-ink underline underline-offset-4 whitespace-nowrap"
                  >
                    Show All Suites
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenPortal()}
                  className="py-1.5 text-[13px] font-semibold text-guest-forest hover:underline underline-offset-4 whitespace-nowrap"
                >
                  Manage Existing Booking
                </button>
              </div>
            </div>

            {matchingRooms.length === 0 ? (
              <div className="rounded-2xl border border-guest-border bg-guest-surface p-10 text-center">
                <p className="font-editorial text-[28px] font-semibold text-guest-ink mb-2">
                  No suites match your current filter
                </p>
                <p className="text-[14px] text-guest-ink-muted mb-5">
                  Try selecting a larger suite category or reducing the guest count per room.
                </p>
                <button
                  type="button"
                  onClick={resetSearchFilter}
                  className="min-h-[44px] px-6 rounded-full bg-guest-forest text-guest-bg text-[14px] font-semibold"
                >
                  Reset Search Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch">
                {matchingRooms.map((room, roomIdx) => {
                  const available = availabilityByCategory[room.id];
                  const isLow = available > 0 && available <= room.lowStockThreshold;
                  const isSoldOut = available === 0;
                  const badgeLabel = isSoldOut
                    ? 'Sold Out'
                    : isLow
                      ? `${available} Remaining`
                      : `${available} Available`;
                  const badgeClasses = isSoldOut
                    ? 'bg-[#FDECEC] text-[#6E1919]'
                    : isLow
                      ? 'bg-guest-terracotta-tint text-guest-terracotta-ink'
                      : 'bg-guest-forest-tint text-guest-forest';

                  return (
                    <Reveal3D key={room.id} delayMs={roomIdx * 80} className="h-full">
                      <Tilt3DCard
                        maxTilt={3.5}
                        className="h-full"
                        innerClassName="h-full flex flex-col justify-between rounded-2xl border border-guest-border bg-guest-surface overflow-hidden shadow-sm hover:shadow-[0_24px_48px_-24px_rgba(28,27,25,0.2)] transition-shadow duration-300"
                      >
                        <article className="flex flex-col justify-between h-full">
                          <div>
                            <div className="overflow-hidden">
                              <ResilientImage
                                src={room.image}
                                alt={`${room.name} interior with ${room.viewLabel.toLowerCase()}`}
                                fallbackLabel={room.name}
                                className="w-full h-56 sm:h-64 object-cover transition-transform duration-700 ease-out hover:scale-105"
                              />
                            </div>
                            <div className="p-6">
                              <header className="mb-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide ${badgeClasses}`}
                                  >
                                    {badgeLabel}
                                  </span>
                                  <span className="text-[12px] text-guest-ink-subtle whitespace-nowrap tabular-nums">
                                    {room.sqm} sqm · Up to {room.maxGuests} Guests
                                  </span>
                                </div>
                                <h3 className="font-editorial text-[26px] font-semibold leading-tight tracking-[-0.02em] text-guest-ink">
                                  {room.name}
                                </h3>
                              </header>
                              <p className="text-[14px] leading-relaxed text-guest-ink-muted">
                                {room.description}
                              </p>
                            </div>
                          </div>

                          <footer className="px-6 py-4 border-t border-guest-border flex flex-wrap items-center justify-between gap-3">
                            <span className="text-[16px] font-semibold text-guest-ink tabular-nums whitespace-nowrap">
                              {formatCurrency(room.rate)}{' '}
                              <span className="text-[12px] font-normal text-guest-ink-subtle">
                                / night
                              </span>
                            </span>
                            <button
                              type="button"
                              disabled={isSoldOut}
                              onClick={() => onOpenBooking(room.id)}
                              className="min-h-[42px] px-5 rounded-full bg-guest-forest text-guest-bg hover:bg-guest-forest-hover disabled:opacity-50 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0"
                            >
                              {isSoldOut ? 'Unavailable' : 'Reserve Suite'}
                            </button>
                          </footer>
                        </article>
                      </Tilt3DCard>
                    </Reveal3D>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Dining & Chauffeur Services */}
        <section className="py-16 sm:py-20 bg-guest-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex flex-col gap-16 sm:gap-20">
            <div id="dining" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
              <Reveal3D variant="swing-left" className="lg:col-span-6">
                <Tilt3DCard
                  maxTilt={3.5}
                  innerClassName="rounded-2xl overflow-hidden border border-guest-border shadow-sm hover:shadow-[0_24px_48px_-24px_rgba(28,27,25,0.2)] transition-shadow duration-300"
                >
                  <ResilientImage
                    src={HOTEL_IMAGES.dining}
                    alt="Hotel dining room with white tablecloths and warm sunlit arched windows"
                    fallbackLabel="Seasonal Dining Room"
                    className="w-full h-60 sm:h-80 lg:h-[360px] object-cover"
                  />
                </Tilt3DCard>
              </Reveal3D>
              <Reveal3D variant="swing-right" delayMs={80} className="lg:col-span-6 flex flex-col gap-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-guest-brass">
                  Food &amp; Beverage
                </span>
                <h2 className="font-editorial text-[34px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.02em] text-guest-ink text-balance">
                  Seasonal Dining &amp; 24/7 Room Service
                </h2>
                <p className="text-[15px] leading-[1.7] text-guest-ink-muted text-pretty">
                  Savor coastal breakfast, curated lunches, and evening tasting menus beneath our
                  sunlit arched windows—or let Chef Marcus deliver warm dishes straight to your
                  suite.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenPortal('dining')}
                    className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 rounded-full border border-guest-border bg-guest-bg text-guest-ink hover:bg-guest-sand hover:border-guest-brass/50 text-[14px] font-medium transition-colors whitespace-nowrap"
                  >
                    <Utensils className="w-4 h-4 text-guest-forest" aria-hidden="true" />
                    <span>Order In-Room Dining</span>
                  </button>
                </div>
              </Reveal3D>
            </div>

            <div
              id="transport"
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
            >
              <Reveal3D
                variant="swing-left"
                delayMs={80}
                className="lg:col-span-6 flex flex-col gap-4 order-2 lg:order-1"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-guest-brass">
                  Chauffeur &amp; Transfers
                </span>
                <h2 className="font-editorial text-[34px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.02em] text-guest-ink text-balance">
                  Private Car &amp; Airport Transportation
                </h2>
                <p className="text-[15px] leading-[1.7] text-guest-ink-muted text-pretty">
                  Reserve executive sedans, SUVs, or airport shuttles synchronized with your flight
                  schedule. Meet your assigned driver by name and view arrival updates right inside
                  your Guest Portal.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenPortal('transport')}
                    className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 rounded-full border border-guest-border bg-guest-bg text-guest-ink hover:bg-guest-sand hover:border-guest-brass/50 text-[14px] font-medium transition-colors whitespace-nowrap"
                  >
                    <Car className="w-4 h-4 text-guest-forest" aria-hidden="true" />
                    <span>Schedule Airport Transfer</span>
                  </button>
                </div>
              </Reveal3D>
              <Reveal3D variant="swing-right" className="lg:col-span-6 order-1 lg:order-2">
                <Tilt3DCard
                  maxTilt={3.5}
                  innerClassName="rounded-2xl overflow-hidden border border-guest-border shadow-sm hover:shadow-[0_24px_48px_-24px_rgba(28,27,25,0.2)] transition-shadow duration-300"
                >
                  <ResilientImage
                    src={HOTEL_IMAGES.carTransfer}
                    alt="Executive black sedan at modern hotel travertine entrance"
                    fallbackLabel="Private Chauffeur Fleet"
                    className="w-full h-60 sm:h-80 lg:h-[360px] object-cover object-[50%_78%]"
                  />
                </Tilt3DCard>
              </Reveal3D>
            </div>
          </div>
        </section>

        {/* Guest Perspectives / Gallery Stories */}
        <section
          id="gallery"
          className="py-16 sm:py-20 bg-guest-bg border-t border-guest-border"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <div className="mb-10 sm:mb-12">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-guest-brass">
                Guest Perspectives
              </span>
              <h2 className="font-editorial text-[34px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.02em] text-guest-ink mt-1">
                Stories from Recent Stays
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {TESTIMONIALS.map((item, idx) => (
                <Reveal3D key={item.id} delayMs={idx * 75} className="h-full">
                  <Tilt3DCard
                    maxTilt={3}
                    className="h-full"
                    innerClassName="h-full rounded-2xl border border-guest-border bg-guest-surface p-7 flex flex-col justify-between shadow-sm hover:shadow-[0_20px_40px_-24px_rgba(28,27,25,0.18)] transition-shadow duration-300"
                  >
                    <article className="flex flex-col justify-between h-full">
                      <div>
                        <div
                          className="flex items-center gap-1 text-guest-brass mb-4"
                          aria-label="5 out of 5 stars"
                        >
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-3.5 h-3.5 fill-guest-brass text-guest-brass"
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <p className="font-editorial text-[21px] leading-[1.45] text-guest-ink mb-5">
                          {item.quote}
                        </p>
                      </div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-guest-ink-subtle">
                        {item.author} · {item.suite}
                      </p>
                    </article>
                  </Tilt3DCard>
                </Reveal3D>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Warm Editorial Footer (Staff Login quietly placed here) */}
      <footer
        id="contact"
        className="border-t border-guest-border bg-guest-sand/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-14 pb-[max(2.5rem,env(safe-area-inset-bottom))] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <GrandviewCrest className="w-8 h-8" />
              <div className="leading-none">
                <h3 className="font-editorial text-[21px] font-semibold tracking-[-0.02em] text-guest-ink">
                  Grandview Hotel &amp; Suites
                </h3>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.22em] text-guest-ink-subtle mt-0.5">
                  Harbor District
                </span>
              </div>
            </div>
            <p className="text-[13px] leading-relaxed text-guest-ink-muted">
              420 Harbor Boulevard, Suite 100
              <br />
              Host Desk: +1 (415) 555-0192
            </p>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-guest-ink mb-3">
              Accommodations
            </h4>
            <ul className="flex flex-col gap-0.5 text-[13px] text-guest-ink-muted">
              <li>
                <a
                  href="#rooms"
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  Suites &amp; Residences
                </a>
              </li>
              <li>
                <a
                  href="#dining"
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  Seasonal Dining
                </a>
              </li>
              <li>
                <a
                  href="#transport"
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  Chauffeur &amp; Transfers
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-guest-ink mb-3">
              Guest Services
            </h4>
            <ul className="flex flex-col gap-0.5 text-[13px] text-guest-ink-muted">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPortal()}
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  Guest Portal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setConciergeOpen(true)}
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  Speak with a Host
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('faq')}
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  FAQ &amp; Check-in Policy
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-guest-ink mb-3">
              Information
            </h4>
            <ul className="flex flex-col gap-0.5 text-[13px] text-guest-ink-muted">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('privacy')}
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('terms')}
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Quiet Footer Bottom Bar with subtle Staff Login */}
        <div className="border-t border-guest-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-5 flex flex-wrap items-center justify-between gap-3 text-[12px] text-guest-ink-subtle">
            <span>© 2026 Grandview Hotel &amp; Suites. All rights reserved.</span>
            <button
              type="button"
              onClick={onOpenErp}
              className="hover:text-guest-ink transition-colors underline decoration-guest-border underline-offset-4 hover:decoration-guest-ink"
            >
              Staff Login
            </button>
          </div>
        </div>
      </footer>

      <ConciergeDrawer
        open={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        context="public"
      />
    </div>
  );
}
