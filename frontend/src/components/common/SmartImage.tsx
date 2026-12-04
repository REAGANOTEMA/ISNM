import type { CSSProperties } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  sizes?: string;
  style?: CSSProperties;
}

export function SmartImage({ src, alt, className = '', eager = false, sizes, style }: SmartImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      sizes={sizes}
      style={style}
    />
  );
}
