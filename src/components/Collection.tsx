"use client";

import { FABRICS, LAYOUTS, PRODUCTS, RUGS, WOODS, byId, footprint, type ItemId, type Locale } from "@/lib/catalog";
import { fmtNum, t } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import type { Config } from "@/lib/state";

const LINE = "#e8dccb";
const DIM = "#d9a27f";

/** Front-elevation line drawing with overall width and height dimensions. */
function Drawing({ id, c, locale }: { id: ItemId; c: Config; locale: Locale }) {
  const f = footprint(id, c.layout);
  const W = f.w;
  const H = f.h;
  const pad = 34;
  const vbW = Math.max(W, 120) + pad * 2 + 34; // room on the right for the height dimension
  const vbH = H + pad * 2;
  const x0 = (vbW - 34 - W) / 2;
  const y0 = pad;
  const yb = y0 + H; // floor line
  const fabric = byId(FABRICS, c.fabric).color;
  const wood = byId(WOODS, c.wood).color;
  const s = { fill: "none", stroke: LINE, strokeWidth: 1.2 } as const;
  let body: React.ReactNode = null;
  switch (id) {
    case "sofa": {
      const seats = c.layout === "2" ? 2 : 3;
      body = (
        <>
          <rect x={x0 + 7} y={yb - 8} width={W - 14} height={8} fill={wood} opacity={0.9} />
          <rect x={x0} y={yb - 28} width={W} height={20} rx={3} {...s} fill={fabric} fillOpacity={0.35} />
          {Array.from({ length: seats }).map((_, i) => (
            <g key={i}>
              <rect x={x0 + 16 + 84 * i + 1} y={yb - 43} width={82} height={15} rx={5} {...s} />
              <rect x={x0 + 16 + 84 * i + 2} y={yb - 78} width={80} height={36} rx={7} {...s} />
            </g>
          ))}
          <rect x={x0} y={yb - 60} width={16} height={52} rx={4} {...s} />
          <rect x={x0 + W - 16} y={yb - 60} width={16} height={52} rx={4} {...s} />
        </>
      );
      break;
    }
    case "table":
      body = (
        <>
          <rect x={x0} y={yb - 34} width={W} height={4.5} rx={2} {...s} fill={wood} fillOpacity={0.6} />
          <rect x={x0 + 13} y={yb - 30} width={6} height={30} {...s} />
          <rect x={x0 + W - 19} y={yb - 30} width={6} height={30} {...s} />
          <rect x={x0 + 19} y={yb - 11} width={W - 38} height={5} {...s} />
        </>
      );
      break;
    case "chair":
      body = (
        <>
          <rect x={x0} y={yb - 58} width={4.5} height={58} rx={2} {...s} fill={wood} fillOpacity={0.6} />
          <rect x={x0 + W - 4.5} y={yb - 58} width={4.5} height={58} rx={2} {...s} fill={wood} fillOpacity={0.6} />
          <rect x={x0 + 5} y={yb - 72} width={W - 10} height={42} rx={6} {...s} fill={fabric} fillOpacity={0.3} />
          <rect x={x0 + 5} y={yb - 34} width={W - 10} height={13} rx={5} {...s} />
        </>
      );
      break;
    case "rug": {
      const r = byId(RUGS, c.rug);
      // plan view for the rug (it is flat)
      const d = f.d;
      return (
        <svg viewBox={`0 0 ${W + pad * 2} ${d + pad * 2}`} role="img" aria-label={`${fmtNum(locale, W)} × ${fmtNum(locale, d)}`}>
          <rect x={pad} y={pad} width={W} height={d} fill={r.field} stroke={LINE} />
          <rect x={pad + 10} y={pad + 10} width={W - 20} height={d - 20} fill="none" stroke={r.border} strokeWidth={4} />
          <path d={`M${pad} ${pad - 14}H${pad + W} M${pad} ${pad - 20}v12 M${pad + W} ${pad - 20}v12`} stroke={DIM} strokeWidth={1} />
          <text x={pad + W / 2} y={pad - 20} fill={DIM} fontSize={14} textAnchor="middle">
            {fmtNum(locale, W)}
          </text>
          <path d={`M${pad + W + 14} ${pad}V${pad + d} M${pad + W + 8} ${pad}h12 M${pad + W + 8} ${pad + d}h12`} stroke={DIM} strokeWidth={1} />
          <text x={pad + W + 22} y={pad + d / 2} fill={DIM} fontSize={14} textAnchor="middle" transform={`rotate(90 ${pad + W + 22} ${pad + d / 2})`}>
            {fmtNum(locale, d)}
          </text>
        </svg>
      );
    }
    case "lamp":
      body = (
        <>
          <ellipse cx={x0 + W / 2} cy={yb - 1.8} rx={16} ry={1.8} {...s} fill={wood} fillOpacity={0.6} />
          <path d={`M${x0 + W / 2} ${yb - 3.6}V${yb - 125}`} {...s} />
          <path d={`M${x0 + W / 2 - 19} ${y0 + 3} H${x0 + W / 2 + 19} L${x0 + W / 2 + 22} ${y0 + 33} H${x0 + W / 2 - 22} Z`} {...s} fill="#efe6d6" fillOpacity={0.25} />
        </>
      );
      break;
  }
  return (
    <svg viewBox={`0 0 ${vbW} ${vbH}`} role="img" aria-label={`${fmtNum(locale, W)} × ${fmtNum(locale, f.d)} × ${fmtNum(locale, H)}`}>
      <path d={`M${x0 - 20} ${yb}H${x0 + W + 20}`} stroke={LINE} strokeWidth={0.6} opacity={0.5} />
      {body}
      <path d={`M${x0} ${y0 - 14}H${x0 + W} M${x0} ${y0 - 20}v12 M${x0 + W} ${y0 - 20}v12`} stroke={DIM} strokeWidth={1} />
      <text x={x0 + W / 2} y={y0 - 20} fill={DIM} fontSize={id === "sofa" ? 14 : 11} textAnchor="middle">
        {fmtNum(locale, W)}
      </text>
      <path d={`M${x0 + W + 14} ${y0}V${yb} M${x0 + W + 8} ${y0}h12 M${x0 + W + 8} ${yb}h12`} stroke={DIM} strokeWidth={1} />
      <text x={x0 + W + 24} y={(y0 + yb) / 2 + 4} fill={DIM} fontSize={id === "sofa" ? 14 : 11} textAnchor="start">
        {fmtNum(locale, H)}
      </text>
    </svg>
  );
}

