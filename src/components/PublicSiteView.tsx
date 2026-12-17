import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, MapPin, Phone, X } from 'lucide-react';
import { ROOM_CATEGORY_META } from '../data/seed';
import type { CreateBookingInput } from '../store/useErpStore';
import type { PropertySettings, Room, RoomCategory } from '../types/erp';
import { diffNights, formatCurrency, HERO_LOBBY_IMAGE, ROOM_CATEGORY_IMAGES } from '../utils/format';
import { SafeImage } from './SafeImage';

interface PublicSiteViewProps {
  settings: PropertySettings;
  rooms: Room[];
  onReturnToErp: () => void;
  onSubmitGuestBooking: (input: CreateBookingInput) => { ref: string };
}

const FEATURED_CATEGORIES: RoomCategory[] = ['Deluxe King', 'Executive Suite', 'Penthouse'];

export function PublicSiteView({
  settings,
  rooms,
  onReturnToErp,
  onSubmitGuestBooking,
}: PublicSiteViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<RoomCategory | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [checkIn, setCheckIn] = useState('2026-12-18');
  const [checkOut, setCheckOut] = useState('2026-12-20');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const availableByCategory = (cat: RoomCategory) =>
    rooms.filter((r) => r.category === cat && r.status === 'Available');

  const handleBook = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !guestName.trim() || !guestPhone.trim()) return;
    const avail = availableByCategory(selectedCategory);
    const chosenRoom = avail[0] ?? rooms.find((r) => r.category === selectedCategory) ?? rooms[0];
    if (!chosenRoom) return;
    const created = onSubmitGuestBooking({
      guestName,
      guestPhone,
      guestEmail,
      roomNumber: chosenRoom.number,
      roomCategory: selectedCategory,
      nightlyRate: ROOM_CATEGORY_META[selectedCategory].rate,
      checkIn,
      checkOut,
      paymentStatus: 'Pending Payment',
      source: 'Public Site',
      requireOtp: settings.requireOtpForPublic,
    });
    setConfirmedRef(created.ref);
    setGuestName('');
    setGuestPhone('');
    setGuestEmail('');
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col animate-surface-in">
      {/* Three-zone clean top bar */}
      <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface-container-lowest/95 backdrop-blur-xs">
        <div className="max-w-6xl mx-auto h-16 px-gutter-md lg:px-gutter-lg flex items-center justify-between gap-8">
          <span className="font-headline text-headline-md text-light-on-surface whitespace-nowrap shrink-0">
            Grandview Hospitality
          </span>
          <nav aria-label="Public site navigation" className="hidden md:flex items-center gap-6 text-body-md text-light-on-surface-variant">
            <a href="#suites" className="hover:text-light-primary transition-colors whitespace-nowrap shrink-0">
              Suites
            </a>
            <a href="#stay" className="hover:text-light-primary transition-colors whitespace-nowrap shrink-0">
              The Stay
            </a>
            <a href="#contact" className="hover:text-light-primary transition-colors whitespace-nowrap shrink-0">
              Location
            </a>
          </nav>
          <button
            type="button"
            onClick={onReturnToErp}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Return to Admin ERP
          </button>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="relative h-[520px] lg:h-[580px] w-full overflow-hidden">
        <SafeImage
          src={HERO_LOBBY_IMAGE}
          alt="Sunlit lobby of Grandview Hospitality overlooking coastal gardens"
          fallbackTitle="Grandview Hospitality"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/15" />
        <div className="absolute inset-0 max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pb-12 lg:pb-16 flex flex-col justify-end">
          <p className="font-body text-body-md text-white/85 mb-2">
            {settings.propertyName} · Monterey Coast
          </p>
          <h1 className="font-display text-display-sm-mobile sm:text-display-lg text-white max-w-2xl mb-5">
            Quiet architectural stays along the Pacific terrace.
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#suites"
              className="px-5 py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              Reserve a Suite
            </a>
          </div>
        </div>
      </section>

      {/* Room Showcase connected to live ERP availability */}
      <section id="suites" className="max-w-6xl mx-auto w-full px-gutter-md lg:px-gutter-lg py-16">
        <div className="mb-10 max-w-xl">
          <h2 className="font-headline text-headline-lg text-light-on-surface mb-2">Accommodations</h2>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Availability reflects the live room inventory in Grandview ERP.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {FEATURED_CATEGORIES.map((cat) => {
            const meta = ROOM_CATEGORY_META[cat];
            const openCount = availableByCategory(cat).length;
            return (
              <article
                key={cat}
                className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={ROOM_CATEGORY_IMAGES[cat]}
                      alt={`${cat} interior`}
                      fallbackTitle={cat}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-gutter-lg">
                    <h3 className="font-headline text-headline-md text-light-on-surface mb-1">{cat}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant mb-3">
                      {meta.sizeSqFt} sq ft · Up to {meta.maxGuests} guests ·{' '}
                      {openCount > 0 ? `${openCount} ready today` : 'Waitlist'}
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant">{meta.description}</p>
                  </div>
                </div>
                <div className="px-gutter-lg pb-gutter-lg pt-3 border-t border-light-outline-variant flex items-center justify-between">
                  <span className="font-mono text-title-md text-light-on-surface tabular-nums">
                    {formatCurrency(meta.rate, false)}
                    <span className="font-body text-body-sm text-light-on-surface-variant"> / night</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedRef(null);
                      setSelectedCategory(cat);
                    }}
                    className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors whitespace-nowrap"
                  >
                    Request Stay
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Details / Location */}
      <section id="stay" className="border-t border-light-outline-variant bg-light-surface-container-low py-14">
        <div className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          <div>
            <h3 className="font-headline text-headline-sm text-light-on-surface mb-1.5">Check-In &amp; Departure</h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Arrival from {settings.checkInTime} · Departure until {settings.checkOutTime}. Private chauffeur transfers available on request.
            </p>
          </div>
          <div>
            <h3 className="font-headline text-headline-sm text-light-on-surface mb-1.5">In-Room Dining</h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Seasonal coastal kitchen serving fresh sea bass, truffle risotto, and single-origin espresso directly to your suite.
            </p>
          </div>
          <div id="contact">
            <h3 className="font-headline text-headline-sm text-light-on-surface mb-1.5">Concierge Desk</h3>
            <p className="font-body text-body-md text-light-on-surface-variant flex items-center gap-1.5 mb-1">
              <MapPin className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              {settings.address}
            </p>
            <p className="font-mono text-mono-sm text-light-on-surface-variant flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />
              {settings.contactPhone}
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-light-outline-variant bg-light-surface py-6">
        <div className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-wrap items-center justify-between gap-3 text-body-sm text-light-on-surface-variant">
          <span>© 2026 Grandview Hospitality</span>
          <span>Live guest preview synced with Admin ERP</span>
        </div>
      </footer>

      {/* Guest Reservation Request Modal */}
      {selectedCategory && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-surface-dim/80 p-gutter-md"
          onClick={() => setSelectedCategory(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-xl animate-surface-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-gutter-md">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                {confirmedRef ? 'Reservation Received' : `Request ${selectedCategory}`}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSelectedCategory(null)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-sm hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {confirmedRef ? (
              <div className="flex flex-col gap-gutter-md">
                <div className="rounded-lg border border-light-success/30 bg-light-success-container p-gutter-md flex items-start gap-3 text-light-on-success-container">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-label text-label-md">Reference {confirmedRef}</p>
                    <p className="font-body text-body-sm mt-0.5">
                      {settings.requireOtpForPublic
                        ? 'Your request has been sent to the Grandview desk and is awaiting OTP verification.'
                        : 'Your reservation has been confirmed in Grandview ERP.'}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    className="px-4 py-2 rounded-sm border border-light-outline-variant font-label text-label-md"
                  >
                    Continue Browsing
                  </button>
                  <button
                    type="button"
                    onClick={onReturnToErp}
                    className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md"
                  >
                    View in Admin ERP
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBook} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="font-label text-label-md">Full Name</span>
                  <input
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Jordan Ellis"
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Phone Number</span>
                  <input
                    required
                    type="tel"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+1 (415) 555-0192"
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Email</span>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="jordan@example.com"
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Check-In</span>
                  <input
                    type="date"
                    required
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md font-mono"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Check-Out</span>
                  <input
                    type="date"
                    required
                    min={checkIn}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md font-mono"
                  />
                </label>
                <div className="sm:col-span-2 rounded-lg bg-light-surface-container-low px-3.5 py-2.5 flex items-center justify-between">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {diffNights(checkIn, checkOut)} nights · {formatCurrency(ROOM_CATEGORY_META[selectedCategory].rate, false)}/night
                  </span>
                  <span className="font-headline text-headline-sm tabular-nums">
                    {formatCurrency(diffNights(checkIn, checkOut) * ROOM_CATEGORY_META[selectedCategory].rate)}
                  </span>
                </div>
                <div className="sm:col-span-2 flex justify-end gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    className="px-4 py-2 rounded-sm border border-light-outline-variant font-label text-label-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
