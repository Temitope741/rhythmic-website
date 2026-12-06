import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { photos, type Photo } from '../lib/photos';

/**
 * Rhythmic Archive: a black, photograph-first gallery.
 * Photos come from src/assets/archive/ (see lib/photos.ts for naming and the
 * image optimisation). Every <img> has real width/height, so nothing jumps
 * while images load.
 */

/* ------------------------------------------------------------------ */
/* Lightbox                                                            */
/* ------------------------------------------------------------------ */

interface LightboxProps {
  list: Photo[];
  index: number;
  onClose: () => void;
  onNav: (dir: 1 | -1) => void;
}

const Lightbox = ({ list, index, onClose, onNav }: LightboxProps) => {
  const touchStartX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const photo = list[index];

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNav(1);
      if (e.key === 'ArrowLeft') onNav(-1);
    };
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      opener?.focus?.(); // return focus to the photo that was opened
    };
  }, [onClose, onNav]);

  // Preload the neighbours so next/previous feels instant.
  useEffect(() => {
    [list[(index + 1) % list.length], list[(index - 1 + list.length) % list.length]].forEach((p) => {
      if (p) {
        const im = new Image();
        im.srcset = p.srcSet;
        im.sizes = '100vw';
      }
    });
  }, [index, list]);

  if (!photo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      className="fixed inset-0 z-[60] bg-black flex flex-col"
      onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 50) onNav(delta < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between px-5 sm:px-8 h-16 shrink-0 text-neutral-400 text-xs uppercase tracking-[0.2em]">
        <span aria-live="polite">
          {String(index + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close viewer"
          className="p-2 -mr-2 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="relative flex-1 min-h-0 flex items-center justify-center px-3 sm:px-16 pb-6">
        <img
          key={photo.id}
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="100vw"
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          decoding="async"
          className="max-h-full max-w-full w-auto h-auto object-contain"
        />
        {list.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => onNav(-1)}
              aria-label="Previous photograph"
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 p-3 text-[#8c8c8c] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <ArrowLeft className="w-7 h-7" />
            </button>
            <button
              type="button"
              onClick={() => onNav(1)}
              aria-label="Next photograph"
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 p-3 text-[#8c8c8c] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <ArrowRight className="w-7 h-7" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Gallery tile                                                        */
/* ------------------------------------------------------------------ */

interface TileProps {
  photo: Photo;
  /** First tiles are probably on screen immediately: load them eagerly, the rest lazily. */
  priority: boolean;
  onOpen: () => void;
}

const Tile = ({ photo, priority, onOpen }: TileProps) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <li className="mb-3 sm:mb-4 break-inside-avoid">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View larger: ${photo.alt}`}
        // The dimming of the other photographs only happens on devices that really hover,
        // so a tap on a phone never leaves the rest of the gallery stuck dim.
        className="block w-full bg-neutral-950 transition-opacity duration-300 [@media(hover:hover)]:group-hover/gallery:opacity-60 [@media(hover:hover)]:hover:!opacity-100 focus-visible:!opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-zoom-in"
        // The box is sized from the real aspect ratio, so nothing jumps when the image arrives.
        style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
      >
        <img
          ref={(el) => {
            // An image that was already cached can finish before React attaches onLoad.
            if (el && el.complete && el.naturalWidth > 0) setLoaded(true);
          }}
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 92vw"
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          // Fades in as it arrives instead of popping in; the black tile is the placeholder.
          // Reduced-motion users get no fade. A failed image stops being hidden so its alt text shows.
          className={`block w-full h-full object-cover transition-opacity duration-500 motion-reduce:transition-none ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </button>
    </li>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const Archive = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const close = useCallback(() => setOpenIndex(null), []);
  const nav = useCallback(
    (dir: 1 | -1) => setOpenIndex((i) => (i === null ? i : (i + dir + photos.length) % photos.length)),
    []
  );

  return (
    <div className="bg-black text-white min-h-screen pt-28 pb-24">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-8 sm:mb-12">
          {/* Credit + count as quiet metadata, then a hairline divider. Uses the site font, nothing imported. */}
          <div className="flex items-baseline justify-between gap-4 text-[11px] sm:text-xs uppercase tracking-[0.25em] text-gray-500">
            <span>
              <span className="hidden sm:inline">Photographs </span>By Ayomide Babs
            </span>
            <span className="whitespace-nowrap">{String(photos.length).padStart(2, '0')} frames</span>
          </div>
          <div className="mt-4 border-t border-white/15 pt-6 sm:pt-8 grid gap-4 sm:grid-cols-12 sm:items-end">
            <h1 className="sm:col-span-8 text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight leading-[1.05]">
              Rhythmic <span className="text-gray-500">Archive</span>
            </h1>
            <p className="sm:col-span-4 sm:ml-auto sm:text-right max-w-xs text-sm leading-relaxed text-gray-400">
              A growing collection of frames, kept in rhythm.
            </p>
          </div>
        </header>

        {photos.length === 0 ? (
          <p className="py-24 text-gray-400">The archive is being updated. Please check back soon.</p>
        ) : (
          <ul className="group/gallery columns-1 sm:columns-2 lg:columns-3 gap-3 sm:gap-4 list-none p-0 m-0">
            {photos.map((photo, i) => (
              <Tile key={photo.id} photo={photo} priority={i < 2} onOpen={() => setOpenIndex(i)} />
            ))}
          </ul>
        )}
      </div>

      {openIndex !== null && <Lightbox list={photos} index={openIndex} onClose={close} onNav={nav} />}
    </div>
  );
};

export default Archive;