"use client";

import { FABRICS, LIGHTS, RUGS, WOODS, byId, type ItemId, type Locale } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { halfExtents, presetOf, type Config } from "@/lib/state";

/**
 * No-WebGL fallback: a drawn elevation generated from the same configuration
 * (materials, preset, positions, lighting). Pieces are clickable to select.
 */
export function FallbackRoom({ config, selected, locale, onSelect }: { config: Config; selected: ItemId; locale: Locale; onSelect: (id: ItemId) => void }) {
  const d = t(locale);
  const p = presetOf(config);
  const W = p.room.w;
  const D = p.room.d;
  const H = p.room.h;
  const floorH = D * 0.32;
  const fabric = byId(FABRICS, config.fabric).color;
  const wood = byId(WOODS, config.wood).color;
  const rug = byId(RUGS, config.rug);
  const evening = config.light === "evening";
  const golden = config.light === "golden";
  const floorCol = p.floor === "oak-plank" ? "#c9a47a" : p.floor === "terrazzo" ? "#e2dcd1" : "#d6cab6";
  const ink = "#211b16";
  void LIGHTS;

  // perspective helpers
  const sc = (z: number) => 0.78 + 0.22 * (z / D);
  const sx = (x: number, z: number) => W / 2 + (x - W / 2) * sc(z);
  const sy = (z: number) => H + (z / D) * floorH;

  const order: ItemId[] = (["rug", "sofa", "table", "chair", "lamp"] as ItemId[]).sort((a, b) =>
    a === "rug" ? -1 : b === "rug" ? 1 : config.items[a].z - config.items[b].z,
  );

  const piece = (id: ItemId) => {
    const it = config.items[id];
    const s = sc(it.z);
    const cx = sx(it.x, it.z);
    const base = sy(it.z);
    const { hx, hz } = halfExtents(id, config.layout, it.r);
    const w = hx * 2 * s;
    const sel = id === selected;
    const common = {
      key: id,
      "data-item": id,
      onClick: () => onSelect(id),
      style: { cursor: "pointer" },
      role: "button" as const,
      tabIndex: -1,
      "aria-label": d.items[id],
    };
    const selStroke = sel ? { stroke: "#9a4a2c", strokeWidth: 3 } : { stroke: ink, strokeWidth: 1.2 };
    switch (id) {
      case "rug": {
        const z0 = it.z - hz;
        const z1 = it.z + hz;
        const pts = [
          [sx(it.x - hx, z0), sy(z0)],
          [sx(it.x + hx, z0), sy(z0)],
          [sx(it.x + hx, z1), sy(z1)],
          [sx(it.x - hx, z1), sy(z1)],
        ];
        return (
          <g {...common}>
            <polygon points={pts.map((q) => q.join(",")).join(" ")} fill={rug.field} {...selStroke} />
          </g>
        );
      }
      case "sofa": {
        const h = 78 * s;
        const x0 = cx - w / 2;
        return (
          <g {...common}>
            <ellipse cx={cx} cy={base} rx={w / 2 + 6} ry={6 * s} fill="rgba(30,20,12,.25)" />
            <rect x={x0 + 7 * s} y={base - 8 * s} width={w - 14 * s} height={8 * s} fill={wood} />
            <rect x={x0} y={base - 30 * s} width={w} height={22 * s} rx={3 * s} fill={fabric} {...selStroke} />
            <rect x={x0 + 16 * s} y={base - h} width={w - 32 * s} height={h - 40 * s} rx={7 * s} fill={fabric} stroke={ink} strokeWidth={0.8} />
            <rect x={x0 + 16 * s} y={base - 44 * s} width={w - 32 * s} height={15 * s} rx={5 * s} fill={fabric} stroke={ink} strokeWidth={0.8} />
            <rect x={x0} y={base - 60 * s} width={16 * s} height={52 * s} rx={4 * s} fill={fabric} {...selStroke} />
            <rect x={x0 + w - 16 * s} y={base - 60 * s} width={16 * s} height={52 * s} rx={4 * s} fill={fabric} {...selStroke} />
          </g>
        );
      }
      case "table": {
        return (
          <g {...common}>
            <ellipse cx={cx} cy={base} rx={w / 2} ry={5 * s} fill="rgba(30,20,12,.22)" />
            <rect x={cx - w / 2 + 14 * s} y={base - 30 * s} width={6 * s} height={30 * s} fill={wood} />
            <rect x={cx + w / 2 - 20 * s} y={base - 30 * s} width={6 * s} height={30 * s} fill={wood} />
            <rect x={cx - w / 2} y={base - 35 * s} width={w} height={5 * s} rx={2 * s} fill={wood} {...selStroke} />
            <ellipse cx={cx + 20 * s} cy={base - 47 * s} rx={8 * s} ry={12 * s} fill="#d9d0c2" stroke={ink} strokeWidth={0.6} />
          </g>
        );
      }
      case "chair": {
        return (
          <g {...common}>
            <ellipse cx={cx} cy={base} rx={w / 2} ry={5 * s} fill="rgba(30,20,12,.22)" />
            <rect x={cx - w / 2} y={base - 56 * s} width={5 * s} height={56 * s} rx={2 * s} fill={wood} {...selStroke} />
            <rect x={cx + w / 2 - 5 * s} y={base - 56 * s} width={5 * s} height={56 * s} rx={2 * s} fill={wood} {...selStroke} />
            <rect x={cx - w / 2 + 5 * s} y={base - 72 * s} width={w - 10 * s} height={40 * s} rx={6 * s} fill={fabric} stroke={ink} strokeWidth={0.8} />
            <rect x={cx - w / 2 + 5 * s} y={base - 34 * s} width={w - 10 * s} height={13 * s} rx={5 * s} fill={fabric} stroke={ink} strokeWidth={0.8} />
          </g>
        );
      }
      case "lamp": {
        return (
          <g {...common}>
            {(evening || golden) && <circle cx={cx} cy={base - 140 * s} r={70 * s} fill="url(#lampGlow)" />}
            <ellipse cx={cx} cy={base} rx={16 * s} ry={3 * s} fill={wood} />
            <rect x={cx - 1 * s} y={base - 128 * s} width={2 * s} height={126 * s} fill="#a98a5a" />
            <path
              d={`M${cx - 19 * s} ${base - 155 * s} L${cx + 19 * s} ${base - 155 * s} L${cx + 22 * s} ${base - 125 * s} L${cx - 22 * s} ${base - 125 * s} Z`}
              fill={evening ? "#ffe2b5" : "#efe6d6"}
              {...selStroke}
            />
          </g>
        );
      }
    }
  };

  return (
    <svg className="fallback-svg" viewBox={`-20 -10 ${W + 40} ${H + floorH + 20}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${d.cfg.fallbackTitle} — ${p.name[locale]}`} data-testid="fallback-svg">
      <defs>
        <radialGradient id="lampGlow">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity={evening ? 0.75 : 0.35} />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="shaft" x1="0" x2="1">
          <stop offset="0" stopColor="#fff6e4" stopOpacity={evening ? 0 : 0.55} />
          <stop offset="1" stopColor="#fff6e4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="shaftR" x1="1" x2="0">
          <stop offset="0" stopColor="#fff6e4" stopOpacity={evening ? 0 : 0.55} />
          <stop offset="1" stopColor="#fff6e4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={-20} y={-10} width={W + 40} height={H + floorH + 20} fill={evening ? "#5a4f48" : "#d9d0c3"} />
      <rect x={0} y={0} width={W} height={H} fill={p.wall} opacity={evening ? 0.6 : 1} />
      <polygon points={`0,${H} ${W},${H} ${W + 20},${H + floorH} ${-20},${H + floorH}`} fill={floorCol} opacity={evening ? 0.65 : 1} />
      {p.windows
        .filter((w) => w.wall === "back")
        .map((w, i) => (
          <rect key={i} x={w.offset - w.width / 2} y={H - w.sill - w.height} width={w.width} height={w.height} fill={evening ? "#4a5677" : "#fbf6ee"} stroke="#3b3129" strokeWidth={4} />
        ))}
      {p.niches.map((n, i) => (
        <path key={i} d={`M${n.offset - n.width / 2} ${H - 45} V${H - 45 - n.height + n.width / 2} A${n.width / 2} ${n.width / 2} 0 0 1 ${n.offset + n.width / 2} ${H - 45 - n.height + n.width / 2} V${H - 45} Z`} fill="rgba(60,40,25,.12)" />
      ))}
      {p.windows
        .filter((w) => w.wall !== "back")
        .map((w, i) => (
          <polygon
            key={i}
            points={w.wall === "left" ? `0,${H - 230} 0,${H} ${W * 0.45},${H + floorH * 0.7} ${W * 0.25},${H - 40}` : `${W},${H - 230} ${W},${H} ${W * 0.55},${H + floorH * 0.7} ${W * 0.75},${H - 40}`}
            fill={w.wall === "right" ? "url(#shaftR)" : "url(#shaft)"}
          />
        ))}
      {order.map(piece)}
    </svg>
  );
}
