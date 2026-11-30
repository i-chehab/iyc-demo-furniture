import { Breadcrumbs, PageHead } from "@/components/PageBits";
import { ShortlistView } from "@/components/ShortlistView";
import { pageMeta } from "@/lib/meta";
import { localeOf, type LocaleParams } from "@/lib/params";
import { s } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await localeOf(params);
  return pageMeta(locale, "shortlist", s(locale).shortlist.title, s(locale).shortlist.description);
}

export default async function ShortlistPage({ params }: LocaleParams) {
  const locale = await localeOf(params);
  const d = s(locale);
  return (
    <div className="wrap page">
      <Breadcrumbs locale={locale} trail={[{ label: d.nav.shortlist }]} />
      <PageHead eyebrow={d.shortlist.eyebrow} title={d.shortlist.h1} lede={d.shortlist.lede} />
      <ShortlistView locale={locale} />
    </div>
  );
}