export function Collection({ locale }: { locale: Locale }) {
  const d = t(locale);
  const config = useStore((s) => s.config);
  const finish = (id: ItemId) => {
    const fab = byId(FABRICS, config.fabric).name[locale];
    const wd = byId(WOODS, config.wood).name[locale];
    switch (id) {
      case "sofa":
        return `${byId(LAYOUTS, config.layout).name[locale]} · ${fab} · ${wd}`;
      case "chair":
        return `${fab} · ${wd}`;
      case "table":
      case "lamp":
        return wd;
      case "rug":
        return byId(RUGS, config.rug).name[locale];
    }
  };
  return (
    <section id="collection" className="section collection" aria-labelledby="col-title">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow">{d.collection.eyebrow}</p>
            <h2 id="col-title" className="display">
              {d.collection.title}
            </h2>
          </div>
          <p className="lede">{d.collection.intro}</p>
        </div>
        <div className="products">
          {PRODUCTS.map((p) => {
            const f = footprint(p.id, config.layout);
            return (
              <article key={p.id} className={`product${p.id === "sofa" ? " feature" : ""}`} data-testid={`product-${p.id}`}>
                <div className="drawing">
                  <Drawing id={p.id} c={config} locale={locale} />
                </div>
                <div>
                  <span className="kind">{p.kind[locale]}</span>
                  <h3>{p.name[locale]}</h3>
                </div>
                <p>{p.body[locale]}</p>
                <ul>
                  {p.details.map((x) => (
                    <li key={x.en}>{x[locale]}</li>
                  ))}
                </ul>
                <dl>
                  <dt>{d.collection.dims}</dt>
                  <dd>
                    <bdi dir="ltr">
                      {fmtNum(locale, f.w)} × {fmtNum(locale, f.d)} × {fmtNum(locale, f.h)}
                    </bdi>{" "}
                    {d.cm}
                  </dd>
                  <dt>{d.collection.finish}</dt>
                  <dd>{finish(p.id)}</dd>
                </dl>
              </article>
            );
          })}
        </div>
        <p className="note muted">
          {d.cfg.illustrative} {d.collection.noStock}
        </p>
      </div>
    </section>
  );
}
