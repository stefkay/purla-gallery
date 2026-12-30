import type { Product } from '@/types/product';
import { getProductPath, getProductTitle } from '@/utils/catalog';
import Image from 'next/image';
import { urlFor } from '@/sanity/lib/imageUrl';
import Link from 'next/link';
import { getLocalizedText, type Locale } from '@/types/locale';
import { useTranslation } from '@/utils/translation';

interface ProductCardProps {
  product: Product;
  locale: Locale;
  sizes?: string;
  headingLevel?: 'h2' | 'h3';
}

export default function ProductCard({
  product,
  locale,
  sizes = '(max-width: 639px) 50vw, 33vw',
  headingLevel: Heading = 'h2',
}: ProductCardProps) {
  const { images, category } = product;
  const t = useTranslation();
  const image = product.thumbnail ?? images[0];
  const productTitle = getProductTitle(product, locale);
  const categoryTitle = getLocalizedText(category?.title, locale);

  return (
    <article className="product-card">
      <Link
        href={getProductPath(product)}
        className="group product-card-link"
        aria-label={`${productTitle} — ${t.viewDetails}`}
      >
        <div className="product-card-image">
          <Image
            src={urlFor(image).width(1400).url()}
            alt={image.alt || productTitle}
            fill
            sizes={sizes}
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
