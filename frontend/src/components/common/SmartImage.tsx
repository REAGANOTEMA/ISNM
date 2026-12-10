import { useState, type CSSProperties, type SyntheticEvent } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  sizes?: string;
  style?: CSSProperties;
  fallbackSrc?: string;
}

const FALLBACK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#38231d"/>
          <stop offset="52%" stop-color="#4a2e22"/>
          <stop offset="100%" stop-color="#164e73"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g)"/>
      <circle cx="600" cy="360" r="78" fill="none" stroke="#8fc0d8" stroke-width="4" opacity="0.9"/>
      <path d="M600 320v50l34 20" fill="none" stroke="#8fc0d8" stroke-width="4" stroke-linecap="round"/>
      <text x="600" y="500" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#fff9f0">ISNM</text>
      <text x="600" y="540" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" fill="#8fcfae" letter-spacing="4">IMAGE UNAVAILABLE</text>
    </svg>`,
  );

export function SmartImage({ src, alt, className = '', eager = false, sizes, style, fallbackSrc }: SmartImageProps) {
  const [current, setCurrent] = useState(src);
  const [failed, setFailed] = useState(false);

  const onError = (e: SyntheticEvent<HTMLImageElement>) => {
    if (!failed && fallbackSrc && current !== fallbackSrc) {
      setCurrent(fallbackSrc);
      setFailed(true);
      return;
    }
    if (e.currentTarget.src !== FALLBACK) {
      e.currentTarget.src = FALLBACK;
    }
  };

  return (
    <img
      src={current}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      sizes={sizes}
      style={style}
      onError={onError}
    />
  );
}
