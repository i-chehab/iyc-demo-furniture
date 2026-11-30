"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useHash, useSearch } from "@/lib/url";
import type { Locale } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { shortlistCount, useShortlist } from "@/lib/shortlist";
import { href, s } from "@/lib/site";
import { IconBag, IconClose, IconMenu, Monogram } from "./Icons";

export function Disclosure() {
  return (
    <div className="disclosure" role="note" aria-label="IYC concept demo / عرض مفاهيمي من IYC" data-testid="disclosure">
      <div className="wrap">
        <span className="badge" lang="en">
          IYC concept demo · عرض مفاهيمي
        </span>
        <p lang="en" dir="ltr">
          {t("en").disclosure.text}
        </p>
        <p lang="ar" dir="rtl">
          {t("ar").disclosure.text}
        </p>
      </div>
    </div>
  );
}

export const NAV = ["collection", "planner", "materials", "lookbook", "design-service", "journal", "studio"] as const;

/** Path after the locale segment, e.g. "collection/riwaq-two-seat/" ("" for home). */
function restOf(pathname: string) {
  return pathname.replace(/^\/(en|ar)(\/|$)/, "");
}

export function SiteHeader({ locale }: { locale: Locale }) {
  const d = s(locale);
  const other: Locale = locale === "en" ? "ar" : "en";
  const pathname = usePathname() || `/${locale}/`;
  const rest = restOf(pathname);
  const list = useShortlist();
  const count = shortlistCount(list);
  const [open, setOpen] = useState(false);
  const search = useSearch();
  const hash = useHash();
  const langHref = `/${other}/${rest}${search}${hash}`;
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const isActive = (key: string) => rest === `${key}/` || rest.startsWith(`${key}/`);

  // keep the language link pointing at the same page and state (query + hash), e.g. the planner configuration

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    document.documentElement.classList.add("menu-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("menu-open");
    };
  }, [open]);

  const onSwitch = (e: MouseEvent<HTMLAnchorElement>) => {
    // Full navigation on purpose: <html lang/dir>, fonts and metadata all change with the locale.
    e.preventDefault();
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = `/${other}/${restOf(window.location.pathname)}${window.location.search}${window.location.hash}`;
  };

  const langLink = (cls: string, testid?: string) => (
    <a className={cls} href={langHref} hrefLang={other} lang={other} aria-label={d.nav.langLabel} onClick={onSwitch} data-testid={testid}>
      {t(locale).nav.langSwitch}
    </a>
  );

  return (
    <header className="site-header">
      <div className="wrap">
        <Link className="brand" href={href(locale)} aria-label={`${t(locale).brand.sub} ${t(locale).brand.name} — ${d.nav.home}`}>
          <Monogram />
          <span className="brand-word">{t(locale).brand.name}</span>
          <span className="brand-sub">{t(locale).brand.sub}</span>
        </Link>
        <nav className="nav" aria-label={d.nav.primary}>
          {NAV.map((k) => (
            <Link key={k} href={href(locale, k)} aria-current={isActive(k) ? "page" : undefined} data-testid={`nav-${k}`}>
              {d.nav[k]}
            </Link>
          ))}
        </nav>
        <div className="head-tools">
          <Link className="bag" href={href(locale, "shortlist")} aria-label={d.nav.shortlistCount(count)} aria-current={isActive("shortlist") ? "page" : undefined} data-testid="nav-shortlist">
            <IconBag />
            <span className="bag-label">{d.nav.shortlist}</span>
            <span className="count" data-testid="shortlist-count" aria-hidden="true">
              {count}
            </span>
          </Link>
          {langLink("lang", "lang-switch")}
          <Link className="btn btn-sm btn-solid head-cta" href={href(locale, "contact")} aria-current={isActive("contact") ? "page" : undefined}>
            {d.nav.inquire}
          </Link>
          <button ref={btnRef} type="button" className="menu-btn" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((v) => !v)} data-testid="menu-button">
            {open ? <IconClose /> : <IconMenu />}
            <span className="sr-only">{open ? d.nav.close : d.nav.menu}</span>
          </button>
        </div>
      </div>
      <div id="site-menu" ref={menuRef} className="drawer" hidden={!open} data-testid="menu">
        <nav aria-label={d.nav.menu}>
          <ul>
            {NAV.map((k) => (
              <li key={k}>
                <Link href={href(locale, k)} aria-current={isActive(k) ? "page" : undefined} onClick={() => setOpen(false)}>
                  {d.nav[k]}
                </Link>
              </li>
            ))}
            <li>
              <Link href={href(locale, "shortlist")} aria-current={isActive("shortlist") ? "page" : undefined} onClick={() => setOpen(false)}>
                {d.nav.shortlist} <span className="count-inline">({count})</span>
              </Link>
            </li>
            <li>
              <Link href={href(locale, "contact")} aria-current={isActive("contact") ? "page" : undefined} onClick={() => setOpen(false)}>
                {d.nav.contact}
              </Link>
            </li>
          </ul>
          <div className="drawer-foot">{langLink("lang", "lang-switch-menu")}</div>
        </nav>
      </div>
    </header>
  );
}
