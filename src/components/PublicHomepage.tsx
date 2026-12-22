import { FormEvent, useMemo, useState } from 'react';
import {
  BedDouble,
  Car,
  ConciergeBell,
  Menu,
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
import { ResilientImage } from './ResilientImage';
import { StatusBadge } from './StatusBadge';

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
  const [searchError, setSearchError] = useState('');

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

  const navLinks = [
    { href: '#about', label: 'About' },
    { href: '#rooms', label: 'Rooms & Suites' },
    { href: '#dining', label: 'Dining' },
    { href: '#transport', label: 'Car Service' },
    { href: '#gallery', label: 'Gallery' },
    { href: '#contact', label: 'Contact' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Clean White Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface-container-lowest pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl h-16 flex items-center justify-between gap-gutter-sm sm:gap-gutter-md">
          <a
            href="#top"
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 rounded"
          >
            <span className="w-2 h-2 rounded-full bg-light-gold shrink-0" aria-hidden="true" />
            <span className="font-headline text-headline-sm sm:text-headline-md text-light-on-surface tracking-tight truncate">
              Grandview Hotel &amp; Suites
            </span>
          </a>

          <nav
            aria-label="Primary site navigation"
            className="hidden lg:flex items-center gap-gutter-lg"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-body text-body-md text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => onOpenPortal()}
              className="hidden sm:inline-flex items-center justify-center px-gutter-md py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-md">Guest Portal</span>
            </button>

            <button
              type="button"
              onClick={onOpenErp}
              className="hidden md:inline-flex items-center justify-center px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-md">Admin Panel</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-md max-h-[calc(100dvh-4rem)] overflow-y-auto shadow-lg">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] flex items-center px-2 rounded-lg font-body text-body-lg text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 mt-2 border-t border-light-outline-variant flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenPortal();
                  }}
                  className="w-full min-h-[44px] py-2.5 px-gutter-md rounded-lg border border-light-outline-variant text-center font-label text-label-lg text-light-primary hover:bg-light-primary-tint transition-colors"
                >
                  Guest Portal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenErp();
                  }}
                  className="w-full min-h-[44px] py-2.5 px-gutter-md rounded-lg bg-light-primary text-center font-label text-label-lg text-light-on-primary hover:bg-light-primary-container transition-colors"
                >
                  Admin Panel
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Bright Editorial Hero + Floating White Booking Panel */}
        <section className="bg-light-surface pt-gutter-lg sm:pt-gutter-xl pb-gutter-xl sm:pb-section">
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md sm:gap-gutter-lg items-end mb-gutter-lg sm:mb-gutter-xl">
              <div className="lg:col-span-8 flex flex-col gap-gutter-sm">
                <div className="inline-flex items-center gap-2">
                  <span className="w-6 h-px bg-light-gold" aria-hidden="true" />
                  <span className="font-label text-label-sm uppercase tracking-widest text-light-on-gold-container">
                    Harbor District · {TOTAL_HOTEL_ROOMS} Rooms &amp; Suites
                  </span>
                </div>
                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                  Sunlit hospitality, crafted for unhurried stays
                </h1>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-gutter-md">
                <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                  Architectural suites, seasonal coastal dining, private chauffeur transfers, and
                  seamless SMS or WhatsApp verified check-in.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-gutter-sm">
                  <a
                    href="#rooms"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-gutter-md py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap"
                  >
                    <span className="font-label text-label-lg">Explore Suites</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenPortal()}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
                  >
                    <span className="font-label text-label-lg">My Reservation</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bright Architectural Photo + Floating White Booking Bar */}
            <div className="relative">
              <div className="rounded-xl overflow-hidden border border-light-outline-variant shadow-sm">
                <ResilientImage
                  src={HOTEL_IMAGES.heroLobby}
                  alt="Sunlit modern hotel lobby with travertine stone and warm oak seating"
                  fallbackLabel="Grandview Lobby"
                  className="w-full h-[240px] sm:h-[340px] md:h-[460px] object-cover"
                />
              </div>

              <form
                onSubmit={handleSearchSubmit}
                className="relative mt-4 lg:-mt-12 mx-auto max-w-6xl rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-lg"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md items-end">
                  <label className="flex flex-col gap-1.5 min-w-0">
                    <span className="font-label text-label-md text-light-on-surface">Check-in</span>
                    <input
                      type="date"
                      value={searchCriteria.checkIn}
                      min="2026-12-17"
                      onChange={(e) =>
                        onUpdateSearch({ ...searchCriteria, checkIn: e.target.value })
                      }
                      className="w-full min-w-0 min-h-[44px] rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 min-w-0">
                    <span className="font-label text-label-md text-light-on-surface">
                      Check-out
                    </span>
                    <input
                      type="date"
                      value={searchCriteria.checkOut}
                      min={searchCriteria.checkIn}
                      onChange={(e) =>
                        onUpdateSearch({ ...searchCriteria, checkOut: e.target.value })
                      }
                      className="w-full min-w-0 min-h-[44px] rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 min-w-0">
                    <span className="font-label text-label-md text-light-on-surface">Guests</span>
                    <select
                      value={searchCriteria.guestsLabel}
                      onChange={(e) =>
                        onUpdateSearch({
                          ...searchCriteria,
                          guestsLabel: e.target.value,
                          guestCount: parseGuestCount(e.target.value),
                        })
                      }
                      className="w-full min-w-0 min-h-[44px] rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    >
                      {GUEST_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5 min-w-0">
                    <span className="font-label text-label-md text-light-on-surface">
                      Room Category
                    </span>
                    <select
                      value={searchCriteria.categoryFilter}
                      onChange={(e) =>
                        onUpdateSearch({ ...searchCriteria, categoryFilter: e.target.value })
                      }
                      className="w-full min-w-0 min-h-[44px] rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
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
                    className="w-full sm:col-span-2 lg:col-span-1 min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap"
                  >
                    <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-lg">Search Availability</span>
                  </button>
                </div>

                {searchError && (
                  <div className="mt-gutter-md rounded-lg border border-light-outline-variant bg-light-error-container px-gutter-md py-2.5 text-light-on-error-container font-body text-body-md">
                    {searchError}
                  </div>
                )}

                {searchCriteria.searched && !searchError && (
                  <div
                    className={`mt-gutter-md rounded-lg border border-light-outline-variant px-gutter-md py-2.5 flex flex-wrap items-center justify-between gap-gutter-md ${
                      matchingAvailableTotal > 0
                        ? 'bg-light-success-container text-light-on-success-container'
                        : 'bg-light-warning-container text-light-on-warning-container'
                    }`}
                  >
                    <span className="font-body text-body-md tabular-nums">
                      {matchingAvailableTotal > 0
                        ? `${matchingAvailableTotal} ${
                            matchingAvailableTotal === 1 ? 'room' : 'rooms'
                          } available for ${formatDateRange(
                            searchCriteria.checkIn,
                            searchCriteria.checkOut
                          )} (${nights} ${
                            nights === 1 ? 'night' : 'nights'
                          }). Instant SMS & WhatsApp OTP confirmation ready.`
                        : 'No suites match those exact criteria. Reset filters to view all open categories.'}
                    </span>
                    <div className="flex items-center gap-gutter-md">
                      {isFiltered && (
                        <button
                          type="button"
                          onClick={resetSearchFilter}
                          className="font-label text-label-md underline whitespace-nowrap"
                        >
                          Reset Filter
                        </button>
                      )}
                      {matchingAvailableTotal > 0 && (
                        <a
                          href="#rooms"
                          className="font-label text-label-md underline whitespace-nowrap"
                        >
                          Select Suite
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </section>

        {/* Editorial Introduction & Amenities */}
        <section
          id="about"
          className="py-section max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl border-t border-light-outline-variant"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-5 flex flex-col gap-gutter-md">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
                The Grandview Standard
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Quiet residential comfort, connected to every service
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                From advance reservations and digital check-in to in-room dining and chauffeur
                dispatch, every detail of your stay is orchestrated with calm precision.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-gutter-xl gap-y-gutter-lg">
              <div className="flex items-start gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
                <div className="w-10 h-10 shrink-0 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                  <BedDouble className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    142 Rooms &amp; Suites
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Natural oak finishes, acoustic glazing, and dedicated workspaces.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
                <div className="w-10 h-10 shrink-0 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                  <ConciergeBell className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    24/7 In-Room Dining
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Seasonal kitchen menu with live order preparation tracking.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
                <div className="w-10 h-10 shrink-0 rounded-full bg-light-gold-container text-light-on-gold-container flex items-center justify-center">
                  <Car className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    18 Chauffeur Vehicles
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Flight-synced airport sedans and private city transfers.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
                <div className="w-10 h-10 shrink-0 rounded-full bg-light-primary-tint text-light-primary flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    Instant OTP Verification
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Secure SMS and WhatsApp confirmation with itemized e-receipts.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Room Categories & Luxury Suites (Soft Beige Band) */}
        <section
          id="rooms"
          className="py-section bg-light-surface-container-low border-y border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-xl">
              <div>
                <span className="font-label text-label-sm uppercase tracking-widest text-light-on-gold-container">
                  Accommodations
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-surface">
                  Room Categories &amp; Luxury Suites
                </h2>
              </div>
              <div className="flex items-center gap-gutter-md">
                {isFiltered && (
                  <button
                    type="button"
                    onClick={resetSearchFilter}
                    className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface underline whitespace-nowrap"
                  >
                    Show All Suites
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenPortal()}
                  className="font-label text-label-lg text-light-primary-container hover:underline whitespace-nowrap"
                >
                  Manage Existing Booking
                </button>
              </div>
            </div>

            {matchingRooms.length === 0 ? (
              <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center">
                <p className="font-headline text-headline-md text-light-on-surface mb-1">
                  No suites match your current filter
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant mb-gutter-md">
                  Try selecting a larger suite category or reducing the guest count per room.
                </p>
                <button
                  type="button"
                  onClick={resetSearchFilter}
                  className="px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Reset Search Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
                {matchingRooms.map((room) => {
                  const available = availabilityByCategory[room.id];
                  const isLow = available > 0 && available <= room.lowStockThreshold;
                  const isSoldOut = available === 0;
                  const badgeLabel = isSoldOut
                    ? 'Sold Out'
                    : isLow
                      ? `${available} Remaining`
                      : `${available} Available`;
                  const badgeTone = isSoldOut ? 'error' : isLow ? 'gold' : 'sage';

                  return (
                    <article
                      key={room.id}
                      className="flex flex-col justify-between rounded-xl border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-state-change"
                    >
                      <div>
                        <ResilientImage
                          src={room.image}
                          alt={`${room.name} interior with ${room.viewLabel.toLowerCase()}`}
                          fallbackLabel={room.name}
                          className="w-full h-52 sm:h-60 object-cover"
                        />
                        <div className="p-gutter-md sm:p-gutter-lg">
                          <header className="mb-gutter-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                              <StatusBadge label={badgeLabel} tone={badgeTone} />
                              <span className="font-body text-body-sm text-light-on-surface-variant whitespace-nowrap tabular-nums">
                                {room.sqm} sqm · Up to {room.maxGuests} Guests
                              </span>
                            </div>
                            <h3 className="font-headline text-headline-sm text-light-on-surface">
                              {room.name}
                            </h3>
                          </header>
                          <p className="font-body text-body-md text-light-on-surface-variant">
                            {room.description}
                          </p>
                        </div>
                      </div>

                      <footer className="px-gutter-md sm:px-gutter-lg py-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                        <span className="font-title text-title-md text-light-on-surface tabular-nums whitespace-nowrap">
                          {formatCurrency(room.rate)}{' '}
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            / night
                          </span>
                        </span>
                        <button
                          type="button"
                          disabled={isSoldOut}
                          onClick={() => onOpenBooking(room.id)}
                          className="min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-50 transition-colors duration-state-change whitespace-nowrap shrink-0"
                        >
                          <span className="font-label text-label-md">
                            {isSoldOut ? 'Unavailable' : 'Reserve Suite'}
                          </span>
                        </button>
                      </footer>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Dining & Chauffeur Services (Pure White Band) */}
        <section className="py-section bg-light-surface-container-lowest">
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-section">
            <div id="dining" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              <div className="lg:col-span-6">
                <ResilientImage
                  src={HOTEL_IMAGES.dining}
                  alt="Hotel dining room with white tablecloths and warm sunlit arched windows"
                  fallbackLabel="Seasonal Dining Room"
                  className="w-full h-56 sm:h-72 lg:h-80 object-cover rounded-xl border border-light-outline-variant"
                />
              </div>
              <div className="lg:col-span-6 flex flex-col gap-gutter-md">
                <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
                  Food &amp; Beverage
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                  Seasonal Dining &amp; 24/7 Room Service
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Savor coastal breakfast, curated business lunches, and evening tasting menus in
                  our sunlit dining room—or order directly to your suite with live kitchen
                  preparation updates.
                </p>
                <div className="flex flex-wrap gap-gutter-sm pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenPortal('dining')}
                    className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
                  >
                    <Utensils className="w-4 h-4 text-light-primary" aria-hidden="true" />
                    <span className="font-label text-label-lg">Order In-Room Dining</span>
                  </button>
                </div>
              </div>
            </div>

            <div
              id="transport"
              className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center"
            >
              <div className="lg:col-span-6 flex flex-col gap-gutter-md order-2 lg:order-1">
                <span className="font-label text-label-sm uppercase tracking-widest text-light-on-gold-container">
                  Chauffeur &amp; Transfers
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                  Private Car &amp; Airport Transportation
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Reserve executive sedans, SUVs, or airport shuttles synchronized with your flight
                  schedule. View assigned driver credentials, vehicle registration, and dispatch
                  status in your Guest Portal.
                </p>
                <div className="flex flex-wrap gap-gutter-sm pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenPortal('transport')}
                    className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-lg border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
                  >
                    <Car className="w-4 h-4 text-light-primary" aria-hidden="true" />
                    <span className="font-label text-label-lg">Schedule Airport Transfer</span>
                  </button>
                </div>
              </div>
              <div className="lg:col-span-6 order-1 lg:order-2">
                <ResilientImage
                  src={HOTEL_IMAGES.carTransfer}
                  alt="Executive black sedan at modern hotel travertine entrance"
                  fallbackLabel="Private Chauffeur Fleet"
                  className="w-full h-56 sm:h-72 lg:h-80 object-cover object-[50%_78%] rounded-xl border border-light-outline-variant"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Gallery & Guest Testimonials (Warm Ivory) */}
        <section
          id="gallery"
          className="py-section bg-light-surface border-t border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl">
            <div className="mb-gutter-xl">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
                Guest Perspectives
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Stories from Recent Stays
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {TESTIMONIALS.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="flex items-center gap-1 text-light-gold mb-gutter-sm"
                      aria-label="5 out of 5 stars"
                    >
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-light-gold text-light-gold"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="font-body text-body-md text-light-on-surface mb-gutter-md">
                      {item.quote}
                    </p>
                  </div>
                  <p className="font-label text-label-md text-light-on-surface-variant">
                    {item.author} · {item.suite}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Soft Beige Footer */}
      <footer
        id="contact"
        className="border-t border-light-outline-variant bg-light-surface-container-low"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl pt-gutter-xl sm:pt-section pb-[max(2.5rem,env(safe-area-inset-bottom))] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg sm:gap-gutter-xl">
          <div>
            <h3 className="font-headline text-headline-sm text-light-on-surface mb-gutter-sm">
              Grandview Hotel &amp; Suites
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              420 Harbor Boulevard, Suite 100
              <br />
              Concierge: +1 (415) 555-0192
            </p>
          </div>

          <div>
            <h4 className="font-label text-label-md text-light-on-surface mb-gutter-sm">
              Accommodations
            </h4>
            <ul className="flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface-variant">
              <li>
                <a href="#rooms" className="hover:text-light-primary transition-colors">
                  Room Categories
                </a>
              </li>
              <li>
                <a href="#dining" className="hover:text-light-primary transition-colors">
                  Food &amp; Beverage
                </a>
              </li>
              <li>
                <a href="#transport" className="hover:text-light-primary transition-colors">
                  Car Services
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-label text-label-md text-light-on-surface mb-gutter-sm">Portals</h4>
            <ul className="flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface-variant">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPortal()}
                  className="hover:text-light-primary transition-colors"
                >
                  Customer Portal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenErp}
                  className="hover:text-light-primary transition-colors"
                >
                  Admin Panel
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('faq')}
                  className="hover:text-light-primary transition-colors"
                >
                  FAQ &amp; Check-in Policy
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-label text-label-md text-light-on-surface mb-gutter-sm">Legal</h4>
            <ul className="flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface-variant">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('privacy')}
                  className="hover:text-light-primary transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('terms')}
                  className="hover:text-light-primary transition-colors"
                >
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
