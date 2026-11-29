import type { Locale } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { Monogram } from "./Icons";

export function Footer({ locale }: { locale: Locale }) {
  const d = t(locale);
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-row">
          <span className="brand" style={{ margin: 0 }}>
            <Monogram style={{ color: "#efe6d8", width: 26, height: 26 }} />
            <span className="brand-word">{d.brand.name}</span>
          </span>
          <a href="#top">{d.footer.top}</a>
        </div>
        <p>{d.footer.line}</p>
        <p lang={locale === "en" ? "ar" : "en"} dir={locale === "en" ? "rtl" : "ltr"}>
          {t(locale === "en" ? "ar" : "en").disclosure.text}
        </p>
        <p>{d.footer.credits}</p>
        <p>{d.footer.licences}</p>
        <p>
          <a href="https://iyc.global/" target="_blank" rel="noopener noreferrer">
            iyc.global
          </a>
        </p>
      </div>
    </footer>
  );
}
