"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FABRICS, RUGS, WOODS, byId, type Locale } from "@/lib/catalog";
import { fmtNum, t } from "@/lib/i18n";
import { dimsOf, finishLabel, normaliseFinish, plannerQuery, type Finish, type FinishKind, type Product } from "@/lib/products";
import { shortlist, useShortlist } from "@/lib/shortlist";
import { href, s } from "@/lib/site";
import { replaceSearch, useSearch } from "@/lib/url";
import { Elevation } from "./Elevation";
import { IconBag, IconCheck, IconPlus } from "./Icons";
import { Media } from "./Media";

const fabricSwatch = (c: string) => `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${c} 70%, white), ${c} 60%, color-mix(in srgb, ${c} 80%, black))`;
const woodSwatch = (c: string, g: string) => `repeating-linear-gradient(100deg, ${c} 0 3px, ${g} 3px 4px, ${c} 4px 7px)`;
const rugSwatch = (f: string, b: string) => `radial-gradient(circle, ${f} 0 48%, ${b} 49% 60%, ${f} 61%)`;

function readFinish(p: Product, search: string): Finish {
  const q = new URLSearchParams(search);
  return normaliseFinish(p, { fabric: q.get("fabric") as Finish["fabric"], wood: q.get("wood") as Finish["wood"], rug: q.get("rug") as Finish["rug"] });
}

