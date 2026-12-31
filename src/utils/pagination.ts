export const GALLERY_PAGE_SIZE = 12;

export function getGalleryPage<T>(items: T[], requestedPage: unknown) {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / GALLERY_PAGE_SIZE));
  const parsedPage =
    typeof requestedPage === 'string' && /^[1-9]\d*$/.test(requestedPage)
      ? Number(requestedPage)
      : 1;
  const page = Number.isSafeInteger(parsedPage) ? Math.min(parsedPage, pageCount) : 1;
  const offset = (page - 1) * GALLERY_PAGE_SIZE;

  return {
    page,
    pageCount,
    total,
    start: total ? offset + 1 : 0,
    end: Math.min(offset + GALLERY_PAGE_SIZE, total),
    items: items.slice(offset, offset + GALLERY_PAGE_SIZE),
  };
}

// Keep the control compact even when the catalog grows.
export function getPaginationItems(page: number, pageCount: number): (number | 'start' | 'end')[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, 'end', pageCount];
  if (page >= pageCount - 3) {
    return [1, 'start', pageCount - 4, pageCount - 3, pageCount - 2, pageCount - 1, pageCount];
  }
  return [1, 'start', page - 1, page, page + 1, 'end', pageCount];
}
