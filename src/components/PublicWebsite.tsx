import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { useHotel } from '../context/HotelContext';
import { DESIGN_IMAGES } from '../data/seedData';
import { ConciergeInquiry, GalleryCategory, GalleryItem } from '../types/hotel';
import { SafeImage } from './SafeImage';
import {
  EASE_OUT,
  fadeUp,
  modalBackdrop,
  modalPanel,
  revealOnScroll,
  staggerContainer,
  staggerItem,
} from './motion';

interface PublicWebsiteProps {
  onOpenAdmin: () => void;
  darkMode: boolean;
  onToggleTheme: () => void;
}

export const PublicWebsite: React.FC<PublicWebsiteProps> = ({
  onOpenAdmin,
  darkMode,
  onToggleTheme,
}) => {
  const { website, rooms, foodItems, vehicles, gallery, submitInquiry } = useHotel();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  const [galleryFilter, setGalleryFilter] = useState<'all' | GalleryCategory>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);

  // Concierge form state
  const [inqName, setInqName] = useState('');
  const [inqContact, setInqContact] = useState('');
  const [inqInterest, setInqInterest] = useState<ConciergeInquiry['interest']>('Room Inquiry');
  const [inqMessage, setInqMessage] = useState('');
  const [inqError, setInqError] = useState<string | null>(null);
  const [inqSuccess, setInqSuccess] = useState(false);

  // Live room tiers derived from physical inventory
  const roomTiers = useMemo(() => {
    const activeRooms = rooms.filter((r) => !r.archived);
    const standard = activeRooms.filter((r) => r.type === 'Standard');
    const deluxe = activeRooms.filter((r) => r.type === 'Deluxe');
    const suite = activeRooms.filter((r) => r.type === 'Suite');

    return [
      {
        title: 'Standard Courtyard',
        availableCount: standard.filter((r) => r.status === 'Available').length,
        price: standard[0]?.pricePerNight ?? 165,
        description:
          'Quiet inner-courtyard room with Queen bed, rainfall shower, and bespoke writing desk.',
        guests: 'Up to 2 Guests',
        specs: '28 m² · Wi-Fi · Breakfast',
        image: DESIGN_IMAGES.roomDeluxe,
      },
      {
        title: 'Deluxe King',
        availableCount: deluxe.filter((r) => r.status === 'Available').length,
        price: deluxe[0]?.pricePerNight ?? 230,
        description:
          'Corner daylight room with King bed, warm oak panelling, lounge seating, and artisan minibar.',
        guests: 'Up to 2 Adults, 1 Child',
        specs: '36 m² · Balcony · Workspace',
        image: DESIGN_IMAGES.roomDeluxe,
      },
      {
        title: 'Executive Suite',
        availableCount: suite.filter((r) => r.status === 'Available').length,
        price: suite[0]?.pricePerNight ?? 420,
        description:
          'Separate living parlor, panoramic promenade views, soaking tub, and priority airport transfer.',
        guests: 'Up to 4 Guests',
        specs: '64 m² · Dining Nook · Butler',
        image: DESIGN_IMAGES.roomSuite,
      },
    ];
  }, [rooms]);

  const featuredDishes = useMemo(() => {
    const featured = foodItems.filter((f) => f.featuredOnWebsite && f.stock > 0);
    return featured.length > 0 ? featured.slice(0, 4) : foodItems.slice(0, 4);
  }, [foodItems]);

  const featuredFleet = useMemo(() => {
    const categories: Array<'Sedan' | 'Luxury SUV' | 'Traveller'> = [
      'Sedan',
      'Luxury SUV',
      'Traveller',
    ];
    return categories
      .map((cat) => vehicles.find((v) => v.category === cat))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));
  }, [vehicles]);

  const visibleGallery = useMemo(() => {
    return gallery.filter(
      (g) => g.visible && (galleryFilter === 'all' || g.category === galleryFilter)
    );
  }, [gallery, galleryFilter]);

  const openInquiryFor = (interest: ConciergeInquiry['interest'], prefillMsg = '') => {
    setInqInterest(interest);
    if (prefillMsg) setInqMessage(prefillMsg);
    setInqError(null);
    setInqSuccess(false);
    setInquiryModalOpen(true);
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inqName.trim() || !inqContact.trim() || !inqMessage.trim()) {
      setInqError('Please fill in your name, email or phone, and message.');
      return;
    }
    submitInquiry({
      name: inqName.trim(),
      contact: inqContact.trim(),
      interest: inqInterest,
      message: inqMessage.trim(),
    });
    setInqError(null);
    setInqSuccess(true);
    setInqName('');
    setInqContact('');
    setInqMessage('');
  };

  return (
    <div className="bg-light-background text-light-on-background font-body antialiased min-h-screen flex flex-col">
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 left-0 right-0 h-0.5 origin-left bg-warm-champagne z-40 pointer-events-none no-print"
      />

      {!website.published && (
        <div className="bg-warning-container text-on-warning-container border-b border-warning/20 px-page-margin py-gutter-xs text-center font-label text-label-sm flex items-center justify-center gap-gutter-md">
          <span>Draft Preview: Public Website is currently marked Unpublished in Admin Website Management.</span>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="underline font-bold hover:opacity-80 whitespace-nowrap shrink-0"
          >
            Return to Admin
          </button>
        </div>
      )}

      {/* Top Navigation (Strict 3-Zone Contract) */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex items-center justify-between gap-8">
          <a href="#hero" className="flex items-center gap-gutter-sm whitespace-nowrap shrink-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-deep-navy text-warm-champagne shrink-0">
              <span className="material-symbols-outlined text-headline-sm">apartment</span>
            </span>
            <span className="font-headline text-headline-sm text-light-on-surface leading-none">
              {website.hotelName}
            </span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-gutter-lg"
          >
            <a
              href="#about"
              className="font-label text-label-lg text-light-on-surface hover:text-light-secondary hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              About
            </a>
            <a
              href="#rooms"
              className="font-label text-label-lg text-light-on-surface hover:text-light-secondary hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Rooms
            </a>
            <a
              href="#dining"
              className="font-label text-label-lg text-light-on-surface hover:text-light-secondary hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Dining
            </a>
            <a
              href="#vehicles"
              className="font-label text-label-lg text-light-on-surface hover:text-light-secondary hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Vehicles
            </a>
            <a
              href="#gallery"
              className="font-label text-label-lg text-light-on-surface hover:text-light-secondary hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Gallery
            </a>
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={onToggleTheme}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change shrink-0"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={darkMode ? 'light' : 'dark'}
                  initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="material-symbols-outlined text-title-md"
                >
                  {darkMode ? 'light_mode' : 'dark_mode'}
                </motion.span>
              </AnimatePresence>
            </button>
            <button
              type="button"
              onClick={() => openInquiryFor('Room Inquiry')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary hover:opacity-90 transition-opacity duration-state-change font-label text-label-lg whitespace-nowrap shrink-0"
            >
              Contact Concierge
            </button>
          </div>
        </div>
      </motion.header>

      <main className="flex-1">
        {/* Hero Section */}
        <section id="hero" className="relative bg-deep-navy text-pure-white overflow-hidden">
          <div className="absolute inset-0">
            <SafeImage
              src={DESIGN_IMAGES.heroExterior}
              alt="Aurelia Grand Hotel illuminated facade at twilight"
              className="w-full h-full object-cover"
              fallbackIcon="apartment"
            />
            <div className="absolute inset-0 bg-deep-navy/70" />
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="relative max-w-7xl mx-auto px-page-margin py-section lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-end"
          >
            <div className="lg:col-span-8 flex flex-col gap-gutter-md">
              <motion.div variants={staggerItem} className="inline-flex items-center gap-gutter-sm">
                <span className="w-8 h-0.5 bg-warm-champagne" />
                <span className="font-label text-label-md text-warm-champagne tracking-widest">
                  {website.tagline}
                </span>
              </motion.div>
              <motion.h1
                variants={fadeUp}
                className="font-headline text-display-lg text-pure-white text-balance max-w-2xl"
              >
                {website.heroHeadline}
              </motion.h1>
              <motion.p
                variants={fadeUp}
                className="font-body text-body-lg text-pure-white/90 max-w-prose text-pretty"
              >
                {website.heroDescription}
              </motion.p>
              <motion.div
                variants={staggerItem}
                className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm"
              >
                <motion.a
                  href="#rooms"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-warm-champagne text-on-accent hover:bg-warm-champagne/90 transition-colors duration-state-change font-label text-label-lg whitespace-nowrap shrink-0"
                >
                  Explore Rooms
                </motion.a>
                <motion.a
                  href="#contact"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded border border-pure-white/40 text-pure-white hover:bg-pure-white/10 transition-colors duration-state-change font-label text-label-lg whitespace-nowrap shrink-0"
                >
                  Reach Front Desk
                </motion.a>
              </motion.div>
            </div>

            <motion.div
              variants={fadeUp}
              className="lg:col-span-4 bg-light-surface text-light-on-surface rounded-md p-gutter-lg border border-light-outline-variant shadow-sm flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-secondary">
                  Direct Reservations Desk
                </span>
                <span className="material-symbols-outlined text-warm-champagne">concierge</span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                All room, dining, and vehicle arrangements are handled personally by our 24/7 front
                desk team.
              </p>
              <div className="pt-gutter-xs border-t border-light-outline-variant flex items-center justify-between text-body-sm">
                <span className="text-light-on-surface-variant">Front Desk</span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {website.phone}
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="mt-gutter-xs w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-surface-container hover:bg-light-surface-container-high border border-light-outline-variant text-light-primary font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md">dashboard</span>
                <span>Open Staff ERP Console</span>
              </button>
            </motion.div>
          </motion.div>
        </section>

        {/* About the Hotel */}
        <motion.section
          {...revealOnScroll}
          id="about"
          className="py-section bg-light-surface border-b border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-gutter-md">
              <span className="font-label text-label-md text-light-secondary tracking-wider">
                About the Hotel
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                {website.aboutHeadline}
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                {website.aboutDescription}
              </p>
              <div className="grid grid-cols-2 gap-gutter-md pt-gutter-sm">
                <div className="flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-secondary">wifi</span>
                  <div>
                    <p className="font-label text-label-lg text-light-on-surface">
                      High-Speed Fiber
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Dedicated property-wide Wi-Fi
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-secondary">spa</span>
                  <div>
                    <p className="font-label text-label-lg text-light-on-surface">
                      Courtyard Wellness
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Thermal lounge &amp; fitness suite
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-secondary">restaurant</span>
                  <div>
                    <p className="font-label text-label-lg text-light-on-surface">
                      All-Day Dining
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      In-room &amp; Veranda service
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-secondary">
                    directions_car
                  </span>
                  <div>
                    <p className="font-label text-label-lg text-light-on-surface">Private Fleet</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Chauffeured airport transfers
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-md overflow-hidden border border-light-outline-variant shadow-sm">
                <SafeImage
                  src={DESIGN_IMAGES.galleryLobby}
                  alt="Aurelia Grand Hotel minimalist travertine lobby"
                  className="w-full h-80 object-cover"
                  fallbackIcon="hotel"
                />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Rooms & Suites Section (Live Synced with Admin Inventory) */}
        <motion.section {...revealOnScroll} id="rooms" className="py-section bg-light-background">
          <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-secondary tracking-wider">
                  Accommodations
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-surface">
                  Rooms &amp; Suites
                </h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                Live room rates and availability are published by hotel administration. Contact our
                front desk to arrange a reservation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {roomTiers.map((tier) => (
                <motion.article
                  key={tier.title}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.25, ease: EASE_OUT }}
                  className="bg-light-surface border border-light-outline-variant rounded-md overflow-hidden shadow-sm hover:shadow-lg flex flex-col justify-between h-full transition-shadow"
                >
                  <div>
                    <SafeImage
                      src={tier.image}
                      alt={tier.title}
                      className="w-full h-52 object-cover"
                      fallbackIcon="bed"
                    />
                    <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between gap-gutter-sm text-body-sm">
                        <span
                          className={`font-label text-label-sm ${
                            tier.availableCount > 0 ? 'text-success' : 'text-warning'
                          }`}
                        >
                          {tier.availableCount} Available Today
                        </span>
                        <span className="font-title text-title-md text-light-primary tabular-nums">
                          ${tier.price} / night
                        </span>
                      </div>
                      <h3 className="font-headline text-headline-sm text-light-on-surface">
                        {tier.title}
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {tier.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-gutter-lg py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-sm text-body-sm text-light-on-surface-variant">
                    <span>
                      {tier.guests} · {tier.specs}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        openInquiryFor(
                          'Room Inquiry',
                          `I would like to inquire about reserving a ${tier.title} ($${tier.price}/night).`
                        )
                      }
                      className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap shrink-0"
                    >
                      Inquire
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Food & Beverage Section */}
        <motion.section
          {...revealOnScroll}
          id="dining"
          className="py-section bg-light-surface border-y border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-5">
              <div className="rounded-md overflow-hidden border border-light-outline-variant shadow-sm">
                <SafeImage
                  src={DESIGN_IMAGES.foodSignature}
                  alt="Signature seasonal dish at The Veranda Restaurant"
                  className="w-full h-80 object-cover"
                  fallbackIcon="restaurant"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <span className="font-label text-label-md text-light-secondary tracking-wider">
                Food &amp; Beverage
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                {website.diningHeadline}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                {website.diningDescription}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
                {featuredDishes.map((dish) => (
                  <div
                    key={dish.id}
                    className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex items-start justify-between gap-gutter-sm"
                  >
                    <div>
                      <p className="font-title text-title-md text-light-on-surface">{dish.name}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {dish.description}
                      </p>
                    </div>
                    <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                      ${dish.price.toFixed(0)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Vehicle Services Section */}
        <motion.section {...revealOnScroll} id="vehicles" className="py-section bg-light-background">
          <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-secondary tracking-wider">
                  Private Fleet
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-surface">
                  Chauffeur &amp; Vehicle Services
                </h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Airport transfers, city tours, and executive transport arranged by hotel
                administration.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {featuredFleet.map((vehicle) => (
                <motion.article
                  key={vehicle.id}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.25, ease: EASE_OUT }}
                  className="bg-light-surface border border-light-outline-variant rounded-md overflow-hidden shadow-sm hover:shadow-lg flex flex-col justify-between h-full transition-shadow"
                >
                  <div>
                    <SafeImage
                      src={vehicle.imageUrl}
                      alt={vehicle.model}
                      className="w-full h-48 object-cover"
                      fallbackIcon="directions_car"
                    />
                    <div className="p-gutter-lg flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-sm text-light-secondary">
                          {vehicle.category}
                        </span>
                        <span className="font-mono text-mono-md text-light-primary tabular-nums">
                          ${vehicle.ratePerDay} / day
                        </span>
                      </div>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {vehicle.model}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {vehicle.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-gutter-lg py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between text-body-sm">
                    <span className="text-light-on-surface-variant">{vehicle.capacityLabel}</span>
                    <button
                      type="button"
                      onClick={() =>
                        openInquiryFor(
                          'Chauffeur Service',
                          `Requesting chauffeur availability for ${vehicle.model} ($${vehicle.ratePerDay}/day).`
                        )
                      }
                      className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                    >
                      Request Transfer
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Gallery Section */}
        <motion.section
          {...revealOnScroll}
          id="gallery"
          className="py-section bg-light-surface border-t border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-gutter-lg">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div>
                <span className="font-label text-label-md text-light-secondary tracking-wider">
                  Gallery
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-surface">
                  Inside {website.hotelName}
                </h2>
              </div>
              <div
                className="flex flex-wrap items-center gap-gutter-sm"
                role="tablist"
                aria-label="Gallery categories"
              >
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'hotel', label: 'Hotel' },
                    { id: 'rooms', label: 'Rooms' },
                    { id: 'food', label: 'Food' },
                    { id: 'vehicles', label: 'Vehicles' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGalleryFilter(tab.id)}
                    className={`relative px-gutter-md py-gutter-xs rounded text-label-md font-label transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                      galleryFilter === tab.id
                        ? 'text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high'
                    }`}
                  >
                    {galleryFilter === tab.id && (
                      <motion.span
                        layoutId="public-gallery-tab"
                        className="absolute inset-0 rounded bg-light-primary"
                        transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleGallery.map((item) => (
                  <motion.figure
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                    whileHover={{ y: -4 }}
                    onClick={() => setLightboxItem(item)}
                    className="group cursor-pointer rounded-md overflow-hidden border border-light-outline-variant relative bg-light-surface"
                  >
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-56 object-cover group-hover:scale-[1.03] transition-transform duration-state-change"
                      fallbackIcon="photo_library"
                    />
                    <figcaption className="px-gutter-md py-gutter-sm bg-light-surface border-t border-light-outline-variant flex items-center justify-between text-body-sm">
                      <span className="text-light-on-surface font-label text-label-md truncate">
                        {item.title}
                      </span>
                      <span className="text-light-on-surface-variant capitalize text-label-sm">
                        {item.category}
                      </span>
                    </figcaption>
                  </motion.figure>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        </motion.section>

        {/* Contact Us Section */}
        <motion.section
          {...revealOnScroll}
          id="contact"
          className="py-section bg-light-background border-t border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
            <div className="lg:col-span-5 flex flex-col gap-gutter-md">
              <span className="font-label text-label-md text-light-secondary tracking-wider">
                Contact Us
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Visit or Call Our Front Desk
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                For room inquiries, private dining, or chauffeur scheduling, reach our hospitality
                team directly.
              </p>

              <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-secondary">location_on</span>
                  <div>
                    <p className="font-label text-label-md text-light-on-surface">Address</p>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {website.address}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-secondary">call</span>
                  <div>
                    <p className="font-label text-label-md text-light-on-surface">
                      Phone &amp; WhatsApp
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                      {website.phone}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-secondary">mail</span>
                  <div>
                    <p className="font-label text-label-md text-light-on-surface">Email</p>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {website.email}
                    </p>
                  </div>
                </div>
                <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center gap-gutter-sm">
                  <a
                    href={website.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-secondary text-light-on-secondary text-label-md font-label whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-body-md">chat</span>
                    <span>WhatsApp Concierge</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => openInquiryFor('General')}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container text-label-md font-label whitespace-nowrap"
                  >
                    Send Direct Inquiry
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    Lakeview Promenade Location
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {website.locationNote}
                  </p>
                </div>
                <span className="material-symbols-outlined text-light-primary">map</span>
              </div>

              {/* Clean Architectural Map Visual Card */}
              <div className="rounded bg-light-surface-container border border-light-outline-variant h-64 flex flex-col items-center justify-center gap-gutter-sm text-center p-gutter-lg relative overflow-hidden">
                <svg
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
                  viewBox="0 0 600 260"
                >
                  <path
                    d="M0 70 Q180 55 340 90 T600 65"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M0 160 Q220 140 400 175 T600 155"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="1.5"
                  />
                  <path d="M160 0 L190 260" fill="none" stroke="#64748B" strokeWidth="1" />
                  <path d="M390 0 L365 260" fill="none" stroke="#64748B" strokeWidth="1" />
                  <circle cx="300" cy="130" r="36" fill="#C1A878" fillOpacity="0.22" />
                </svg>
                <span className="material-symbols-outlined text-headline-lg text-light-primary relative z-10">
                  pin_drop
                </span>
                <p className="font-title text-title-md text-light-on-surface relative z-10">
                  {website.address}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant relative z-10 max-w-md">
                  Check-in {website.checkInTime} · Check-out {website.checkOutTime} · Complimentary
                  valet and private fleet arrival bay
                </p>
              </div>
            </div>
          </div>
        </motion.section>
      </main>

      {/* Footer (intentionally dark in both themes) */}
      <footer className="bg-deep-navy text-pure-white py-gutter-xl">
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-warm-champagne text-on-accent shrink-0">
              <span className="material-symbols-outlined text-title-md">apartment</span>
            </span>
            <div>
              <p className="font-headline text-headline-sm text-pure-white">
                {website.hotelName} Hotel
              </p>
              <p className="font-body text-body-sm text-pure-white/75">
                © 2026 Aurelia Hospitality Group. All rights reserved.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-lg text-body-sm text-pure-white/85">
            <a href="#about" className="hover:text-warm-champagne">
              About
            </a>
            <a href="#rooms" className="hover:text-warm-champagne">
              Rooms
            </a>
            <a href="#dining" className="hover:text-warm-champagne">
              Dining
            </a>
            <a href="#vehicles" className="hover:text-warm-champagne">
              Vehicles
            </a>
            <a href="#gallery" className="hover:text-warm-champagne">
              Gallery
            </a>
            <a href="#contact" className="hover:text-warm-champagne">
              Contact
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-warm-champagne hover:underline font-label"
            >
              Staff ERP Console
            </button>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            key="lightbox-backdrop"
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-50 bg-deep-navy/75 flex items-center justify-center p-gutter-md"
            onClick={() => setLightboxItem(null)}
          >
            <motion.div
              key={lightboxItem.id}
              variants={modalPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-light-surface border border-light-outline-variant rounded-md max-w-3xl w-full overflow-hidden shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
            <SafeImage
              src={lightboxItem.imageUrl}
              alt={lightboxItem.title}
              className="w-full max-h-[70vh] object-cover"
            />
            <div className="px-gutter-lg py-gutter-md flex items-center justify-between">
              <div>
                <p className="font-headline text-headline-sm text-light-on-surface">
                  {lightboxItem.title}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant capitalize">
                  {lightboxItem.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container"
              >
                Close
              </button>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Concierge Inquiry Modal */}
      <AnimatePresence>
        {inquiryModalOpen && (
          <motion.div
            key="inquiry-backdrop"
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-50 bg-deep-navy/60 flex items-center justify-center p-gutter-md"
            onClick={() => setInquiryModalOpen(false)}
          >
            <motion.div
              key="inquiry-panel"
              variants={modalPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-light-surface border border-light-outline-variant rounded-md max-w-lg w-full p-gutter-lg shadow-lg flex flex-col gap-gutter-md"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Contact Concierge Desk
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Sent directly to our 24/7 front desk administration queue.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close concierge inquiry modal"
                onClick={() => setInquiryModalOpen(false)}
                className="text-light-on-surface-variant hover:text-light-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {inqSuccess ? (
              <div className="p-gutter-md rounded bg-success-container text-on-success-container flex flex-col gap-gutter-sm">
                <p className="font-label text-label-lg">Inquiry Received</p>
                <p className="font-body text-body-md">
                  Thank you. Our concierge team has logged your request and will contact you
                  shortly. You can also view it inside the Admin Website Management queue.
                </p>
                <div className="flex justify-end pt-gutter-xs">
                  <button
                    type="button"
                    onClick={() => setInquiryModalOpen(false)}
                    className="px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="flex flex-col gap-gutter-md">
                {inqError && (
                  <p className="p-gutter-sm rounded bg-error-container text-on-error-container font-body text-body-sm">
                    {inqError}
                  </p>
                )}
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div>
                    <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                      Email or Phone
                    </label>
                    <input
                      type="text"
                      value={inqContact}
                      onChange={(e) => setInqContact(e.target.value)}
                      placeholder="+1 (415) 555-0100"
                      className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                      Topic
                    </label>
                    <select
                      value={inqInterest}
                      onChange={(e) =>
                        setInqInterest(e.target.value as ConciergeInquiry['interest'])
                      }
                      className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface"
                    >
                      <option value="Room Inquiry">Room Inquiry</option>
                      <option value="Dining Reservation">Dining Reservation</option>
                      <option value="Chauffeur Service">Chauffeur Service</option>
                      <option value="General">General</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                    Details &amp; Preferred Dates
                  </label>
                  <textarea
                    rows={3}
                    value={inqMessage}
                    onChange={(e) => setInqMessage(e.target.value)}
                    placeholder="Share preferred dates, room type, or transfer notes..."
                    className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md"
                  />
                </div>
                <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => setInquiryModalOpen(false)}
                    className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant font-label text-label-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
                  >
                    Send Inquiry
                  </button>
                </div>
              </form>
            )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