export function ProductView({ p, locale }: { p: Product; locale: Locale }) {
  const d = s(locale);
  const dp = d.product;
  const search = useSearch();
  const finish = useMemo(() => readFinish(p, search), [p, search]);
  const [img, setImg] = useState(0);
  const [msg, setMsg] = useState("");
  const list = useShortlist();
  const inList = list.items.some((i) => i.slug === p.slug && i.finish.fabric === finish.fabric && i.finish.wood === finish.wood && i.finish.rug === finish.rug);

  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => setMsg(""), 4000);
    return () => clearTimeout(id);
  }, [msg]);

  const choose = (patch: Finish) => {
    const next = normaliseFinish(p, { ...finish, ...patch });
    const q = new URLSearchParams();
    if (next.fabric && next.fabric !== p.defaults.fabric) q.set("fabric", next.fabric);
    if (next.wood && next.wood !== p.defaults.wood) q.set("wood", next.wood);
    if (next.rug && next.rug !== p.defaults.rug) q.set("rug", next.rug);
    replaceSearch(q.toString());
  };

  // gallery: main image, close-ups that follow the selected finish, then a room
  const gallery: { name: string; label: string; alt: string }[] = [{ name: p.image, label: p.parts ? dp.seeRoom : p.name[locale], alt: `${p.name[locale]} — ${finishLabel(p, p.defaults, locale)}` }];
  if (finish.fabric) {
    const f = byId(FABRICS, finish.fabric);
    gallery.push({ name: `macro-fabric-${f.id}`, label: `${dp.closeUp}: ${f.name[locale]}`, alt: `${f.name[locale]} — ${f.note[locale]}` });
  }
  if (finish.wood) {
    const w = byId(WOODS, finish.wood);
    gallery.push({ name: `macro-wood-${w.id}`, label: `${dp.closeUp}: ${w.name[locale]}`, alt: `${w.name[locale]} — ${w.note[locale]}` });
  }
  if (p.room !== p.image) gallery.push({ name: p.room, label: dp.seeRoom, alt: `${p.name[locale]} — ${dp.seeRoom}` });
  const cur = gallery[Math.min(img, gallery.length - 1)];
  const dims = dimsOf(p);

  const toggleList = () => {
    const added = shortlist.toggle(p.slug, finish);
    setMsg(added ? dp.added : dp.removed);
  };
  const sample = (kind: FinishKind, id: string, name: string) => {
    const r = shortlist.toggleSample(kind, id);
    setMsg(r === "full" ? dp.sampleFull : r === "added" ? dp.sampleAdded(name) : dp.sampleRemoved(name));
  };

  const groups: { kind: FinishKind; legend: string; options: { id: string; name: string; bg: string }[]; value?: string }[] = [];
  if (p.finishes.includes("fabric")) groups.push({ kind: "fabric", legend: dp.fabric, value: finish.fabric, options: FABRICS.map((f) => ({ id: f.id, name: f.name[locale], bg: fabricSwatch(f.color) })) });
  if (p.finishes.includes("wood")) groups.push({ kind: "wood", legend: dp.wood, value: finish.wood, options: WOODS.map((w) => ({ id: w.id, name: w.name[locale], bg: woodSwatch(w.color, w.grain) })) });
  if (p.finishes.includes("rug")) groups.push({ kind: "rug", legend: dp.rug, value: finish.rug, options: RUGS.map((r) => ({ id: r.id, name: r.name[locale], bg: rugSwatch(r.field, r.border) })) });

  return (
    <div className="pdp">
      <div className="pdp-gallery">
        <figure className={`pdp-main${img === 0 && p.piece && ["sofa", "table", "rug"].includes(p.piece) ? " wide" : ""}`}>
          <Media key={cur.name} name={cur.name} alt={cur.alt} sizes="(max-width: 960px) 100vw, 58vw" priority={img === 0} testid="pdp-image" />
          <figcaption className="caption">
            <span className="tag">CGI</span>
            <span>{d.cgiNote}</span>
          </figcaption>
        </figure>
        {gallery.length > 1 && (
          <div className="thumbs" role="group" aria-label={dp.gallery}>
            {gallery.map((g, i) => (
              <button key={g.name} type="button" aria-pressed={i === img} aria-label={g.label} onClick={() => setImg(i)} data-testid={`thumb-${i}`}>
                <Media name={g.name} alt="" sizes="120px" />
              </button>
            ))}
          </div>
        )}
      </div>

      {p.piece && (
        <figure className="pdp-drawing">
          <Elevation id={p.piece} c={{ layout: p.layout ?? "3", fabric: finish.fabric ?? "chalk", wood: finish.wood ?? "oak", rug: finish.rug ?? "oat" }} locale={locale} />
          <figcaption>{dp.drawing} — {dp.dimsNote}</figcaption>
        </figure>
      )}

      <div className="pdp-info">
        <p className="kind">{p.parts ? d.collection.setOf(p.parts.length) : d.collection.categories[p.category]}</p>
        <h1 id="page-title" className="display">
          {p.name[locale]}
        </h1>
        <p className="lede">{p.short[locale]}</p>

        {groups.map((g) => (
          <fieldset key={g.kind} className="finish-group">
            <legend>
              {g.legend}
              <span className="val" data-testid={`finish-${g.kind}-value`}>
                {g.options.find((o) => o.id === g.value)?.name}
              </span>
            </legend>
            <div className="swatches">
              {g.options.map((o) => (
                <label key={o.id} className="swatch" title={o.name}>
                  <input type="radio" name={`pdp-${g.kind}`} value={o.id} checked={g.value === o.id} onChange={() => choose({ [g.kind]: o.id } as Finish)} data-testid={`swatch-${g.kind}-${o.id}`} />
                  <span className="swatch-dot" style={{ background: o.bg }} aria-hidden="true" />
                  <span className="sr-only">{o.name}</span>
                </label>
              ))}
            </div>
            {!p.parts && g.value && (
              <button
                type="button"
                className="text-btn"
                aria-pressed={list.samples.some((x) => x.kind === g.kind && x.id === g.value)}
                onClick={() => sample(g.kind, g.value!, g.options.find((o) => o.id === g.value)!.name)}
                data-testid={`sample-${g.kind}`}
              >
                {list.samples.some((x) => x.kind === g.kind && x.id === g.value) ? (
                  <>
                    <IconCheck /> {dp.sampleIn(g.options.find((o) => o.id === g.value)!.name)}
                  </>
                ) : (
                  <>
                    <IconPlus /> {dp.sample(g.options.find((o) => o.id === g.value)!.name)}
                  </>
                )}
              </button>
            )}
          </fieldset>
        ))}
        {groups.length > 0 && <p className="illus">{dp.shownIn(finishLabel(p, p.defaults, locale))}</p>}

        <div className="pdp-actions">
          <button type="button" className={`btn ${inList ? "" : "btn-solid"}`} aria-pressed={inList} onClick={toggleList} data-testid="add-shortlist">
            {inList ? <IconCheck /> : <IconBag />} {inList ? dp.inShortlist : dp.addShortlist}
          </button>
          <Link className="btn btn-clay" href={`${href(locale, "planner")}?${plannerQuery(p, finish)}`} data-testid="plan-link">
            {dp.plan}
          </Link>
        </div>
        <p className="illus">{dp.planNote}</p>
        <p className="toast" role="status" data-testid="pdp-toast">
          {msg}
        </p>

        {dims && (
          <dl className="spec" data-testid="dims">
            <div>
              <dt>{dp.width}</dt>
              <dd>
                <bdi dir="ltr">{fmtNum(locale, dims.w)}</bdi> {t(locale).cm}
              </dd>
            </div>
            <div>
              <dt>{dp.depth}</dt>
              <dd>
                <bdi dir="ltr">{fmtNum(locale, dims.d)}</bdi> {t(locale).cm}
              </dd>
            </div>
            <div>
              <dt>{dp.height}</dt>
              <dd>
                <bdi dir="ltr">{fmtNum(locale, dims.h)}</bdi> {t(locale).cm}
              </dd>
            </div>
          </dl>
        )}
        {dims && <p className="illus">{dp.dimsNote}</p>}

        <div className="pdp-copy">
          {p.body.map((b, i) => (
            <p key={i}>{b[locale]}</p>
          ))}
          <h2>{dp.details}</h2>
          <ul>
            {p.details.map((x) => (
              <li key={x.en}>{x[locale]}</li>
            ))}
          </ul>
        </div>
        <p className="note">{dp.pricing}</p>
        <Link className="text-link" href={href(locale, "contact")}>
          {dp.inquire}
        </Link>
      </div>
    </div>
  );
}
