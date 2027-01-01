import { getImageAlt } from '@/utils/imageAlt';
import type { PieceCard } from '@/types/product';
import { getProductPath, getProductTitle } from '@/utils/catalog';
import Image from 'next/image';
import { urlFor } from '@/sanity/lib/imageUrl';
import Link from 'next/link';
import { getLocalizedText, type Locale } from '@/types/locale';
import { useTranslation } from '@/utils/translation';

interface ProductCardProps {
  product: PieceCard;
  locale: Locale;
  sizes?: string;
  headingLevel?: 'h2' | 'h3';
  eager?: boolean;
}

export default function ProductCard({
  product,
  locale,
  sizes = '(max-width: 639px) 50vw, 33vw',
  headingLevel: Heading = 'h2',
  eager = false,
}: ProductCardProps) {
  const { image, category } = product;
  const t = useTranslation();
  const productTitle = getProductTitle(product, locale);
  const categoryTitle = getLocalizedText(category?.title, locale);

  return (
    <article className="product-card">
      <Link
        href={getProductPath(product)}
        prefetch={false}
        className="group product-card-link"
        aria-label={`${productTitle} — ${t.viewDetails}`}
      >
        <div className="product-card-image">
          <Image
            src={urlFor(image).width(1400).url()}
            alt={getImageAlt(image, locale, productTitle)}
            fill
            sizes={sizes}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : undefined}
            className="editorial-image"
          />
        </div>
        <div className="gallery-caption">
          <div className="min-w-0">
            {categoryTitle && <p className="gallery-caption-category">{categoryTitle}</p>}
            <Heading className="gallery-caption-title">{productTitle}</Heading>
          </div>
          <span aria-hidden="true" className="gallery-caption-arrow">
            ↗
          </span>
        </div>
      </Link>
    </article>
  );
}
