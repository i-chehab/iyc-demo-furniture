import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource/instrument-serif/400.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/ibm-plex-sans-arabic/300.css";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "../globals.css";
import { LOCALES, isLocale, t } from "@/lib/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:4175";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = t(locale);
  return {
    metadataBase: new URL(SITE),
    title: d.meta.title,
    description: d.meta.description,
    applicationName: "Sahn Atelier (IYC concept demo)",
    alternates: {
      canonical: `/${locale}/`,
      languages: { en: "/en/", ar: "/ar/", "x-default": "/en/" },
    },
    openGraph: {
      type: "website",
      title: d.meta.title,
      description: d.meta.description,
      url: `/${locale}/`,
      siteName: "Sahn Atelier — IYC concept demo",
      locale: locale === "ar" ? "ar_AE" : "en_GB",
      alternateLocale: locale === "ar" ? ["en_GB"] : ["ar_AE"],
      images: [{ url: `/og-${locale}.jpg`, width: 1200, height: 630, alt: d.meta.title }],
    },
    twitter: { card: "summary_large_image", title: d.meta.title, description: d.meta.description, images: [`/og-${locale}.jpg`] },
    icons: { icon: "/icon.svg" },
    robots: { index: false, follow: false },
  };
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
      <body id="top">{children}</body>
    </html>
  );
}
