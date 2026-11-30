import Link from "next/link";
import { CgiFigure } from "@/components/Media";
import { Breadcrumbs, PageHead } from "@/components/PageBits";
import { STUDIO } from "@/lib/editorial";
import { pageMeta } from "@/lib/meta";
import { localeOf, type LocaleParams } from "@/lib/params";
import { href, s } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await localeOf(params);
  return pageMeta(locale, "studio", s(locale).studio.title, s(locale).studio.description);
}

export default async function StudioPage({ params }: LocaleParams) {
  const locale = await localeOf(params);
  const d = s(locale);
  return (
    <div className="wrap page">
      <Breadcrumbs locale={locale} trail={[{ label: d.nav.studio }]} />
      <PageHead eyebrow={d.studio.eyebrow} title={d.studio.h1} lede={d.home.intro} />
      <CgiFigure name="detail-sofa" alt={locale === "ar" ? "تفاصيل كنبة «رواق»: وسائد بحواف مطوّقة رفيعة فوق قاعدة خشبية غائرة." : "Riwaq sofa detail: cushions with slim piped edges above a recessed timber plinth."} note={d.cgiNote} sizes="100vw" className="wide" priority />
      <div className="prose-cols">
        {STUDIO.map((b) => (
          <section key={b.h.en} aria-labelledby={`st-${b.h.en.replace(/\W+/g, "-")}`}>
            <h2 id={`st-${b.h.en.replace(/\W+/g, "-")}`} className="h-sub">
              {b.h[locale]}
            </h2>
            {b.p.map((p, i) => (
              <p key={i}>{p[locale]}</p>
            ))}
          </section>
        ))}
      </div>
      <div className="hero-actions">
        <Link className="btn btn-solid" href={href(locale, "collection")}>
          {d.home.cta}
        </Link>
        <Link className="btn" href={href(locale, "design-service")}>
          {d.nav["design-service"]}
        </Link>
      </div>
    </div>
  );
}
