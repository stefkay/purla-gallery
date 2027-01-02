import { fetchAnnouncementSnapshot } from '@/sanity/lib/announcement';
import type { AnnouncementSnapshot } from '@/utils/announcement';
import { BRAND } from '@/config/brand';
import type { GetStaticProps } from 'next';
import PageSEO from '@/components/PageSEO';
import { getIndexableOrigin } from '@/utils/seo';
import Link from 'next/link';
import { useRouter } from 'next/router';
import InquiryForm from '@/components/InquiryForm';
import { useContactSelection } from '@/hooks/useContactSelection';
import { fetchGalleryProducts } from '@/sanity/lib/catalog';
import { getInquiryConfig } from '@/server/inquiry';
import { getLocale, type LocalizedString } from '@/types/locale';
import { getLocalizedText } from '@/types/locale';
import { GALLERY_REVALIDATE_SECONDS, getProductPath } from '@/utils/catalog';
import { useTranslation } from '@/utils/translation';

type Piece = { _id: string; title: LocalizedString; path: string; reference: string | null };
type ContactProps = {
  pieces: Piece[];
  announcementSnapshot: AnnouncementSnapshot | null;
  siteKey: string | null;
  testMode: boolean;
  siteOrigin: string | null;
};

export const getStaticProps: GetStaticProps<ContactProps> = async () => {
  const settings = getInquiryConfig();
  const [products, announcementSnapshot] = await Promise.all([
    fetchGalleryProducts(),
    fetchAnnouncementSnapshot(),
  ]);
  const pieces = products.map((product) => ({
    _id: product._id,
    title: product.title,
    path: getProductPath(product),
    reference: product.productNumber ?? null,
  }));
  return {
    props: {
      pieces,
      announcementSnapshot,
      siteKey: settings?.siteKey ?? null,
      testMode: settings?.mode === 'test',
      siteOrigin: getIndexableOrigin(),
    },
    revalidate: GALLERY_REVALIDATE_SECONDS,
  };
};

export default function Contact({ pieces, siteKey, testMode, siteOrigin }: ContactProps) {
  const router = useRouter();
  const locale = getLocale(router.locale);
  const t = useTranslation();
  const { ready, piece, unknownPiece } = useContactSelection(
    pieces,
    router.isReady,
    router.query.piece
  );
  const disabled = !ready || unknownPiece || !siteKey;
  return (
    <>
      <PageSEO
        title={`${t.contact} | ${BRAND.name}`}
        description={t.contactIntro}
        path="/contact"
        locale={locale}
        siteOrigin={siteOrigin}
      />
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
            key={piece ? `piece:${piece._id}` : unknownPiece ? 'missing' : 'general'}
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
