import { CollectionBrowser } from "@/components/CollectionBrowser";
import { Breadcrumbs, PageHead } from "@/components/PageBits";
import { pageMeta } from "@/lib/meta";
import { localeOf, type LocaleParams } from "@/lib/params";
import { s } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await localeOf(params);
  return pageMeta(locale, "collection", s(locale).collection.title, s(locale).collection.description);
}

export default async function CollectionPage({ params }: LocaleParams) {
  const locale = await localeOf(params);
  const d = s(locale);
  return (
    <div className="wrap page">
      <Breadcrumbs locale={locale} trail={[{ label: d.nav.collection }]} />
      <PageHead eyebrow={d.collection.eyebrow} title={d.collection.h1} lede={d.collection.lede} />
      <CollectionBrowser locale={locale} />
      <p className="note">{d.product.pricing}</p>
    </div>
  );
}
