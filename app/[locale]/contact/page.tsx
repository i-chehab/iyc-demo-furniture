import { BriefBuilder } from "@/components/BriefBuilder";
import { Breadcrumbs, PageHead } from "@/components/PageBits";
import { pageMeta } from "@/lib/meta";
import { localeOf, type LocaleParams } from "@/lib/params";
import { s } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await localeOf(params);
  return pageMeta(locale, "contact", s(locale).contact.title, s(locale).contact.description);
}

export default async function ContactPage({ params }: LocaleParams) {
  const locale = await localeOf(params);
  const d = s(locale);
  const c = d.contact;
  return (
    <div className="wrap page">
      <Breadcrumbs locale={locale} trail={[{ label: d.nav.contact }]} />
      <div className="contact-grid">
        <div>
          <PageHead eyebrow={c.eyebrow} title={c.h1} lede={c.lede} />
          <h2 className="h-sub">{c.howTitle}</h2>
          <ol className="how">
            {c.how.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
          <p className="note">{c.noShowroom}</p>
        </div>
        <BriefBuilder locale={locale} />
      </div>
    </div>
  );
}
