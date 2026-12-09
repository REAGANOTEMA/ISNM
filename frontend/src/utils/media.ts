import { MEDIA_BASE, PHP_BASE } from './base';

function encodeMediaPath(path: string): string {
  return path
    .replace(/^\/+/, '')
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

/** Resolve a media path served by the PHP host (images, uploads, etc.). */
export const media = (path: string): string => `${MEDIA_BASE}/${encodeMediaPath(path)}`;

/** Resolve an optimized image generated under images/optimized/. */
export const asset = (file: string): string => media(`images/optimized/${file.replace(/^\/+/, '')}`);

/** Resolve a legacy PHP page URL (used as a transitional bridge until migrated). */
export const phpUrl = (path: string): string => `${PHP_BASE}/${path.replace(/^\/+/, '')}`;
