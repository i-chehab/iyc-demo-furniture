"use client";

import { useState } from "react";
import { FABRICS, ITEM_IDS, LAYOUTS, LIGHTS, RUGS, WOODS, byId, type Locale } from "@/lib/catalog";
import { fmtNum, t } from "@/lib/i18n";
import { presetOf, referenceCode } from "@/lib/state";
import { shareUrl, useStore } from "@/lib/store";
import { IconCopy, IconExternal, IconLink } from "./Icons";

export function Inquiry({ locale }: { locale: Locale }) {
  const d = t(locale);
  const c = useStore((s) => s.config);
  const [msg, setMsg] = useState("");
  const p = presetOf(c);
  const fabric = byId(FABRICS, c.fabric);
  const wood = byId(WOODS, c.wood);
  const rug = byId(RUGS, c.rug);
  const rows: [string, string, string?][] = [
    [d.inquiry.room, p.name[locale], `${fmtNum(locale, p.room.w)} × ${fmtNum(locale, p.room.d)} ${d.cm}`],
    [d.inquiry.sofa, `${d.items.sofa} — ${byId(LAYOUTS, c.layout).name[locale]}`],
    [d.inquiry.fabric, fabric.name[locale], fabric.code],
    [d.inquiry.wood, wood.name[locale], wood.code],
    [d.inquiry.rug, rug.name[locale], rug.code],
    [d.inquiry.light, byId(LIGHTS, c.light).name[locale]],
  ];
  const ref = referenceCode(c);

  const text = () =>
    [
      `${d.brand.sub} ${d.brand.name} — ${d.inquiry.eyebrow}`,
      `${d.inquiry.ref}: ${ref}`,
      ...rows.map(([k, v, s]) => `${k}: ${v}${s ? ` (${s})` : ""}`),
      `${d.inquiry.placements}:`,
      ...ITEM_IDS.map((id) => `  ${d.items[id]}: x ${c.items[id].x}, z ${c.items[id].z} ${d.cm}, ${c.items[id].r}°`),
      d.cfg.illustrative,
      shareUrl(locale),
      d.disclosure.text,
    ].join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setMsg(d.inquiry.copied);
    } catch {
      setMsg(text());
    }
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl(locale));
      setMsg(d.cfg.shared);
    } catch {
      setMsg(shareUrl(locale));
    }
  };

  return (
    <section id="inquiry" className="section inquiry" aria-labelledby="inq-title">
      <div className="wrap inq-grid">
        <div>
          <p className="eyebrow">{d.inquiry.eyebrow}</p>
          <h2 id="inq-title" className="display">
            {d.inquiry.title}
          </h2>
          <p className="lede">{d.inquiry.intro}</p>
        </div>
        <div className="summary" data-testid="summary">
          <dl>
            <dt>{d.inquiry.ref}</dt>
            <dd className="ref" data-testid="ref">
              {ref}
            </dd>
            {rows.map(([k, v, s]) => (
              <div key={k} style={{ display: "contents" }}>
                <dt>{k}</dt>
                <dd>
                  {v}
                  {s && <small dir="ltr">{s}</small>}
                </dd>
              </div>
            ))}
            <dt>{d.inquiry.placements}</dt>
            <dd>
              <ul>
                {ITEM_IDS.map((id) => (
                  <li key={id}>
                    {d.items[id]}: <span dir="ltr">{fmtNum(locale, c.items[id].x)}, {fmtNum(locale, c.items[id].z)}</span> {d.cm} · {fmtNum(locale, c.items[id].r)}°
                  </li>
                ))}
              </ul>
            </dd>
          </dl>
          <p className="illus">{d.cfg.illustrative}</p>
          <div className="summary-actions">
            <button type="button" className="btn btn-sm" onClick={copy} data-testid="copy-summary">
              <IconCopy /> {d.inquiry.copy}
            </button>
            <button type="button" className="btn btn-sm" onClick={copyLink}>
              <IconLink /> {d.cfg.share}
            </button>
            <a className="btn btn-clay" href="https://iyc.global/" target="_blank" rel="noopener noreferrer" data-testid="cta">
              {d.inquiry.cta} <IconExternal />
            </a>
          </div>
          <p className="illus">{d.inquiry.ctaNote}</p>
          <p className="toast" role="status" style={{ padding: 0, margin: "8px 0 0", whiteSpace: "pre-wrap" }}>
            {msg}
          </p>
        </div>
      </div>
    </section>
  );
}
