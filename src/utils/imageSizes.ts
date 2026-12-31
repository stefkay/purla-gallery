// Match the gallery's CSS breakpoints and minimum gutters/gaps. Slightly
// overestimate at wider widths rather than request an undersized photograph.
export function getGalleryImageSizes(count: number) {
  if (count === 1) return '(max-width: 607px) calc(100vw - 32px), 576px';
  const narrow = '(max-width: 479px) calc(100vw - 32px)';
  const twoColumns = '(max-width: 1023px) calc(50vw - 24px)';
  const desktop = count === 2 ? 'calc(50vw - 32px)' : 'calc(33.34vw - 29px)';
  return `${narrow}, ${twoColumns}, ${desktop}`;
}
