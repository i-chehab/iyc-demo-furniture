import { notFound } from "next/navigation";
import type { Locale } from "./catalog";
import { isLocale } from "./i18n";

export type LocaleParams = { params: Promise<{ locale: string }> };

export async function localeOf(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}
