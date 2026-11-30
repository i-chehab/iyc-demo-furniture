import Link from "next/link";
import { Media } from "@/components/Media";
import { Breadcrumbs, PageHead } from "@/components/PageBits";
import { ARTICLES } from "@/lib/editorial";
import { pageMeta } from "@/lib/meta";
import { localeOf, type LocaleParams } from "@/lib/params";
import { href, s } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await localeOf(params);
  return pageMeta(locale, "journal", s(locale).journal.title, s(locale).journal.description);
}

export default async function JournalPage({ params }: LocaleParams) {
  const locale = await localeOf(params);
  const d = s(locale);
  return (
    <div className="wrap page">
      <Breadcrumbs locale={locale} trail={[{ label: d.nav.journal }]} />
      <PageHead eyebrow={d.journal.eyebrow} title={d.journal.h1} lede={d.journal.lede} />
      <div className="jlist">
        {ARTICLES.map((a, i) => (
          <article key={a.slug} className="jrow" data-testid={`article-${a.slug}`}>
            <Link href={href(locale, `journal/${a.slug}`)} tabIndex={-1} aria-hidden="true" className="jrow-img">
              <Media name={a.image} alt="" sizes="(max-width: 760px) 100vw, 45vw" priority={i === 0} />
            </Link>
            <div>
              <p className="jmeta">{d.journal.minutes(a.minutes)}</p>
              <h2 className="display">
                <Link href={href(locale, `journal/${a.slug}`)}>{a.title[locale]}</Link>
              </h2>
              <p className="lede">{a.dek[locale]}</p>
              <Link className="text-link" href={href(locale, `journal/${a.slug}`)} aria-hidden="true" tabIndex={-1}>
                {d.journal.read}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
