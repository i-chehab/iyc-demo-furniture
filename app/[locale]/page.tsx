import { notFound } from "next/navigation";
import { Audience } from "@/components/Audience";
import { Collection } from "@/components/Collection";
import { Configurator } from "@/components/Configurator";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Inquiry } from "@/components/Inquiry";
import { Materials } from "@/components/Materials";
import { PlanSection } from "@/components/PlanSection";
import { Disclosure, SiteHeader } from "@/components/SiteHeader";
import { isLocale, t } from "@/lib/i18n";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <a className="skip" href="#configurator">
        {t(locale).nav.skip}
      </a>
      <Disclosure />
      <SiteHeader locale={locale} />
      <main>
        <Hero locale={locale} />
        <Configurator locale={locale} />
        <PlanSection locale={locale} />
        <Materials locale={locale} />
        <Collection locale={locale} />
        <Audience locale={locale} />
        <Inquiry locale={locale} />
      </main>
      <Footer locale={locale} />
    </>
  );
}
