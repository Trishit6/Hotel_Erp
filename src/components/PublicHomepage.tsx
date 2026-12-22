import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  Car,
  ConciergeBell,
  KeyRound,
  Mail,
  Menu,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import {
  HOTEL_IMAGES,
  ROOM_CATEGORIES,
  TESTIMONIALS,
  TOTAL_HOTEL_ROOMS,
} from '../data/hotelData';
import type { PublicSection } from '../routes';
import { PolicyType, RoomCategoryId, SearchCriteria, ServiceModalType } from '../types';
import { formatCurrency } from '../utils/format';
import { AdminInquiryDrawer, type AdminRequestType } from './AdminInquiryDrawer';
import { GrandviewCrest } from './GuestBrand';
import { HeroCarousel3D } from './HeroCarousel3D';
import { Reveal3D, Tilt3DCard } from './Motion3D';
import { ResilientImage } from './ResilientImage';

interface PublicHomepageProps {
  activeSection?: PublicSection;
  searchCriteria: SearchCriteria;
  onUpdateSearch: (next: SearchCriteria) => void;
  availabilityByCategory: Record<RoomCategoryId, number>;
  onOpenBooking: (roomCategoryId: RoomCategoryId) => void;
  onOpenPortal: (serviceModal?: ServiceModalType) => void;
  onOpenErp: () => void;
  onOpenPolicy: (policy: PolicyType) => void;
}

const SECTION_DOM_ID: Partial<Record<PublicSection, string>> = {
  suites: 'rooms',
  dining: 'dining',
  services: 'transport',
  gallery: 'gallery',
  about: 'about',
};

