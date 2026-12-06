/**
 * Photo library
 *
 * Every image dropped into `src/assets/archive/` is picked up automatically.
 * At build time vite-imagetools turns each original into several WebP sizes
 * (so phones download ~480px wide files, not 4000px originals) and reports the
 * real width/height so the page can reserve space before the image loads.
 */

export interface Photo {
  id: string;
  /** Fallback src (800px wide WebP) */
  src: string;
  /** Responsive candidates, 480 -> 2000px wide */
  srcSet: string;
  width: number;
  height: number;
  alt: string;
}

// Vite requires the glob pattern to be written out literally in each call.
const srcsets = import.meta.glob('../assets/archive/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', {
  query: { w: '480;800;1200;1600;2000', format: 'webp', quality: 78, as: 'srcset' },
  import: 'default',
  eager: true,
}) as Record<string, string>;

const fallbacks = import.meta.glob('../assets/archive/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', {
  query: { w: 800, format: 'webp', quality: 78 },
  import: 'default',
  eager: true,
}) as Record<string, string>;

const metas = import.meta.glob('../assets/archive/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', {
  // 64px wide is plenty to read the true aspect ratio, and keeps the extra file ~1 KB.
  query: { w: 64, format: 'webp', as: 'metadata' },
  import: 'default',
  eager: true,
}) as Record<string, { width: number; height: number }>;

export const photos: Photo[] = Object.keys(srcsets)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .map((path, i) => ({
    id: path,
    src: fallbacks[path],
    srcSet: srcsets[path],
    width: metas[path].width,
    height: metas[path].height,
    alt: `Photograph ${i + 1} by Ayomide Babs`,
  }));