import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, X } from 'lucide-react';
import { PhotoSlot } from '../types/wedding';

interface GalleryItem {
  slot: PhotoSlot;
  url: string;
  caption: string;
}

interface GallerySectionProps {
  photos: Record<PhotoSlot, { url: string; caption: string; isCustom: boolean }>;
  coupleNames: string;
}

export const GallerySection: React.FC<GallerySectionProps> = ({ photos, coupleNames }) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedSlots, setFailedSlots] = useState<Record<string, boolean>>({});

  const gallerySlots: PhotoSlot[] = ['gallery_1', 'gallery_2', 'gallery_3', 'gallery_4', 'hero'];
  const items: GalleryItem[] = gallerySlots
    .map((slot) => ({
      slot,
      url: photos[slot]?.url || '',
      caption: photos[slot]?.caption || '',
    }))
    .filter((item) => Boolean(item.url));

  useEffect(() => {
    setFailedSlots({});
  }, [photos]);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, items.length]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <section id="galeri" className="border-b border-[#E5E2DC] bg-[#F5F3EE]">
      <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-24 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#5B6D5B] mb-2">03. Galeri Momen</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1B3022]">
              Potret Kebersamaan
            </h2>
          </div>
          <p className="text-sm text-[#56615A] max-w-md">
            Klik foto untuk melihat tampilan penuh. Anda dapat mengganti seluruh foto di bagian ini
            melalui tombol Edit Undangan.
          </p>
        </div>

        {/* Dynamic Bento Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((item, index) => {
            const isFeatured = index === 0;
            const failed = failedSlots[item.slot];
            return (
              <button
                key={item.slot}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`group relative text-left rounded-2xl overflow-hidden border border-[#E5E2DC] bg-[#ECE9E1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3022] ${
                  isFeatured
                    ? 'md:col-span-2 md:row-span-2 aspect-[4/3] md:aspect-auto md:min-h-[420px]'
                    : 'aspect-[4/3]'
                }`}
              >
                {!failed ? (
                  <img
                    src={item.url}
                    alt={item.caption || `Galeri pernikahan ${coupleNames}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedSlots((prev) => ({ ...prev, [item.slot]: true }))
                    }
                    className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#56615A]">
                    <ImageOff className="w-6 h-6 mb-2 text-[#9A7B4F]" aria-hidden="true" />
                    <span className="text-xs">Foto tidak dapat dimuat</span>
                  </div>
                )}

                {item.caption && !failed && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 pt-12">
                    <p className="text-xs sm:text-sm text-[#FAF9F6] line-clamp-2">
                      {item.caption}
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto galeri"
          className="fixed inset-0 z-50 bg-black/90 flex flex-col justify-between p-4 sm:p-8"
        >
          <div className="flex items-center justify-between text-[#FAF9F6]">
            <span className="font-mono-tabular text-xs text-[#FAF9F6]/75">
              {activeIndex + 1} / {items.length}
            </span>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Tutup galeri"
              className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
            <button
              type="button"
              onClick={() =>
                setActiveIndex((activeIndex - 1 + items.length) % items.length)
              }
              aria-label="Foto sebelumnya"
              className="hidden sm:flex w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 items-center justify-center text-white mr-4 transition-colors shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <img
              src={activeItem.url}
              alt={activeItem.caption || coupleNames}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain rounded-lg"
            />

            <button
              type="button"
              onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
              aria-label="Foto berikutnya"
              className="hidden sm:flex w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 items-center justify-center text-white ml-4 transition-colors shrink-0"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="text-center text-sm text-[#FAF9F6]/90 max-w-xl mx-auto">
            {activeItem.caption}
          </div>
        </div>
      )}
    </section>
  );
};
