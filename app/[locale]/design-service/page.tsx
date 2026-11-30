import Link from "next/link";
import { CgiFigure } from "@/components/Media";
import { Breadcrumbs, PageHead } from "@/components/PageBits";
import { LOOKBOOK, SERVICE } from "@/lib/editorial";
import { pageMeta } from "@/lib/meta";
import { localeOf, type LocaleParams } from "@/lib/params";
import { href, s } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await localeOf(params);
  return pageMeta(locale, "design-service", s(locale).service.title, s(locale).service.description);
}

export default async function ServicePage({ params }: LocaleParams) {
  const locale = await localeOf(params);
  const d = s(locale);
  const v = d.service;
  return (
    <div className="wrap page">
      <Breadcrumbs locale={locale} trail={[{ label: d.nav["design-service"] }]} />
      <div className="split-head">
        <PageHead eyebrow={v.eyebrow} title={v.h1} lede={v.lede}>
          <div className="hero-actions">
            <Link className="btn btn-clay" href={href(locale, "contact")}>
              {v.cta}
            </Link>
            <Link className="btn" href={href(locale, "planner")}>
              {v.cta2}
            </Link>
          </div>
        </PageHead>
        <CgiFigure name="room-courtyard-alt" alt={LOOKBOOK[1].alt[locale]} note={d.cgiNote} sizes="(max-width: 960px) 100vw, 50vw" priority />
      </div>

      <section className="section-sm" aria-labelledby="steps-t">
        <h2 id="steps-t" className="h-sub">
          {v.stepsTitle}
        </h2>
        <ol className="steps">
          {SERVICE.steps.map((st, i) => (
            <li key={i}>
              <span className="step-n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{st.t[locale]}</h3>
              <p>{st.d[locale]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section-sm two-col" aria-label={`${v.receiveTitle} / ${v.forTitle}`}>
        <div>
          <h2 className="h-sub">{v.receiveTitle}</h2>
          <ul className="ticks">
            {SERVICE.receive.map((r) => (
              <li key={r.en}>{r[locale]}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="h-sub">{v.forTitle}</h2>
          <dl className="room-types">
            {SERVICE.rooms.map((r) => (
              <div key={r.t.en}>
                <dt>{r.t[locale]}</dt>
                <dd>{r.d[locale]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section-sm" aria-labelledby="faq-t">
        <h2 id="faq-t" className="h-sub">
          {v.faqTitle}
        </h2>
        <div className="faq">
          {SERVICE.faq.map((f) => (
            <details key={f.q.en}>
              <summary>{f.q[locale]}</summary>
              <p>{f.a[locale]}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
