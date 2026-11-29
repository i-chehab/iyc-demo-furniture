import type { Locale } from "@/lib/catalog";
import { t } from "@/lib/i18n";

export function Hero({ locale }: { locale: Locale }) {
  const d = t(locale);
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap hero-grid">
        <div>
          <p className="eyebrow">{d.hero.eyebrow}</p>
          <h1 id="hero-title" className="display">
            {d.hero.title}
          </h1>
          <p className="lede">{d.hero.lede}</p>
          <div className="hero-actions">
            <a className="btn btn-solid" href="#configurator">
              {d.hero.cta}
            </a>
            <a className="btn" href="#materials">
              {d.hero.cta2}
            </a>
          </div>
          <ul className="stats">
            {d.hero.stats.map(([n, l]) => (
              <li key={l}>
                <b>{n}</b>
                <span>{l}</span>
              </li>
            ))}
          </ul>
        </div>
        <figure className="hero-figure">
          <img src="/renders/hero-courtyard.jpg" width={1600} height={1100} alt={locale === "en" ? "Courtyard House preset: bouclé Riwaq sofa, oak Falaj table and Sidra chair in warm afternoon light under an arched opening." : "غرفة «بيت الفناء»: كنبة «رواق» بقماش البوكليه وطاولة «فلج» من السنديان وكرسي «سدرة» في ضوء العصر الدافئ تحت فتحة مقوّسة."} fetchPriority="high" />
          <figcaption>
            <span className="tag">CGI</span>
            {d.hero.caption}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
