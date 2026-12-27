import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from '@/utils/translation';
import { urlFor } from '@/sanity/lib/imageUrl';

import { SanityImage } from '@/types/image';

type ImageLightboxProps = {
  images: SanityImage[];
  title: string;
};

export default function ImageLightbox({ images, title }: ImageLightboxProps) {
  const t = useTranslation();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const activeImage = activeIndex === null ? undefined : images[activeIndex];
  const isOpen = Boolean(activeImage);

  const close = useCallback(() => setActiveIndex(null), []);
  const showPrevious = useCallback(() => {
    setActiveIndex((index) =>
      index === null || !images.length ? null : (index - 1 + images.length) % images.length
    );
  }, [images.length]);
  const showNext = useCallback(() => {
    setActiveIndex((index) => (index === null || !images.length ? null : (index + 1) % images.length));
  }, [images.length]);

  useEffect(() => {
    if (!isOpen) return;

    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (['Escape', 'ArrowLeft', 'ArrowRight'].includes(event.key)) event.preventDefault();
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft') showPrevious();
      if (event.key === 'ArrowRight') showNext();
      if (event.key === 'Tab') {
        const buttons = dialogRef.current?.querySelectorAll<HTMLButtonElement>('button');
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        }
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      triggerRef.current?.focus();
    };
  }, [isOpen, close, showNext, showPrevious]);

  return (
    <>
      <div className="lightbox-grid">
        {images.map((image, index) => (
          <button
            key={image._key || `${image.asset._ref}-${index}`}
            type="button"
            className="group lightbox-tile"
            onClick={(event) => {
              triggerRef.current = event.currentTarget;
              setActiveIndex(index);
            }}
            aria-label={`${t.openImage} ${index + 1} / ${images.length}`}
          >
            <Image
              src={urlFor(image).width(1100).height(1400).url()}
              alt={image.alt || title}
              fill
              sizes="(max-width: 768px) 50vw, 33vw"
              className="lightbox-thumbnail"
            />
          </button>
        ))}
      </div>

      {activeIndex !== null && activeImage && (
        <div
          ref={dialogRef}
          className="lightbox-dialog"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} — ${t.imageViewer}`}
          onTouchStart={(event) => {
            if (event.touches.length === 1)
              touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
            else touchStart.current = null;
          }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            touchStart.current = null;
            if (!start || !event.changedTouches[0]) return;
            const dx = event.changedTouches[0].clientX - start.x;
            const dy = event.changedTouches[0].clientY - start.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
              if (dx < 0) showNext();
              else showPrevious();
            }
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={close}
            className="lightbox-close"
            aria-label={t.closeImageViewer}
          >
            <span className="text-2xl leading-none">×</span>
          </button>

          <button
            type="button"
            onClick={showPrevious}
            className="lightbox-previous"
            aria-label={t.previousImage}
          >
            <span className="text-3xl leading-none">←</span>
          </button>

          <Image
            src={urlFor(activeImage).width(1800).fit('max').url()}
            alt={activeImage.alt || title}
            width={1800}
            height={1800}
            sizes="90vw"
            className="lightbox-photo"
          />

          <button
            type="button"
            onClick={showNext}
            className="lightbox-next"
            aria-label={t.nextImage}
          >
            <span className="text-3xl leading-none">→</span>
          </button>

          <p className="lightbox-counter">
            {activeIndex + 1} / {images.length}
          </p>
        </div>
      )}
    </>
  );
}
