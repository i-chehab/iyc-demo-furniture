"use client";

import { ITEM_IDS, type Locale } from "@/lib/catalog";
import { fmtNum, t } from "@/lib/i18n";
import { halfExtents, presetOf } from "@/lib/state";
import { store, useStore } from "@/lib/store";
import { footprint } from "@/lib/catalog";
import { PlanView } from "./PlanView";

export function PlanSection({ locale }: { locale: Locale }) {
  const d = t(locale);
  const config = useStore((s) => s.config);
  const selected = useStore((s) => s.selected);
  const p = presetOf(config);
  const n = (v: number) => fmtNum(locale, v);
  const sofa = config.items.sofa;
  const sofaExt = halfExtents("sofa", config.layout, sofa.r);
  const tbl = config.items.table;
  const tblExt = halfExtents("table", config.layout, tbl.r);
  // clear distance between the sofa's front edge and the table's back edge (illustrative)
  const sofaTable = Math.max(0, Math.round(tbl.z - tblExt.hz - (sofa.z + sofaExt.hz)));

  return (
    <section id="plan" className="section" aria-labelledby="plan-title">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow">{d.plan.eyebrow}</p>
            <h2 id="plan-title" className="display">
              {d.plan.title}
            </h2>
          </div>
          <p className="lede">{d.plan.intro}</p>
        </div>
        <div className="plan-layout">
          <div className="plan-sheet">
            <PlanView config={config} selected={selected} locale={locale} variant="full" idPrefix="full" onAnnounce={(m) => store.announce(m)} />
          </div>
          <div>
            <ul className="room-dims" aria-label={`${d.plan.room}: ${p.name[locale]}`}>
              <li>
                <b>{n(p.room.w)}</b>
                <span>
                  {d.plan.width} ({d.cm})
                </span>
              </li>
              <li>
                <b>{n(p.room.d)}</b>
                <span>
                  {d.plan.depth} ({d.cm})
                </span>
              </li>
              <li>
                <b>{n(p.room.h)}</b>
                <span>
                  {d.plan.height} ({d.cm})
                </span>
              </li>
              <li>
                <b>{n(sofaTable)}</b>
                <span>
                  {locale === "en" ? "sofa ↔ table gap" : "المسافة بين الكنبة والطاولة"} ({d.cm})
                </span>
              </li>
            </ul>
            <div className="schedule-wrap">
              <table className="schedule" data-testid="schedule">
                <caption>
                  {d.plan.schedule} — {p.name[locale]}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{d.plan.piece}</th>
                    <th scope="col">{d.plan.footprint}</th>
                    <th scope="col">{d.plan.pos}</th>
                    <th scope="col">{d.plan.rot}</th>
                  </tr>
                </thead>
                <tbody>
                  {ITEM_IDS.map((id) => {
                    const f = footprint(id, config.layout);
                    const it = config.items[id];
                    return (
                      <tr key={id} className={id === selected ? "is-sel" : undefined} data-item={id}>
                        <th scope="row">
                          <button type="button" className="linkish" onClick={() => store.select(id)} style={{ all: "unset", cursor: "pointer", fontWeight: 600, textDecoration: id === selected ? "underline" : "none" }}>
                            {d.items[id]}
                          </button>
                        </th>
                        <td className="num" dir="ltr">
                          {n(f.w)} × {n(f.d)} × {n(f.h)}
                        </td>
                        <td className="num" dir="ltr">
                          {n(it.x)}, {n(it.z)}
                        </td>
                        <td className="num">{n(it.r)}°</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="illus">{d.plan.legend}</p>
            <p className="illus">{d.cfg.illustrative}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
