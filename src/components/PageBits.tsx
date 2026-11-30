import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/catalog";
import { href, s } from "@/lib/site";

/** Breadcrumb trail; the last crumb is the current page (no link). */
export function Breadcrumbs({ locale, trail }: { locale: Locale; trail: { label: string; path?: string }[] }) {
  const d = s(locale);
  const all = [{ label: d.nav.home, path: "" }, ...trail];
  return (
    <nav className="crumbs" aria-label={d.nav.breadcrumb}>
      <ol>
        {all.map((c, i) => {
          const last = i === all.length - 1;
          return (
            <li key={i}>
              {last || c.path === undefined ? (
                <span aria-current={last ? "page" : undefined}>{c.label}</span>
              ) : (
                <Link href={href(locale, c.path)}>{c.label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function PageHead({ eyebrow, title, lede, children, id = "page-title" }: { eyebrow: string; title: string; lede?: string; children?: ReactNode; id?: string }) {
  return (
    <header className="page-head">
      <p className="eyebrow">{eyebrow}</p>
      <h1 id={id} className="display">
        {title}
      </h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
    </header>
  );
}
