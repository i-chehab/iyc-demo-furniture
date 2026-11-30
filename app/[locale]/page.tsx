import Link from "next/link";
import { CgiFigure, Media } from "@/components/Media";
import { ProductCard } from "@/components/ProductCard";
import { ARTICLES, LOOKBOOK, SERVICE } from "@/lib/editorial";
import { pageMeta } from "@/lib/meta";
import { localeOf, type LocaleParams } from "@/lib/params";
import { productBySlug } from "@/lib/products";
import { IYC, href, s } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await localeOf(params);
  return pageMeta(locale, "", s(locale).home.title, s(locale).home.description);
}

const FEATURED = ["riwaq-three-seat", "sidra-lounge-chair", "falaj-low-table", "wadi-flatweave-rug", "qamar-floor-lamp", "riwaq-corner"];

export default async function Home({ params }: LocaleParams) {
  const locale = await localeOf(params);
  const d = s(locale);
  const h = d.home;

  const featured = FEATURED.map((slug) => productBySlug(slug)!);
  const set = productBySlug("courtyard-living-set")!;

  return (
    <>
      <section className="home-hero" aria-labelledby="page-title">
        <Media name="editorial-hero-living" alt={h.heroAlt} sizes="100vw" priority className="home-hero-img" testid="hero-image" />
        <div className="home-hero-copy">
          <div className="wrap">
            <p className="eyebrow">{h.eyebrow}</p>
            <h1 id="page-title" className="display">
              {h.h1}
            </h1>
            <p className="lede">{h.lede}</p>
            <div className="hero-actions">
              <Link className="btn btn-solid" href={href(locale, "collection")}>
                {h.cta}
              </Link>
              <Link className="btn btn-ghost" href={href(locale, "planner")}>
                {h.cta2}
              </Link>
            </div>
          </div>
        </div>
        <p className="home-hero-note" data-testid="hero-note">
          <span className="tag tag-ai">{d.aiTag}</span> {d.aiNote}
        </p>
      </section>

      <section className="section intro" aria-labelledby="intro-title">
        <div className="wrap intro-grid">
          <div>
            <p className="eyebrow">{h.introEyebrow}</p>
            <p id="intro-title" className="statement">
              {h.intro}
            </p>
            <Link className="text-link" href={href(locale, "studio")}>
              {d.nav.studio}
            </Link>
          </div>
          <ol className="pillars">
            {h.pillars.map((p) => (
              <li key={p.t}>
                <h2>{p.t}</h2>
                <p>{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section band-paper" aria-labelledby="col-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">{h.collectionEyebrow}</p>
              <h2 id="col-title" className="display">
                {h.collectionTitle}
              </h2>
            </div>
            <p className="lede">
              {d.collection.lede}{" "}
              <Link className="text-link" href={href(locale, "collection")}>
                {h.collectionLink}
              </Link>
            </p>
          </div>
          <div className="pgrid">
            {featured.map((p) => (
              <ProductCard key={p.slug} p={p} locale={locale} />
            ))}
          </div>
          <div className="feature-set">
            <CgiFigure name={set.image} alt={LOOKBOOK[0].alt[locale]} note={d.cgiNote} sizes="(max-width: 900px) 100vw, 60vw" />
            <div>
              <span className="kind">{d.collection.setOf(set.parts!.length)}</span>
              <h3 className="display">{set.name[locale]}</h3>
              <p>{set.body[0][locale]}</p>
              <Link className="btn" href={href(locale, `collection/${set.slug}`)}>
                {set.name[locale]}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="mat-title">
        <div className="wrap mat-teaser">
          <div>
            <p className="eyebrow">{h.materialsEyebrow}</p>
            <h2 id="mat-title" className="display">
              {h.materialsTitle}
            </h2>
            <p className="lede">{h.materialsBody}</p>
            <Link className="btn" href={href(locale, "materials")}>
              {h.materialsLink}
            </Link>
          </div>
          <CgiFigure name="macro-fabric-chalk" alt={h.fabricAlt} note={d.cgiNote} sizes="(max-width: 900px) 100vw, 33vw" className="mt-a" />
          <CgiFigure name="macro-wood-walnut" alt={h.woodAlt} note={d.cgiNote} sizes="(max-width: 900px) 100vw, 33vw" className="mt-b" />
        </div>
      </section>

      <section className="section planner-band" aria-labelledby="plan-title">
        <div className="wrap planner-band-grid">
          <div>
            <p className="eyebrow">{h.plannerEyebrow}</p>
            <h2 id="plan-title" className="display">
              {h.plannerTitle}
            </h2>
            <p className="lede">{h.plannerBody}</p>
            <ul className="facts">
              {h.plannerFacts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <Link className="btn btn-clay" href={href(locale, "planner")}>
              {h.plannerCta}
            </Link>
          </div>
          <CgiFigure name="room-majlis" alt={LOOKBOOK[3].alt[locale]} note={d.cgiNote} sizes="(max-width: 900px) 100vw, 55vw" />
        </div>
      </section>

      <section className="section" aria-labelledby="svc-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">{h.serviceEyebrow}</p>
              <h2 id="svc-title" className="display">
                {h.serviceTitle}
              </h2>
            </div>
            <p className="lede">{h.serviceBody}</p>
          </div>
          <ol className="steps">
            {SERVICE.steps.map((st, i) => (
              <li key={i}>
                <span className="step-n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{st.t[locale]}</h3>
                <p>{st.d[locale]}</p>
              </li>
            ))}
          </ol>
          <Link className="btn" href={href(locale, "design-service")}>
            {h.serviceCta}
          </Link>
        </div>
      </section>

      <section className="section band-paper" aria-labelledby="lb-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">{h.lookbookEyebrow}</p>
              <h2 id="lb-title" className="display">
                {h.lookbookTitle}
              </h2>
            </div>
            <p className="lede">
              {d.lookbook.lede}{" "}
              <Link className="text-link" href={href(locale, "lookbook")}>
                {h.lookbookCta}
              </Link>
            </p>
          </div>
          <div className="lb-teaser">
            {[LOOKBOOK[2], LOOKBOOK[1]].map((e) => (
              <Link key={e.image} href={href(locale, "lookbook") + `#${e.image}`} className="lb-tile">
                <Media name={e.image} alt={e.alt[locale]} sizes="(max-width: 760px) 100vw, 50vw" />
                <span className="lb-tile-cap">
                  <span className="tag">CGI</span> {e.title[locale]}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="j-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">{h.journalEyebrow}</p>
              <h2 id="j-title" className="display">
                {h.journalTitle}
              </h2>
            </div>
            <p className="lede">
              <Link className="text-link" href={href(locale, "journal")}>
                {h.journalCta}
              </Link>
            </p>
          </div>
          <div className="jgrid">
            {ARTICLES.map((a) => (
              <article key={a.slug} className="jcard">
                <Media name={a.image} alt="" sizes="(max-width: 760px) 100vw, 50vw" />
                <p className="jmeta">{d.journal.minutes(a.minutes)}</p>
                <h3>
                  <Link href={href(locale, `journal/${a.slug}`)}>{a.title[locale]}</Link>
                </h3>
                <p>{a.dek[locale]}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section inquiry-band" aria-labelledby="inq-title">
        <div className="wrap inq-band-grid">
          <div>
            <h2 id="inq-title" className="display">
              {h.inquiryTitle}
            </h2>
            <p className="lede">{h.inquiryBody}</p>
          </div>
          <div className="inq-actions">
            <Link className="btn btn-clay" href={href(locale, "contact")}>
              {h.inquiryCta}
            </Link>
            <Link className="btn btn-ghost-light" href={href(locale, "shortlist")}>
              {h.inquiryCta2}
            </Link>
            <a className="text-link light" href={IYC} target="_blank" rel="noopener noreferrer">
              {d.footer.iyc} ↗
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

