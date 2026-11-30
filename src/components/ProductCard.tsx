import Link from "next/link";
import { FABRICS, RUGS, WOODS, type Locale } from "@/lib/catalog";
import { fmtNum, t } from "@/lib/i18n";
import { dimsOf, type Product } from "@/lib/products";
import { href, s } from "@/lib/site";
import { Media } from "./Media";

export function finishCount(p: Product) {
  let n = 1;
  if (p.parts) return 0;
  if (p.finishes.includes("fabric")) n *= FABRICS.length;
  if (p.finishes.includes("wood")) n *= WOODS.length;
  if (p.finishes.includes("rug")) n *= RUGS.length;
  return n;
}

export function Dims({ p, locale }: { p: Product; locale: Locale }) {
  const d = dimsOf(p);
  if (!d) return null;
  return (
    <bdi dir="ltr" className="dims">
      {fmtNum(locale, d.w)} × {fmtNum(locale, d.d)} × {fmtNum(locale, d.h)} {t(locale).cm}
    </bdi>
  );
}

/** Swatch dots summarising the finishes a product comes in. */
export function FinishDots({ p }: { p: Product }) {
  const dots: string[] = [];
  if (p.finishes.includes("fabric") && !p.parts) dots.push(...FABRICS.map((f) => f.color));
  if (p.finishes.includes("wood") && !p.parts) dots.push(...WOODS.map((w) => w.color));
  if (p.finishes.includes("rug") && !p.parts) dots.push(...RUGS.map((r) => r.field));
  if (!dots.length) return null;
  return (
    <span className="dots" aria-hidden="true">
      {dots.map((c, i) => (
        <i key={i} style={{ background: c }} />
      ))}
    </span>
  );
}

export function ProductCard({ p, locale, sizes = "(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw", headingLevel = 3 }: { p: Product; locale: Locale; sizes?: string; headingLevel?: 2 | 3 }) {
  const d = s(locale);
  const H = headingLevel === 2 ? "h2" : "h3";
  const n = finishCount(p);
  return (
    <article className={`pcard${p.parts ? " is-set" : ""}`} data-testid={`card-${p.slug}`} data-category={p.category}>
      <div className="pcard-img">
        <Media name={p.image} alt="" sizes={sizes} />
        <span className="tag">CGI</span>
      </div>
      <div className="pcard-body">
        <span className="kind">{p.parts ? d.collection.setOf(p.parts.length) : d.collection.categories[p.category]}</span>
        <H className="pcard-title">
          <Link href={href(locale, `collection/${p.slug}`)}>{p.name[locale]}</Link>
        </H>
        <p>{p.short[locale]}</p>
        <p className="pcard-meta">
          <Dims p={p} locale={locale} />
          {n > 0 && <span>{d.collection.finishes(n)}</span>}
          <FinishDots p={p} />
        </p>
      </div>
    </article>
  );
}
