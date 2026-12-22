import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  maxTilt?: number;
  perspective?: number;
  glare?: boolean;
}

/**
 * Hardware-accelerated 3D perspective tilt card.
 * Keeps pointer hit area stationary on the outer wrapper while transforming
 * the inner surface so hovering near an edge never flickers.
 * Automatically disables tilt on touch devices and prefers-reduced-motion.
 */
export function Tilt3DCard({
  children,
  className = '',
  innerClassName = '',
  maxTilt = 4.5,
  perspective = 1100,
  glare = true,
}: Tilt3DCardProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const canTiltRef = useRef(false);

  useEffect(() => {
    const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      canTiltRef.current = hoverQuery.matches && !motionQuery.matches;
    };
    update();
    hoverQuery.addEventListener('change', update);
    motionQuery.addEventListener('change', update);
    return () => {
      hoverQuery.removeEventListener('change', update);
      motionQuery.removeEventListener('change', update);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!canTiltRef.current || e.pointerType !== 'mouse') return;
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const rect = outer.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const rotY = (px - 0.5) * maxTilt * 2;
    const rotX = (0.5 - py) * maxTilt * 2;

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      inner.style.transition = 'transform 110ms cubic-bezier(0.16, 1, 0.3, 1)';
      inner.style.transform = `perspective(${perspective}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(6px)`;
      if (glareRef.current) {
        glareRef.current.style.opacity = '1';
        glareRef.current.style.background = `radial-gradient(420px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.22), transparent 62%)`;
      }
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const inner = innerRef.current;
    if (inner) {
      inner.style.transition = 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1)';
      inner.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) translateZ(0px)`;
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={outerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`tilt-3d-outer ${className}`}
    >
      <div ref={innerRef} className={`tilt-3d-inner relative ${innerClassName}`}>
        {children}
        {glare && (
          <div
            ref={glareRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 z-10"
          />
        )}
      </div>
    </div>
  );
}

interface Reveal3DProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  variant?: 'tilt-up' | 'swing-left' | 'swing-right' | 'depth';
  style?: CSSProperties;
}

/**
 * Scroll-triggered architectural 3D depth reveal.
 * Runs once via IntersectionObserver and falls back to visible if unavailable.
 * Respects prefers-reduced-motion via CSS.
 */
export function Reveal3D({
  children,
  className = '',
  delayMs = 0,
  variant = 'tilt-up',
  style,
}: Reveal3DProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(
    () => typeof window === 'undefined' || !('IntersectionObserver' in window)
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      data-reveal-variant={variant}
      data-reveal-visible={visible ? 'true' : 'false'}
      style={{
        transitionDelay: visible ? `${Math.min(delayMs, 280)}ms` : '0ms',
        ...style,
      }}
      className={`reveal-3d ${className}`}
    >
      {children}
    </div>
  );
}
