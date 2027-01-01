import Link from 'next/link';
import { getGalleryPath } from '@/utils/catalog';
import { getPaginationItems } from '@/utils/pagination';
import { useTranslation } from '@/utils/translation';

type Props = {
  category: string | null;
  subcategory: string | null;
  page: number;
  pageCount: number;
  onNavigate: () => void;
};

export default function GalleryPagination({
  category,
  subcategory,
  page,
  pageCount,
  onNavigate,
}: Props) {
  const t = useTranslation();
  if (pageCount <= 1) return null;

  const href = (target: number) => getGalleryPath(category, subcategory, target);

  return (
    <nav aria-label={t.galleryPagination} className="gallery-pagination">
      <div className="justify-self-start">
        {page > 1 ? (
          <Link
            href={href(page - 1)}
            shallow
            scroll={false}
            prefetch={false}
            onNavigate={onNavigate}
            className="gallery-pagination-link"
          >
            <span aria-hidden="true">←</span>{' '}
            <span className="sr-only sm:not-sr-only">{t.previousPage}</span>
          </Link>
        ) : (
          <span className="gallery-pagination-disabled" aria-disabled="true">
            <span aria-hidden="true">←</span>{' '}
            <span className="sr-only sm:not-sr-only">{t.previousPage}</span>
          </span>
        )}
      </div>
      <div className="gallery-pagination-numbers">
        {getPaginationItems(page, pageCount).map((item) =>
          typeof item === 'number' ? (
            <Link
              key={item}
              href={href(item)}
              shallow
              scroll={false}
              prefetch={false}
              aria-label={t.pageNumber.replace('{page}', String(item))}
              aria-current={page === item ? 'page' : undefined}
              onNavigate={page === item ? undefined : onNavigate}
              className="gallery-pagination-link"
            >
              {item}
            </Link>
          ) : (
            <span key={item} aria-hidden="true" className="px-1 text-text-secondary">
              …
            </span>
          )
        )}
      </div>
      <div className="justify-self-end">
        {page < pageCount ? (
          <Link
            href={href(page + 1)}
            shallow
            scroll={false}
            prefetch={false}
            onNavigate={onNavigate}
            className="gallery-pagination-link"
          >
            <span className="sr-only sm:not-sr-only">{t.nextPage}</span>{' '}
            <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <span className="gallery-pagination-disabled" aria-disabled="true">
            <span className="sr-only sm:not-sr-only">{t.nextPage}</span>{' '}
            <span aria-hidden="true">→</span>
          </span>
        )}
      </div>
    </nav>
  );
}
