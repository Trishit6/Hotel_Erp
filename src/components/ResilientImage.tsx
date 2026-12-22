import { useState, type CSSProperties } from 'react';
import { Building2 } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
  style?: CSSProperties;
  'data-paused'?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'eager',
  style,
  'data-paused': dataPaused,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-container-low via-light-surface-container to-light-surface-dim text-light-on-surface-variant p-6 text-center ${className}`}
      >
        <Building2 className="w-7 h-7 text-light-gold" aria-hidden="true" />
        <span className="font-headline text-headline-sm text-light-on-surface">
          {fallbackLabel || 'Grandview Hotel & Suites'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={style}
      data-paused={dataPaused}
      className={className}
    />
  );
}
