import Link from "next/link";
import { notFound } from "next/navigation";
import { AiFigure, CgiFigure, mediaJpg } from "@/components/Media";
import { Breadcrumbs } from "@/components/PageBits";
import { ARTICLES, articleBySlug } from "@/lib/editorial";
import { LOCALES, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { href, s } from "@/lib/site";

type Params = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => ARTICLES.map((a) => ({ locale, slug: a.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const a = articleBySlug(slug);
  if (!isLocale(locale) || !a) return {};
  return pageMeta(locale, `journal/${a.slug}`, `${a.title[locale]} — Sahn Atelier`, a.dek[locale], { ...mediaJpg(a.image, 1200), alt: a.imageAlt[locale] });
}

export default async function ArticlePage({ params }: Params) {
  const { locale, slug } = await params;
  const a = articleBySlug(slug);
  if (!isLocale(locale) || !a) notFound();
  const d = s(locale);
  const next = ARTICLES[(ARTICLES.indexOf(a) + 1) % ARTICLES.length];
  return (
    <div className="wrap page">
      <Breadcrumbs locale={locale} trail={[{ label: d.nav.journal, path: "journal" }, { label: a.title[locale] }]} />
      <article className="article" aria-labelledby="page-title">
        <header className="article-head">
          <p className="eyebrow">
            {d.journal.eyebrow} · {d.journal.minutes(a.minutes)}
          </p>
          <h1 id="page-title" className="display">
            {a.title[locale]}
          </h1>
          <p className="lede">{a.dek[locale]}</p>
        </header>
        <CgiFigure name={a.image} alt={a.imageAlt[locale]} note={d.cgiNote} sizes="(max-width: 1100px) 100vw, 1000px" priority className="article-fig" />
        <div className="prose">
          {a.blocks.map((b, i) => {
            switch (b.type) {
              case "p":
                return <p key={i}>{b.text[locale]}</p>;
              case "h2":
                return <h2 key={i}>{b.text[locale]}</h2>;
              case "list":
                return (
                  <ul key={i}>
                    {b.items.map((x) => (
                      <li key={x.en}>{x[locale]}</li>
                    ))}
                  </ul>
                );
              case "aside":
                return (
                  <p key={i} className="aside" role="note">
                    {b.text[locale]}
                  </p>
                );
              case "figure":
                return b.ai ? (
                  <AiFigure key={i} name={b.image} alt={b.alt[locale]} caption={b.caption[locale]} tag={d.aiTag} note={d.aiNote} sizes="(max-width: 760px) 100vw, 680px" />
                ) : (
                  <CgiFigure key={i} name={b.image} alt={b.alt[locale]} caption={b.caption[locale]} note={d.cgiNote} />
                );
            }
          })}
          <ul className="article-links">
            {a.links.map((l) => (
              <li key={l.href}>
                <Link className="text-link" href={href(locale, l.href)}>
                  {l.label[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </article>
      <nav className="article-nav" aria-label={d.nav.journal}>
        <Link href={href(locale, "journal")}>{d.journal.back}</Link>
        <Link href={href(locale, `journal/${next.slug}`)}>
          {d.journal.next}: {next.title[locale]}
        </Link>
      </nav>
    </div>
  );
}
