import { MaterialLibrary } from "@/components/MaterialLibrary";
import { Breadcrumbs, PageHead } from "@/components/PageBits";
import { pageMeta } from "@/lib/meta";
import { localeOf, type LocaleParams } from "@/lib/params";
import { s } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await localeOf(params);
  return pageMeta(locale, "materials", s(locale).materials.title, s(locale).materials.description);
}

export default async function MaterialsPage({ params }: LocaleParams) {
  const locale = await localeOf(params);
  const d = s(locale);
  return (
    <div className="wrap page">
      <Breadcrumbs locale={locale} trail={[{ label: d.nav.materials }]} />
      <PageHead eyebrow={d.materials.eyebrow} title={d.materials.h1} lede={d.materials.lede}>
        <nav className="jump" aria-label={d.materials.h1}>
          <a href="#upholstery">{d.materials.fabrics}</a>
          <a href="#timber">{d.materials.woods}</a>
          <a href="#rugs">{d.materials.rugs}</a>
        </nav>
      </PageHead>
      <MaterialLibrary locale={locale} />
    </div>
  );
}
