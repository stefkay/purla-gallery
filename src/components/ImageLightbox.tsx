import { getImageAlt } from '@/utils/imageAlt';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowsPointingOutIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useTranslation } from '@/utils/translation';
import { urlFor } from '@/sanity/lib/imageUrl';
import type { SanityImage } from '@/types/image';
import type { Locale } from '@/types/locale';

type ImageLightboxProps = {
  images: SanityImage[];
  title: string;
  locale: Locale;
};

export default function ImageLightbox({ images, title, locale }: ImageLightboxProps) {
  const t = useTranslation();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const mainButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const activeIndex = selectedIndex < images.length ? selectedIndex : 0;
  const activeImage = images[activeIndex];
  const multiple = images.length > 1;

  function move(direction: -1 | 1) {
    if (!multiple) return;
    setSelectedIndex(
      (index) => ((index < images.length ? index : 0) + direction + images.length) % images.length
    );
  }

  // Native modal dialogs provide top-layer rendering, Escape and background
  // inertness without maintaining a separate manual focus trap.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    const trigger = mainButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    return () => {
      dialog.close();
      touchStart.current = null;
      document.body.style.overflow = previousOverflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  if (!activeImage) return null;

  const photoLabel = (index: number) =>
    `${index + 1} / ${images.length} — ${getImageAlt(images[index], locale, title)}`;

  return (
    <div className="detail-media">
      <button
        ref={mainButtonRef}
        type="button"
        className="detail-hero-frame group"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${t.openImage} ${photoLabel(activeIndex)}`}
      >
        <Image
          src={urlFor(activeImage).width(1600).fit('max').url()}
          alt={getImageAlt(activeImage, locale, title)}
          fill
          preload={activeIndex === 0}
          fetchPriority={activeIndex === 0 ? 'high' : undefined}
          sizes="(max-width: 1023px) 100vw, 58vw"
          className="object-contain"
        />
        <span className="detail-expand" aria-hidden="true">
          <ArrowsPointingOutIcon className="h-5 w-5" />
        </span>
      </button>

      {multiple && (
        <div className="detail-image-strip" role="group" aria-label={t.piecePhotos}>
          {images.map((image, index) => (
            <button
              key={image._key || `${image.asset._ref}-${index}`}
              type="button"
              className="detail-thumbnail"
              aria-pressed={activeIndex === index}
              aria-label={`${t.selectImage} ${photoLabel(index)}`}
              onClick={() => setSelectedIndex(index)}
            >
              <Image
                src={urlFor(image).width(220).height(220).url()}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <dialog
        ref={dialogRef}
        className="lightbox-dialog"
        aria-label={`${title} — ${t.imageViewer}`}
        onCancel={(event) => {
          event.preventDefault();
          setIsOpen(false);
        }}
        onKeyDown={(event) => {
          if (!multiple || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }}
        onTouchStart={(event) => {
          touchStart.current =
            event.touches.length === 1
              ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
              : null;
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start || !event.changedTouches[0]) return;
          const dx = event.changedTouches[0].clientX - start.x;
          const dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
        }}
        onTouchCancel={() => {
          touchStart.current = null;
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false);
        }}
      >
        {isOpen && (
          <>
            <button
              ref={closeButtonRef}
              type="button"
              className="lightbox-close"
              onClick={() => setIsOpen(false)}
              aria-label={t.closeImageViewer}
            >
              <XMarkIcon className="h-7 w-7" />
            </button>
            <div className="lightbox-stage">
              <Image
                src={urlFor(activeImage).width(2200).fit('max').url()}
                alt={getImageAlt(activeImage, locale, title)}
                fill
                sizes="(max-width: 639px) 100vw, 85vw"
                className="object-contain"
              />
            </div>
            {multiple && (
              <>
                <button
                  type="button"
                  className="lightbox-previous"
                  onClick={() => move(-1)}
                  aria-label={t.previousImage}
                >
                  <ChevronLeftIcon className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  className="lightbox-next"
                  onClick={() => move(1)}
                  aria-label={t.nextImage}
                >
                  <ChevronRightIcon className="h-6 w-6" />
                </button>
                <p className="lightbox-counter" aria-live="polite">
                  {activeIndex + 1} / {images.length}
                </p>
              </>
            )}
          </>
        )}
      </dialog>
    </div>
  );
}
