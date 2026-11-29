"use client";

import type { MouseEvent } from "react";
import type { Locale } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { encodeConfig } from "@/lib/state";
import { useStore } from "@/lib/store";
import { Monogram } from "./Icons";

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

export function SiteHeader({ locale }: { locale: Locale }) {
  const d = t(locale);
  const other: Locale = locale === "en" ? "ar" : "en";
  const config = useStore((s) => s.config);
  const hydrated = useStore((s) => s.hydrated);
  const href = hydrated ? `/${other}/?${encodeConfig(config)}` : `/${other}/`;

  const onSwitch = (e: MouseEvent<HTMLAnchorElement>) => {
    // carry the current configuration and section anchor across locales
    e.preventDefault();
    // Full navigation on purpose: <html lang/dir>, fonts and metadata all change with the locale.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = `/${other}/${window.location.search}${window.location.hash}`;
  };

  return (
    <header className="site-header">
      <div className="wrap">
        <a className="brand" href={`/${locale}/`} aria-label={`${d.brand.sub} ${d.brand.name} — ${d.brand.tagline}`}>
          <Monogram />
          <span className="brand-word">{d.brand.name}</span>
          <span className="brand-sub">{d.brand.sub}</span>
        </a>
        <nav className="nav" aria-label={d.nav.menu}>
          <a href="#configurator">{d.nav.configurator}</a>
          <a href="#plan">{d.nav.plan}</a>
          <a href="#materials">{d.nav.materials}</a>
          <a href="#collection">{d.nav.collection}</a>
          <a href="#inquiry">{d.nav.inquiry}</a>
        </nav>
        <a className="lang" href={href} hrefLang={other} lang={other} aria-label={d.nav.langSwitchLabel} onClick={onSwitch} data-testid="lang-switch">
          {d.nav.langSwitch}
        </a>
      </div>
    </header>
  );
}
