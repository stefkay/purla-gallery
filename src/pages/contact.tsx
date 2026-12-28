import type { GetStaticProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import InquiryForm from '@/components/InquiryForm';
import { fetchGalleryProducts } from '@/sanity/lib/catalog';
import { getInquiryConfig } from '@/server/inquiry';
import { getLocale, type LocalizedString } from '@/types/locale';
import { getLocalizedText } from '@/types/locale';
import { GALLERY_REVALIDATE_SECONDS, getProductPath } from '@/utils/catalog';
import { useTranslation } from '@/utils/translation';

type Piece = { _id: string; title: LocalizedString; path: string; reference: string | null };
type ContactProps = { pieces: Piece[]; siteKey: string | null; testMode: boolean };

export const getStaticProps: GetStaticProps<ContactProps> = async () => {
  const settings = getInquiryConfig();
  const pieces = (await fetchGalleryProducts()).map((product) => ({
    _id: product._id,
    title: product.title,
    path: getProductPath(product),
    reference: product.productNumber ?? null,
  }));
  return {
    props: { pieces, siteKey: settings?.siteKey ?? null, testMode: settings?.mode === 'test' },
    revalidate: GALLERY_REVALIDATE_SECONDS,
  };
};

export default function Contact({ pieces, siteKey, testMode }: ContactProps) {
  const router = useRouter();
  const locale = getLocale(router.locale);
  const t = useTranslation();
  const selected = router.query.piece;
  const piece =
    typeof selected === 'string' ? pieces.find((item) => item._id === selected) : undefined;
  const unknownPiece = selected !== undefined && !piece;
  const disabled = !router.isReady || unknownPiece || !siteKey;
  return (
    <>
      <Head>
        <title>Purla — {t.contact}</title>
        <meta name="description" content={t.contactIntro} />
        <meta property="og:title" key="og:title" content={`Purla — ${t.contact}`} />
        <meta property="og:description" key="og:description" content={t.contactIntro} />
      </Head>
      <section className="contact-page">
        <div className="max-w-lg">
          <h1 className="section-title">{t.contact}</h1>
          <p className="mt-6 text-base leading-7 text-text-secondary">{t.contactIntro}</p>
          {piece && (
            <div className="mt-8 border-y border-border py-5">
              <p className="eyebrow">{t.inquiryAbout}</p>
              <Link
                href={piece.path}
                className="mt-2 block break-words font-heading text-3xl underline-offset-4 hover:underline"
              >
                {getLocalizedText(piece.title, locale) ?? piece.reference ?? t.gallery}
              </Link>
              {piece.reference && (
                <p className="mt-1 text-sm text-text-secondary">{piece.reference}</p>
              )}
              <Link href="/contact" className="section-link mt-4 inline-block">
                {t.inquiryGeneral}
              </Link>
            </div>
          )}
          {unknownPiece && (
            <div className="mt-6" role="status">
              <p>{t.inquiryMissingProduct}</p>
              <Link href="/contact" className="section-link mt-3 inline-block">
                {t.inquiryGeneral}
              </Link>
            </div>
          )}
        </div>
        <div className="w-full max-w-xl">
          {!siteKey && (
            <p className="mb-5 text-sm text-text-secondary" role="status">
              {t.inquiryNotConfigured}
            </p>
          )}
          {testMode && (
            <p className="mb-5 border-b border-border pb-4 text-sm text-text-secondary">
              {t.inquiryTestMode}
            </p>
          )}
          <InquiryForm
            key={piece?._id ?? (unknownPiece ? 'missing' : 'general')}
            siteKey={siteKey}
            locale={locale}
            productId={piece?._id ?? null}
            disabled={disabled}
          />
        </div>
      </section>
    </>
  );
}
