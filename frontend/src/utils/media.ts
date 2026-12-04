const stripTrailing = (value: string) => value.replace(/\/+$/, '');

const MEDIA_BASE = stripTrailing(import.meta.env.VITE_MEDIA_BASE_URL || '/ISNM');
const PHP_BASE = stripTrailing(import.meta.env.VITE_PHP_BASE_URL || '/ISNM');

/** Resolve a media path served by the PHP host (images, uploads, etc.). */
export const media = (path: string): string =>
  `${MEDIA_BASE}/${path.replace(/^\/+/, '')}`;

/** Resolve an optimized image generated under images/optimized/. */
export const asset = (file: string): string => media(`images/optimized/${file.replace(/^\/+/, '')}`);

/** Resolve a legacy PHP page URL (used as a transitional bridge until migrated). */
export const phpUrl = (path: string): string => `${PHP_BASE}/${path.replace(/^\/+/, '')}`;
