import { PRESETS, byId, type Locale } from "@/lib/catalog";

const IMGS = [
  { src: "/renders/gallery.jpg", preset: "gallery", alt: { en: "Gallery Apartment preset in morning light: charcoal two-seat sofa, walnut table, sage rug.", ar: "غرفة «شقة المعرض» في ضوء الصباح: كنبة بمقعدين بلون الفحم وطاولة من الجوز وسجادة بلون المريمية." } },
  { src: "/renders/courtyard-window.jpg", preset: "courtyard", alt: { en: "Courtyard House re-dressed in linen sand and walnut with the rust rug, looking towards the arched opening.", ar: "«بيت الفناء» بقماش الكتان الرملي والجوز مع السجادة الصدئية، باتجاه الفتحة المقوّسة." } },
  { src: "/renders/majlis.jpg", preset: "majlis", alt: { en: "Majlis Salon at evening: olive corner sofa beside a lit floor lamp and arched niches.", ar: "مجلس الضيافة مساءً: كنبة زاوية زيتونية بجانب مصباح أرضي مضاء ومشكاوات مقوّسة." } },
] as const;
import { t } from "@/lib/i18n";

export function Audience({ locale }: { locale: Locale }) {
  const d = t(locale);
  return (
    <section className="section" aria-labelledby="aud-title">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow">{d.audience.eyebrow}</p>
            <h2 id="aud-title" className="display">
              {d.audience.title}
            </h2>
          </div>
        </div>
        <div className="audience-grid">
          {d.audience.items.map((it, i) => (
            <article key={it.t}>
              <figure className="aud-fig">
                <img src={IMGS[i].src} alt={IMGS[i].alt[locale]} width={1200} height={860} loading="lazy" />
                <figcaption className="caption">
                  <span className="tag">CGI</span>
                  {byId(PRESETS, IMGS[i].preset).name[locale]}
                </figcaption>
              </figure>
              <h3>{it.t}</h3>
              <p>{it.d}</p>
            </article>
          ))}
        </div>
        <p className="note">{d.audience.note}</p>
      </div>
    </section>
  );
}
