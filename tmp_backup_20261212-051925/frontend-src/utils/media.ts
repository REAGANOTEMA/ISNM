import { MEDIA_BASE, PHP_BASE, joinUrl } from './base';

function encodeMediaPath(path: string): string {
  return path
    .replace(/^\/+/, '')
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

/**
 * Resolve a media path served by the PHP host (images, uploads, etc.).
 * Always returns a root-absolute path such as "/images/foo.jpg" (or
 * "/ISNM/images/foo.jpg" in a sub-folder) - never a protocol-relative
 * "//images/..." URL.
 */
export const media = (path: string): string => {
  const raw = String(path || '').trim();
  if (!raw) return '';
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('data:') || raw.startsWith('blob:')) return raw;
  return joinUrl(MEDIA_BASE, encodeMediaPath(raw));
};

/** Resolve an optimized image generated under images/optimized/. */
export const asset = (file: string): string => media(`images/optimized/${file.replace(/^\/+/, '')}`);

/** Resolve a legacy PHP page URL (used as a transitional bridge until migrated). */
export const phpUrl = (path: string): string => joinUrl(PHP_BASE, path.replace(/^\/+/, ''));
