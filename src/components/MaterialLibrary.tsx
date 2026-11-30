"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FABRICS, RUGS, WOODS, type L10n, type Locale } from "@/lib/catalog";
import { PRODUCTS } from "@/lib/products";
import { MAX_SAMPLES, shortlist, useShortlist } from "@/lib/shortlist";
import { href, s } from "@/lib/site";
import { IconCheck, IconPlus } from "./Icons";
import { Media } from "./Media";
import { SwatchCanvas, type Kind } from "./Materials";

const WEAVE: Record<string, L10n> = {
  boucle: { en: "Bouclé (looped yarn)", ar: "بوكليه (خيط بحلقات)" },
  linen: { en: "Plain weave, linen-look", ar: "نسج سادة بمظهر الكتان" },
  twill: { en: "Twill", ar: "تويل" },
  basket: { en: "Basket weave", ar: "نسج سلّي" },
  herringbone: { en: "Herringbone", ar: "عظم السمكة" },
};

type Mat = { id: string; name: L10n; note: L10n; code: string; weave?: string };

export function MaterialLibrary({ locale }: { locale: Locale }) {
  const d = s(locale);
  const m = d.materials;
  const list = useShortlist();
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => setMsg(""), 4000);
    return () => clearTimeout(id);
  }, [msg]);

  const usedOn = (kind: Kind) => PRODUCTS.filter((p) => !p.parts && p.finishes.includes(kind));
  const groups: { kind: Kind; id: string; title: string; intro: string; list: Mat[]; care: string }[] = [
    { kind: "fabric", id: "upholstery", title: m.fabrics, intro: m.fabricsIntro, list: FABRICS, care: m.careFabric },
    { kind: "wood", id: "timber", title: m.woods, intro: m.woodsIntro, list: WOODS, care: m.careWood },
    { kind: "rug", id: "rugs", title: m.rugs, intro: m.rugsIntro, list: RUGS, care: m.careRug },
  ];

  const toggle = (kind: Kind, id: string, name: string) => {
    const r = shortlist.toggleSample(kind, id);
    setMsg(r === "full" ? d.product.sampleFull : r === "added" ? d.product.sampleAdded(name) : d.product.sampleRemoved(name));
  };

  return (
    <>
      <p className="bag-status" data-testid="sample-status">
        {d.shortlist.samples}: {d.shortlist.of(list.samples.length, MAX_SAMPLES)} ·{" "}
        <Link href={href(locale, "shortlist")}>{d.nav.shortlist}</Link>
      </p>
      <p className="toast" role="status">
        {msg}
      </p>
      {groups.map((g) => (
        <section key={g.kind} id={g.id} className="mat-group" aria-labelledby={`${g.id}-h`}>
          <div className="mat-group-head">
            <h2 id={`${g.id}-h`} className="h-sub">
              {g.title}
            </h2>
            <p>{g.intro}</p>
          </div>
          <div className="mat-lib">
            {g.list.map((x) => {
              const inBag = list.samples.some((y) => y.kind === g.kind && y.id === x.id);
              const q = new URLSearchParams({ room: "courtyard", [g.kind]: x.id }).toString();
              return (
                <article key={x.id} className="mat-item" data-testid={`mat-${g.kind}-${x.id}`}>
                  <div className="mat-visual">
                    {g.kind === "rug" ? (
                      <div className="mat-swatch big">
                        <SwatchCanvas kind="rug" id={x.id} />
                      </div>
                    ) : (
                      <figure className="mat-photo">
                        <Media name={`macro-${g.kind}-${x.id}`} alt={`${x.name[locale]} — ${x.note[locale]}`} sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw" />
                        <span className="tag">CGI</span>
                      </figure>
                    )}
                    {g.kind !== "rug" && (
                      <div className="mat-mini" title={m.swatch}>
                        <SwatchCanvas kind={g.kind} id={x.id} />
                      </div>
                    )}
                  </div>
                  <div className="mat-body">
                    <h3>{x.name[locale]}</h3>
                    <p>{x.note[locale]}</p>
                    <dl className="mat-dl">
                      <div>
                        <dt>{locale === "ar" ? "المرجع" : "Ref."}</dt>
                        <dd dir="ltr">{x.code}</dd>
                      </div>
                      {x.weave && (
                        <div>
                          <dt>{m.weave}</dt>
                          <dd>{WEAVE[x.weave][locale]}</dd>
                        </div>
                      )}
                      <div>
                        <dt>{m.usedOn}</dt>
                        <dd>
                          {usedOn(g.kind).map((p, i) => (
                            <span key={p.slug}>
                              {i > 0 && " · "}
                              <Link href={`${href(locale, `collection/${p.slug}`)}?${g.kind}=${x.id}`}>{p.family[locale]}</Link>
                            </span>
                          ))}
                        </dd>
                      </div>
                    </dl>
                    <div className="mat-actions">
                      <button type="button" className={`btn btn-sm${inBag ? "" : " btn-solid"}`} aria-pressed={inBag} onClick={() => toggle(g.kind, x.id, x.name[locale])} data-testid={`sample-${g.kind}-${x.id}`}>
                        {inBag ? <IconCheck /> : <IconPlus />} {inBag ? d.product.sampleIn(x.name[locale]) : d.product.sample(x.name[locale])}
                      </button>
                      <Link className="btn btn-sm" href={`${href(locale, "planner")}?${q}`}>
                        {m.tryIt}
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="care">
            <b>{m.care}:</b> {g.care}
          </p>
        </section>
      ))}
      <p className="note">{m.sampleNote}</p>
    </>
  );
}
