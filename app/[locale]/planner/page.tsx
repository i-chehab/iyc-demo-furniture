import { Configurator } from "@/components/Configurator";
import { Inquiry } from "@/components/Inquiry";
import { Breadcrumbs } from "@/components/PageBits";
import { PlanSection } from "@/components/PlanSection";
import { pageMeta } from "@/lib/meta";
import { localeOf, type LocaleParams } from "@/lib/params";
import { s } from "@/lib/site";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await localeOf(params);
  return pageMeta(locale, "planner", s(locale).planner.title, s(locale).planner.description);
}

export default async function PlannerPage({ params }: LocaleParams) {
  const locale = await localeOf(params);
  const d = s(locale);
  return (
    <>
      <Configurator
        locale={locale}
        head={
          <div className="cfg-head">
            <div>
              <Breadcrumbs locale={locale} trail={[{ label: d.nav.planner }]} />
              <p className="eyebrow">{d.planner.eyebrow}</p>
              <h1 id="page-title" className="display" style={{ fontSize: "clamp(36px,4.6vw,64px)" }}>
                {d.planner.h1}
              </h1>
              <p className="lede">{d.planner.lede}</p>
              <p className="illus-banner" data-testid="planner-illustrative">
                {d.planner.illustrative}
              </p>
            </div>
          </div>
        }
      />
      <PlanSection locale={locale} />
      <Inquiry locale={locale} />
    </>
  );
}
