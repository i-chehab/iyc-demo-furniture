import type { Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource/instrument-serif/400.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/ibm-plex-sans-arabic/300.css";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "../globals.css";
import { Footer } from "@/components/Footer";
import { Disclosure, SiteHeader } from "@/components/SiteHeader";
import { LOCALES, isLocale } from "@/lib/i18n";
import { s } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#eee7dc",
};

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <body id="top">
        <a className="skip" href="#main">
          {s(locale).nav.skip}
        </a>
        <Disclosure />
        <SiteHeader locale={locale} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
