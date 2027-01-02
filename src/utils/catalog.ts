import type { GetStaticPropsResult } from 'next';
import type { SanityImage } from '@/types/image';
import type {
  CategorySummary,
  CmsImage,
  CmsProduct,
  PieceCard,
  PieceLink,
  Product,
} from '@/types/product';
import { getLocalizedText, supportedLocales, type Locale } from '../types/locale.ts';
import { GALLERY_PAGE_SIZE } from './pagination.ts';

export const GALLERY_REVALIDATE_SECONDS = 60;

// Sanity image IDs contain the dimensions and extension used by the URL builder.
export function isUsableImage(image: CmsImage | null | undefined): image is SanityImage {
  const ref = image?.asset?._ref;
  return (
    typeof ref === 'string' &&
    /^image-[^-]+-\d+x\d+-[a-zA-Z0-9]+$/.test(ref) &&
    Boolean(image?.asset?.url)
  );
}

function isUsableSlug(value: string | null | undefined): value is string {
  return Boolean(
    value && value.trim() === value && value !== '.' && value !== '..' && !/[\s/?#\\]/.test(value)
  );
}

export function eligibleProducts(documents: CmsProduct[]): Product[] {
  const products: Product[] = [];
  const slugs = new Set<string>();

  for (const document of documents) {
    const slug = document.slug?.current;
    const title = document.title;
    const images = (document.images ?? []).filter(isUsableImage);
    if (
      !isUsableSlug(slug) ||
      slugs.has(slug) ||
      !title ||
      !getLocalizedText(title, 'en') ||
      !images.length
    )
      continue;

    slugs.add(slug);
    // New EUR amount takes priority, including zero. Older published records
    // retain only their previous EUR amount; BGN is not read or converted.
    const { legacyPriceEur, ...piece } = document;
    const price = piece.priceEur ?? legacyPriceEur;
    const priceEur =
      typeof price === 'number' && Number.isFinite(price) && price >= 0 ? price : null;
    products.push({
      ...piece,
      priceEur,
      slug: { current: slug },
      title,
      images,
      thumbnail: isUsableImage(document.thumbnail) ? document.thumbnail : null,
    });
  }

  return products;
}

export function getProductTitle(product: Pick<Product, 'title' | 'slug'>, locale: Locale) {
  return getLocalizedText(product.title, locale) ?? product.slug.current;
}

export function getProductPath(product: Pick<Product, 'slug'>) {
  return `/gallery/${encodeURIComponent(product.slug.current)}`;
}

export function toPieceLink(product: Product): PieceLink {
  return { _id: product._id, slug: product.slug, title: product.title };
}

// Project only what the card needs after eligibility and selection have run.
export function toPieceCard(product: Product, image?: SanityImage): PieceCard {
  return {
    ...toPieceLink(product),
    category: product.category ?? null,
    materials: product.materials ?? null,
    image: image ?? product.thumbnail ?? product.images[0],
  };
}

export function getCategoryKey(product: Pick<Product, 'category'>) {
  const category = product.category;
  return category && getLocalizedText(category.title, 'en') ? category._id : undefined;
}

function getRootCategory(product: Pick<Product, 'category'>): CategorySummary | undefined {
  const category = product.category;
  if (!category || !getCategoryKey(product)) return undefined;
  const parent = category.parent;
  // Malformed, unresolved or deeper legacy relationships never hide a piece.
  if (
    parent?._id &&
    parent._id !== category._id &&
    !parent.hasParent &&
    getLocalizedText(parent.title, 'en')
  ) {
    return parent;
  }
  return category;
}

function sortCategoryFilters(entries: (CategorySummary | null | undefined)[], locale: Locale) {
  const categories = new Map<string, { label: string; sortOrder: number }>();
  for (const category of entries) {
    const key = category?._id;
    const label = getLocalizedText(category?.title, locale);
    if (!key || !label || categories.has(key)) continue;

    const order = category?.sortOrder;
    const sortOrder =
      typeof order === 'number' && Number.isSafeInteger(order) && order >= 0 ? order : 0;
    categories.set(key, { label, sortOrder });
  }

  // Category order is editorial and independent of item creation date or locale.
  const sorted = [...categories.entries()].sort(
    ([idA, a], [idB, b]) => a.sortOrder - b.sortOrder || (idA < idB ? -1 : idA > idB ? 1 : 0)
  );
  return new Map(sorted.map(([id, category]) => [id, category.label]));
}

export function getCategoryFilters(products: Pick<Product, 'category'>[], locale: Locale) {
  return sortCategoryFilters(products.map(getRootCategory), locale);
}

export function getGallerySelection<T extends Pick<Product, 'category'>>(
  products: T[],
  locale: Locale,
  selection: unknown,
  subSelection: unknown = null
) {
  const categories = getCategoryFilters(products, locale);
  const activeCategory =
    typeof selection === 'string' && categories.has(selection) ? selection : null;
  const categoryProducts = activeCategory
    ? products.filter((product) => getRootCategory(product)?._id === activeCategory)
    : products;
  const subcategories = sortCategoryFilters(
    activeCategory
      ? categoryProducts
          .filter((product) => getCategoryKey(product) !== activeCategory)
          .map((product) => product.category)
      : [],
    locale
  );
  const activeSubcategory =
    typeof subSelection === 'string' && subcategories.has(subSelection) ? subSelection : null;
  const filteredProducts = activeSubcategory
    ? categoryProducts.filter((product) => getCategoryKey(product) === activeSubcategory)
    : categoryProducts;
  return { categories, activeCategory, subcategories, activeSubcategory, filteredProducts };
}

// Shared, locale-independent URLs. Next Link adds the active locale.
export function getGalleryPath(
  category: string | null = null,
  subcategory: string | null = null,
  page = 1
) {
  const query = new URLSearchParams();
  if (category) {
    query.set('category', category);
    if (subcategory) query.set('subcategory', subcategory);
  }
  if (Number.isSafeInteger(page) && page > 1) query.set('page', String(page));
  return query.size ? `/gallery?${query.toString()}` : '/gallery';
}

// A detail page can link back to its assigned filter without relying on
// navigation history or locale-specific labels.
export function getProductCategoryPath(product: Product) {
  const category = getCategoryKey(product);
  const root = getRootCategory(product);
  return category && root
    ? getGalleryPath(root._id, root._id === category ? null : category)
    : null;
}

export function getProductFacts(product: Product) {
  const facts = [
    [
      'materials',
      product.materials
        ?.map((material) => material.trim())
        .filter(Boolean)
        .join(' · '),
    ],
    ['size', product.size?.trim()],
    ['productNumber', product.productNumber?.trim()],
  ] as const;
  return facts.flatMap(([label, value]) => (value ? [{ label, value }] : []));
}

export function getGalleryDiscovery(products: Product[], locale: Locale) {
  const categories = getCategoryFilters(products, locale);
  if (categories.size > 1) {
    return [...categories].map(([id, title]) => ({ title, href: getGalleryPath(id) }));
  }

  // While the catalog is jewelry-only, present its populated subcategories
  // instead of a redundant single link to the entire gallery.
  const category = categories.keys().next().value;
  if (!category) return [];
  const { subcategories } = getGallerySelection(products, locale, category);
  return subcategories.size > 1
    ? [...subcategories].map(([id, title]) => ({ title, href: getGalleryPath(category, id) }))
    : [];
}

export function getGalleryPaths(products: Product[]) {
  return {
    // Pre-render the first gallery page; remaining eligible pieces use the
    // existing blocking fallback and are still included in the sitemap.
    paths: products.slice(0, GALLERY_PAGE_SIZE).flatMap(({ slug }) =>
      supportedLocales.map((locale) => ({ params: { slug: slug.current }, locale }))
    ),
    fallback: 'blocking' as const,
  };
}

export type ProductPageProps = {
  product: Product;
  previous: PieceLink | null;
  next: PieceLink | null;
  related: PieceCard[];
};

export function getProductPage(
  products: Product[],
  slug: unknown
): GetStaticPropsResult<ProductPageProps> {
  const index = products.findIndex((product) => product.slug.current === slug);
  if (index === -1) return { notFound: true, revalidate: GALLERY_REVALIDATE_SECONDS };

  const product = products[index];
  const category = getCategoryKey(product);
  return {
    props: {
      product,
      previous: index > 0 ? toPieceLink(products[index - 1]) : null,
      next: index + 1 < products.length ? toPieceLink(products[index + 1]) : null,
      related: category
        ? products
            .filter((piece) => piece._id !== product._id && getCategoryKey(piece) === category)
            .slice(0, 3)
            .map((piece) => toPieceCard(piece))
        : [],
    },
    revalidate: GALLERY_REVALIDATE_SECONDS,
  };
}
