import Link from "next/link";
import { AiFigure, CgiFigure } from "@/components/Media";
import { Breadcrumbs, PageHead } from "@/components/PageBits";
import { PRESETS, byId } from "@/lib/catalog";
import { LOOKBOOK } from "@/lib/editorial";
import { pageMeta } from "@/lib/meta";
import { localeOf, type LocaleParams } from "@/lib/params";
import { productBySlug } from "@/lib/products";
import { href, s } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await localeOf(params);
  return pageMeta(locale, "lookbook", s(locale).lookbook.title, s(locale).lookbook.description);
}

export default async function LookbookPage({ params }: LocaleParams) {
  const locale = await localeOf(params);
  const d = s(locale);
  return (
    <div className="wrap page">
      <Breadcrumbs locale={locale} trail={[{ label: d.nav.lookbook }]} />
      <PageHead eyebrow={d.lookbook.eyebrow} title={d.lookbook.h1} lede={d.lookbook.lede} />
      <div className="lookbook">
        {LOOKBOOK.map((e, i) => (
          <article key={e.image} id={e.image} className={`look${i % 2 ? " alt" : ""}`} aria-labelledby={`${e.image}-t`} data-testid={`look-${e.image}`}>
            <CgiFigure name={e.image} alt={e.alt[locale]} note={d.cgiNote} sizes="(max-width: 960px) 100vw, 66vw" priority={i === 0} />
            <div className="look-copy">
              <p className="kind">{byId(PRESETS, e.preset).name[locale]}</p>
              <h2 id={`${e.image}-t`} className="display">
                {e.title[locale]}
              </h2>
              <p>{e.body[locale]}</p>
              <h3>{d.lookbook.pieces}</h3>
              <ul className="look-pieces">
                {e.pieces.map((slug) => {
                  const p = productBySlug(slug)!;
                  return (
                    <li key={slug}>
                      <Link href={href(locale, `collection/${slug}`)}>{p.name[locale]}</Link>
                    </li>
                  );
                })}
              </ul>
              <Link className="btn btn-clay" href={`${href(locale, "planner")}?${e.query}`} data-testid={`look-open-${e.image}`}>
                {d.lookbook.open}
              </Link>
              {e.concept && <AiFigure name={e.concept.image} alt={e.concept.alt[locale]} caption={e.concept.caption[locale]} tag={d.aiTag} note={d.aiNote} sizes="(max-width: 960px) 100vw, 34vw" className="look-concept" />}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
