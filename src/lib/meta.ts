import type { Metadata } from "next";
import type { Locale } from "./catalog";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:4175";

const clean = (p: string) => (p ? p.replace(/^\/|\/$/g, "") + "/" : "");

/**
 * Per-route metadata: canonical + hreflang alternates for the same path in
 * both locales, Open Graph / Twitter cards. Pages stay noindex until the owner
 * approves publication.
 */
export function pageMeta(
  locale: Locale,
  path: string,
  title: string,
  description: string,
  image?: { url: string; width: number; height: number; alt?: string },
): Metadata {
  const p = clean(path);
  const img = image ?? { url: `/og-${locale}.jpg`, width: 1200, height: 630 };
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: "Sahn Atelier (IYC concept demo)",
    alternates: {
      canonical: `/${locale}/${p}`,
      languages: { en: `/en/${p}`, ar: `/ar/${p}`, "x-default": `/en/${p}` },
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/${locale}/${p}`,
      siteName: "Sahn Atelier — IYC concept demo",
      locale: locale === "ar" ? "ar_AE" : "en_GB",
      alternateLocale: locale === "ar" ? ["en_GB"] : ["ar_AE"],
      images: [{ url: img.url, width: img.width, height: img.height, alt: img.alt ?? title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [img.url] },
    icons: { icon: "/icon.svg" },
    robots: { index: false, follow: false },
  };
}
