import Link from "next/link";
import type { Locale } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { IYC, href, s } from "@/lib/site";
import { Monogram } from "./Icons";

export function Footer({ locale }: { locale: Locale }) {
  const d = s(locale);
  const n = d.nav;
  const otherLocale = locale === "en" ? "ar" : "en";
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <span className="brand" style={{ margin: 0 }}>
              <Monogram style={{ color: "#efe6d8", width: 28, height: 28 }} />
              <span className="brand-word">{t(locale).brand.name}</span>
              <span className="brand-sub">{t(locale).brand.sub}</span>
            </span>
            <p>{t(locale).brand.tagline}</p>
          </div>
          <nav aria-label={d.footer.explore}>
            <h2>{d.footer.explore}</h2>
            <ul>
              <li><Link href={href(locale, "collection")}>{n.collection}</Link></li>
              <li><Link href={href(locale, "planner")}>{n.planner}</Link></li>
              <li><Link href={href(locale, "materials")}>{n.materials}</Link></li>
              <li><Link href={href(locale, "lookbook")}>{n.lookbook}</Link></li>
            </ul>
          </nav>
          <nav aria-label={d.footer.studio}>
            <h2>{d.footer.studio}</h2>
            <ul>
              <li><Link href={href(locale, "design-service")}>{n["design-service"]}</Link></li>
              <li><Link href={href(locale, "studio")}>{n.studio}</Link></li>
              <li><Link href={href(locale, "journal")}>{n.journal}</Link></li>
            </ul>
          </nav>
          <nav aria-label={d.footer.help}>
            <h2>{d.footer.help}</h2>
            <ul>
              <li><Link href={href(locale, "shortlist")}>{n.shortlist}</Link></li>
              <li><Link href={href(locale, "contact")}>{n.contact}</Link></li>
              <li>
                <a href={IYC} target="_blank" rel="noopener noreferrer">
                  iyc.global
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="foot-notes">
          <p>{d.footer.line}</p>
          <p lang={otherLocale} dir={otherLocale === "ar" ? "rtl" : "ltr"}>
            {s(otherLocale).footer.line}
          </p>
          <p>{d.footer.credits}</p>
          <p>{d.footer.licences}</p>
          <p>
            <a href="#top">{d.footer.top}</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