export function PublicHomepage({
  activeSection = 'home',
  onOpenPolicy,
}: PublicHomepageProps) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(activeSection === 'contact');
  const [inquiryType, setInquiryType] = useState<AdminRequestType>('Stay Inquiry');
  const [inquiryMessage, setInquiryMessage] = useState('');

  // Sync route changes with section scrolling or Contact Admin drawer
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';

    if (activeSection === 'contact') {
      setInquiryType('Stay Inquiry');
      setInquiryOpen(true);
      return;
    }

    if (activeSection === 'home') {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    const domId = SECTION_DOM_ID[activeSection];
    if (!domId) return;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(domId);
      if (target) {
        target.scrollIntoView({ behavior, block: 'start' });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeSection]);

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

  const openAdminInquiry = (type: AdminRequestType = 'Stay Inquiry', message = '') => {
    setInquiryType(type);
    setInquiryMessage(message);
    setInquiryOpen(true);
  };

  const closeAdminInquiry = () => {
    setInquiryOpen(false);
    if (activeSection === 'contact') {
      navigate('/');
    }
  };

  const navLinks = [
    { to: '/suites', label: 'Suites', section: 'suites' as PublicSection },
    { to: '/dining', label: 'Dining', section: 'dining' as PublicSection },
    { to: '/services', label: 'Chauffeur & Spa', section: 'services' as PublicSection },
    { to: '/gallery', label: 'Gallery', section: 'gallery' as PublicSection },
    { to: '/about', label: 'Our Story', section: 'about' as PublicSection },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-guest-bg text-guest-ink font-human">
      {/* Sticky Translucent Warm Header (76px) — Three Clean Zones */}
      <header className="sticky top-0 z-40 h-[76px] border-b border-guest-border bg-guest-bg/90 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 h-full flex items-center justify-between gap-2 sm:gap-4">
          {/* Left Zone: Logo Icon + Single-Line Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2 sm:gap-3 min-w-0 rounded-lg focus-visible:outline-guest-forest"
          >
            <GrandviewCrest className="w-8 h-8 sm:w-9 sm:h-9" />
            <span className="font-editorial text-[19px] sm:text-[22px] font-semibold tracking-[-0.02em] text-guest-ink whitespace-nowrap truncate">
              <span className="sm:hidden">Grandview</span>
              <span className="hidden sm:inline">Grandview Hotel &amp; Suites</span>
            </span>
          </Link>

          {/* Center Zone: Read-Only Clean Route Links */}
          <nav
            aria-label="Primary site navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {navLinks.map((link) => {
              const isActive = activeSection === link.section;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1.5 text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-guest-brass after:origin-left after:transition-transform after:duration-200 ${
                    isActive
                      ? 'text-guest-ink after:scale-x-100'
                      : 'text-guest-ink-muted hover:text-guest-ink after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Zone: Subtle Guest Login Link + Single Primary Contact Admin Pill */}
          <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
            <Link
              to="/portal/login"
              className="hidden sm:inline-flex items-center gap-1.5 py-1.5 text-[13px] font-medium text-guest-ink-muted hover:text-guest-ink transition-colors whitespace-nowrap shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5 text-guest-brass" aria-hidden="true" />
              <span>Guest Login</span>
            </Link>

            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-1.5 sm:gap-2 h-9 sm:h-10 px-3 sm:px-5 rounded-full bg-guest-forest text-guest-bg text-[12px] sm:text-[13px] font-semibold hover:bg-guest-forest-hover transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <Mail className="hidden min-[360px]:block w-3.5 h-3.5" aria-hidden="true" />
              <span>Contact Admin</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-guest-border bg-guest-surface text-guest-ink hover:bg-guest-sand transition-colors shrink-0"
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
                <span className="font-editorial text-[20px] font-semibold tracking-[-0.02em] text-guest-ink">
                  Grandview
                </span>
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
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[48px] flex items-center justify-between border-b border-guest-border/70 font-editorial text-[24px] font-medium tracking-[-0.01em] text-guest-ink hover:text-guest-forest transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-guest-brass" aria-hidden="true" />
                </Link>
              ))}
            </nav>

            <div className="px-6 pt-4 border-t border-guest-border flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/contact');
                }}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-guest-forest text-guest-bg text-[14px] font-semibold hover:bg-guest-forest-hover transition-colors"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Contact Admin</span>
              </button>
              <Link
                to="/portal/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full border border-guest-border bg-guest-surface text-[14px] font-medium text-guest-ink hover:bg-guest-sand transition-colors"
              >
                <KeyRound className="w-4 h-4 text-guest-brass" aria-hidden="true" />
                <span>Guest Login</span>
              </Link>
            </div>
          </aside>
        </div>
      )}

      <main id="top" className="flex-1">
        {/* Editorial Hero Section + Read-Only Showcase Carousel */}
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
                  From personalized coastal itineraries to warm towels upon arrival, every stay
                  and service request is arranged directly by our Admin &amp; Front Desk team.
                </p>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/contact')}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-full bg-guest-forest text-guest-bg text-[14px] font-semibold hover:bg-guest-forest-hover transition-colors whitespace-nowrap shadow-sm"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Contact Admin</span>
                  </button>
                  <Link
                    to="/suites"
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-full border border-guest-border bg-guest-surface text-guest-ink text-[14px] font-medium hover:bg-guest-sand hover:border-guest-brass/50 transition-colors whitespace-nowrap"
                  >
                    <span>Explore Suites</span>
                  </Link>
                </div>
              </Reveal3D>
            </div>

            {/* Clean Editorial Showcase Carousel */}
            <Reveal3D variant="depth" delayMs={100}>
              <HeroCarousel3D />
            </Reveal3D>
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
                Quiet residential comfort, personally coordinated
              </h2>
              <p className="text-[15px] leading-[1.7] text-guest-ink-muted text-pretty">
                Every suite inquiry, private dining experience, and airport transfer is curated by
                our Front Desk &amp; Admin team so nothing feels automated or rushed.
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
                    Seasonal coastal menu coordinated personally by our culinary hosts.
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
                    Direct Front Desk Care
                  </h3>
                  <p className="text-[13px] leading-relaxed text-guest-ink-muted mt-1">
                    All stays and portal accounts are confirmed personally by our Admin team.
                  </p>
                </div>
              </Reveal3D>
            </div>
          </div>
        </section>

        {/* Read-Only Room Categories & Luxury Suites Showcase */}
        <section
          id="rooms"
          className="py-16 sm:py-20 bg-guest-sand/55 border-y border-guest-border scroll-mt-20"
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
              <button
                type="button"
                onClick={() =>
                  openAdminInquiry('Stay Inquiry', 'I would love guidance on choosing the right suite.')
                }
                className="self-start sm:self-auto py-1.5 text-[13px] font-semibold text-guest-forest hover:underline underline-offset-4 whitespace-nowrap"
              >
                Inquire with Admin
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch">
              {ROOM_CATEGORIES.map((room, roomIdx) => (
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
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide bg-guest-forest-tint text-guest-forest">
                                {room.viewLabel}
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
                          From {formatCurrency(room.rate)}{' '}
                          <span className="text-[12px] font-normal text-guest-ink-subtle">
                            / night
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            openAdminInquiry(
                              'Stay Inquiry',
                              `I would like to inquire about the ${room.name}.`
                            )
                          }
                          className="inline-flex items-center min-h-[38px] text-[13px] font-semibold text-guest-forest hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                        >
                          Inquire with Admin
                        </button>
                      </footer>
                    </article>
                  </Tilt3DCard>
                </Reveal3D>
              ))}
            </div>
          </div>
        </section>

        {/* Read-Only Dining & Chauffeur Showcase */}
        <section className="py-16 sm:py-20 bg-guest-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex flex-col gap-16 sm:gap-20">
            <div id="dining" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center scroll-mt-24">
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
                  Seasonal Dining &amp; Private Table Experiences
                </h2>
                <p className="text-[15px] leading-[1.7] text-guest-ink-muted text-pretty">
                  Savor coastal breakfast, curated lunches, and evening tasting menus beneath our
                  sunlit arched windows—arranged exclusively through our Admin &amp; Dining desk.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      openAdminInquiry(
                        'Private Dining',
                        'I would like to inquire about seasonal or private dining arrangements.'
                      )
                    }
                    className="inline-flex items-center gap-1.5 min-h-[40px] text-[14px] font-semibold text-guest-forest hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    <span>Inquire with Admin</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </Reveal3D>
            </div>

            <div
              id="transport"
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center scroll-mt-24"
            >
              <Reveal3D
                variant="swing-left"
                delayMs={80}
                className="lg:col-span-6 flex flex-col gap-4 order-2 lg:order-1"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-guest-brass">
                  Chauffeur &amp; Spa
                </span>
                <h2 className="font-editorial text-[34px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.02em] text-guest-ink text-balance">
                  Private Car &amp; Airport Transportation
                </h2>
                <p className="text-[15px] leading-[1.7] text-guest-ink-muted text-pretty">
                  Our Front Desk coordinates executive sedans, SUVs, airport shuttles, and wellness
                  appointments synchronized with your arrival schedule—tailored personally before
                  you step off the plane.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      openAdminInquiry(
                        'Chauffeur Request',
                        'I would like to request private chauffeur or airport transfer details via the Front Desk.'
                      )
                    }
                    className="inline-flex items-center gap-1.5 min-h-[40px] text-[14px] font-semibold text-guest-forest hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    <span>Request via Front Desk</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
          className="py-16 sm:py-20 bg-guest-bg border-t border-guest-border scroll-mt-20"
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
              Front Desk: +1 (415) 555-0192
            </p>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-guest-ink mb-3">
              Showcase
            </h4>
            <ul className="flex flex-col gap-0.5 text-[13px] text-guest-ink-muted">
              <li>
                <Link
                  to="/suites"
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  Suites &amp; Residences
                </Link>
              </li>
              <li>
                <Link
                  to="/dining"
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  Seasonal Dining
                </Link>
              </li>
              <li>
                <Link
                  to="/services"
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  Chauffeur &amp; Spa
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-guest-ink mb-3">
              Front Desk
            </h4>
            <ul className="flex flex-col gap-0.5 text-[13px] text-guest-ink-muted">
              <li>
                <Link
                  to="/contact"
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  Contact Admin
                </Link>
              </li>
              <li>
                <Link
                  to="/portal/login"
                  className="inline-flex items-center min-h-[36px] sm:min-h-0 sm:py-1 hover:text-guest-forest transition-colors"
                >
                  Guest Login
                </Link>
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
            <Link
              to="/admin/login"
              className="hover:text-guest-ink transition-colors underline decoration-guest-border underline-offset-4 hover:decoration-guest-ink"
            >
              Staff Login
            </Link>
          </div>
        </div>
      </footer>

      <AdminInquiryDrawer
        open={inquiryOpen}
        onClose={closeAdminInquiry}
        initialRequestType={inquiryType}
        initialMessage={inquiryMessage}
      />
    </div>
  );
}
