import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HOTEL_IMAGES } from '../data/hotelData';
import { ResilientImage } from './ResilientImage';

interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  href: string;
  objectPosition?: string;
}

const SLIDE_DURATION_MS = 5600;

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'lobby',
    src: HOTEL_IMAGES.heroLobby,
    alt: 'Sunlit modern hotel lobby with travertine stone and warm oak seating',
    title: 'Grandview Lobby',
    caption:
      'Travertine stone arrival framed by natural coastal daylight, where our hosts welcome you with chilled citrus tea.',
    href: '/about',
  },
  {
    id: 'deluxe-king',
    src: HOTEL_IMAGES.deluxeKing,
    alt: 'Deluxe King Suite with skyline window wall and oak paneling',
    title: 'Deluxe King Suite',
    caption:
      '48 sqm skyline retreat dressed in brushed oak, acoustic glazing, and crisp Italian linens.',
    href: '/suites',
  },
  {
    id: 'executive-suite',
    src: HOTEL_IMAGES.executiveSuite,
    alt: 'Executive Corner Suite parlor lounge overlooking the harbor',
    title: 'Executive Corner Suite',
    caption:
      '72 sqm sunlit parlor lounge with a curated espresso bar, soaking tub, and harbor vistas.',
    href: '/suites',
  },
  {
    id: 'penthouse',
    src: HOTEL_IMAGES.penthouse,
    alt: 'Penthouse Residence dining room opening to a panoramic terrace',
    title: 'Penthouse Residence',
    caption:
      '135 sqm private terrace above the bay with a six-seat dining room and dedicated host.',
    href: '/suites',
  },
  {
    id: 'dining',
    src: HOTEL_IMAGES.dining,
    alt: 'Sunlit hotel dining room with white tablecloths and arched windows',
    title: 'Seasonal Dining Room',
    caption:
      'Coastal tasting menus harvested daily and served beneath arched sunlit windows, or straight to your suite.',
    href: '/dining',
  },
  {
    id: 'transfer',
    src: HOTEL_IMAGES.carTransfer,
    alt: 'Executive black sedan at the travertine hotel entrance',
    title: 'Private Chauffeur Fleet',
    caption:
      'Flight-synced sedans awaiting curbside with chilled mineral water and handpicked coastal notes.',
    href: '/services',
    objectPosition: '50% 78%',
  },
];

function getRelativeOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export function HeroCarousel3D() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const total = HERO_SLIDES.length;

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const narrowQuery = window.matchMedia('(max-width: 767px)');
    const sync = () => {
      setReducedMotion(motionQuery.matches);
      setIsNarrow(narrowQuery.matches);
    };
    const handleVisibility = () => setTabHidden(document.hidden);

    sync();
    handleVisibility();
    motionQuery.addEventListener('change', sync);
    narrowQuery.addEventListener('change', sync);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      motionQuery.removeEventListener('change', sync);
      narrowQuery.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const isPaused = isHovered || isFocused || userPaused || tabHidden || reducedMotion;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setTimeout(goNext, SLIDE_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isPaused, goNext]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartX.current;
    const dy = touch.clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Grandview spaces showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={(e) => {
        try {
          if ((e.target as HTMLElement).matches(':focus-visible')) {
            setIsFocused(true);
          }
        } catch {
          setIsFocused(true);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-guest-forest rounded-2xl"
      style={{ touchAction: 'pan-y' }}
    >
      {/* True CSS 3D Depth Stage */}
      <div className="hero-3d-stage relative h-[320px] sm:h-[400px] md:h-[500px] w-full overflow-hidden rounded-2xl border border-guest-border bg-guest-sand shadow-[0_24px_60px_-28px_rgba(28,27,25,0.22)]">
        {HERO_SLIDES.map((slide, index) => {
          const offset = getRelativeOffset(index, activeIndex, total);
          const isActive = offset === 0;
          const isAdjacent = Math.abs(offset) === 1;

          let transform = 'translate3d(0%, 0, -280px) rotateY(0deg) scale(0.78)';
          let opacity = 0;
          let zIndex = 1;
          let filter = 'brightness(0.88)';

          if (reducedMotion) {
            transform = 'translate3d(0, 0, 0) scale(1)';
            opacity = isActive ? 1 : 0;
            zIndex = isActive ? 20 : 1;
            filter = 'none';
          } else if (isActive) {
            transform = 'translate3d(0%, 0, 0px) rotateY(0deg) scale(1)';
            opacity = 1;
            zIndex = 20;
            filter = 'brightness(1)';
          } else if (isAdjacent) {
            const sign = offset > 0 ? 1 : -1;
            if (isNarrow) {
              transform = `translate3d(${sign * 96}%, 0, -140px) rotateY(${-sign * 16}deg) scale(0.92)`;
              opacity = 0;
            } else {
              transform = `translate3d(${sign * 88}%, 0, -180px) rotateY(${-sign * 18}deg) scale(0.88)`;
              opacity = 0.5;
            }
            zIndex = 10;
            filter = 'brightness(0.78)';
          }

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              onClick={() => {
                if (isAdjacent) setActiveIndex(index);
              }}
              style={{
                transform,
                opacity,
                zIndex,
                filter,
              }}
              className={`hero-3d-slide absolute inset-0 overflow-hidden rounded-2xl ${
                isAdjacent ? 'cursor-pointer' : ''
              }`}
            >
              <ResilientImage
                key={isActive ? `${slide.id}-active` : slide.id}
                src={slide.src}
                alt={slide.alt}
                fallbackLabel={slide.title}
                style={slide.objectPosition ? { objectPosition: slide.objectPosition } : undefined}
                className={`w-full h-full object-cover ${
                  isActive && !reducedMotion ? 'hero-3d-ken-burns' : ''
                }`}
                data-paused={isPaused ? 'true' : 'false'}
              />

              {/* Rich warm vignette gradient for crisp serif legibility */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-48 sm:h-52 bg-gradient-to-t from-[#1C1B19]/80 via-[#1C1B19]/34 to-transparent"
              />

              {/* Storytelling slide caption */}
              <div
                className={`absolute inset-x-0 bottom-[3.6rem] sm:bottom-16 lg:bottom-[4.75rem] px-5 sm:px-8 transition-opacity duration-500 ${
                  isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <Link
                  to={slide.href}
                  className="group inline-flex flex-col gap-1 max-w-xl focus-visible:outline-white rounded text-white"
                >
                  <span className="font-editorial text-[23px] sm:text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] drop-shadow-sm group-hover:underline decoration-guest-brass/80 underline-offset-4">
                    {slide.title}
                  </span>
                  <span className="font-human text-[12.5px] sm:text-[15px] leading-relaxed text-white/90 line-clamp-2 sm:line-clamp-none">
                    {slide.caption}
                  </span>
                </Link>
              </div>
            </div>
          );
        })}

        {/* Prev / Next Controls */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous slide"
          className="absolute left-3 sm:left-5 top-[36%] sm:top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/25 bg-black/28 backdrop-blur-md text-white hover:bg-black/48 active:scale-95 transition-all inline-flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next slide"
          className="absolute right-3 sm:right-5 top-[36%] sm:top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/25 bg-black/28 backdrop-blur-md text-white hover:bg-black/48 active:scale-95 transition-all inline-flex items-center justify-center"
        >
          <ChevronRight className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* Bottom Progress Indicators + Unified Glassmorphic Counter/Toggle Pill */}
        <div className="absolute inset-x-0 bottom-3.5 sm:bottom-5 lg:bottom-6 z-30 px-5 sm:px-8 flex items-center justify-between gap-4">
          <div
            className="flex items-center gap-1.5 flex-1 max-w-[240px] sm:max-w-xs"
            role="tablist"
            aria-label="Choose hero slide"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show ${slide.title}`}
                  onClick={() => setActiveIndex(idx)}
                  className="group relative py-2.5 flex-1 flex items-center"
                >
                  <span className="block w-full h-[3px] rounded-full bg-white/35 overflow-hidden">
                    {active && (
                      <span
                        key={`${slide.id}-${activeIndex}`}
                        style={{ '--slide-duration': `${SLIDE_DURATION_MS}ms` } as CSSProperties}
                        data-paused={isPaused ? 'true' : 'false'}
                        className="hero-3d-progress block h-full w-full bg-white rounded-full"
                      />
                    )}
                    {!active && idx < activeIndex && (
                      <span className="block h-full w-full bg-white/75 rounded-full" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/30 backdrop-blur-md pl-3.5 pr-1 py-1 text-white shrink-0">
            <span className="font-mono text-[12px] leading-none tabular-nums tracking-wide">
              {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <span className="w-px h-3.5 bg-white/25 mx-1.5" aria-hidden="true" />
            <button
              type="button"
              onClick={() => {
                setUserPaused((p) => !p);
                setIsFocused(false);
              }}
              aria-label={userPaused ? 'Resume slideshow' : 'Pause slideshow'}
              className="w-7 h-7 rounded-full hover:bg-white/15 transition-colors inline-flex items-center justify-center"
            >
              {userPaused ? (
                <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
              ) : (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
