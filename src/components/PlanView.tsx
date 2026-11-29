"use client";

import { useRef, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { CHAISE_DEPTH, FABRICS, ITEM_IDS, RUGS, SOFA_ARM_W, SOFA_DEPTH, SOFA_SEAT_W, WOODS, byId, footprint, type ItemId, type Locale } from "@/lib/catalog";
import { fmtNum, t } from "@/lib/i18n";
import { ROTATE_STEP, STEP_CM, STEP_LARGE_CM, halfExtents, presetOf, type Config } from "@/lib/state";
import { store } from "@/lib/store";

const T = 20; // wall thickness in plan (cm)

function SofaTop({ c, fabric }: { c: Config; fabric: string }) {
  const f = footprint("sofa", c.layout);
  const W = f.w;
  const D = f.d;
  const corner = c.layout === "corner";
  const seats = c.layout === "2" ? 2 : 3;
  const x0 = -W / 2;
  const z0 = -D / 2;
  const runD = SOFA_DEPTH;
  const stroke = "#211b16";
  const outline = corner
    ? `M${x0 + 4} ${z0} H${-x0 - 4} Q${-x0} ${z0} ${-x0} ${z0 + 4} V${-z0 - 4} Q${-x0} ${-z0} ${-x0 - 4} ${-z0} H${-x0 - SOFA_ARM_W - SOFA_SEAT_W + 4} Q${-x0 - SOFA_ARM_W - SOFA_SEAT_W} ${-z0} ${-x0 - SOFA_ARM_W - SOFA_SEAT_W} ${-z0 - 4} V${z0 + runD} H${x0 + 4} Q${x0} ${z0 + runD} ${x0} ${z0 + runD - 4} V${z0 + 4} Q${x0} ${z0} ${x0 + 4} ${z0} Z`
    : `M${x0 + 4} ${z0} H${-x0 - 4} Q${-x0} ${z0} ${-x0} ${z0 + 4} V${-z0 - 4} Q${-x0} ${-z0} ${-x0 - 4} ${-z0} H${x0 + 4} Q${x0} ${-z0} ${x0} ${-z0 - 4} V${z0 + 4} Q${x0} ${z0} ${x0 + 4} ${z0} Z`;
  const lines: string[] = [];
  // arms
  lines.push(`M${x0 + SOFA_ARM_W} ${z0 + 16} V${z0 + runD}`);
  lines.push(`M${-x0 - SOFA_ARM_W} ${z0 + 16} V${corner ? -z0 : z0 + runD}`);
  // back
  lines.push(`M${x0 + SOFA_ARM_W} ${z0 + 16} H${-x0 - SOFA_ARM_W}`);
  lines.push(`M${x0 + SOFA_ARM_W} ${z0 + 36} H${-x0 - SOFA_ARM_W}`);
  for (let i = 1; i < seats; i++) {
    const x = x0 + SOFA_ARM_W + SOFA_SEAT_W * i;
    lines.push(`M${x} ${z0 + 16} V${corner && i === seats - 1 ? z0 + runD : z0 + runD}`);
  }
  void CHAISE_DEPTH;
  return (
    <>
      <path d={outline} fill={fabric} stroke={stroke} strokeWidth={1.4} />
      <path d={lines.join(" ")} fill="none" stroke={stroke} strokeWidth={0.8} opacity={0.7} />
    </>
  );
}

function PieceShape({ id, c }: { id: ItemId; c: Config }) {
  const fabric = byId(FABRICS, c.fabric).color;
  const wood = byId(WOODS, c.wood).color;
  const f = footprint(id, c.layout);
  const stroke = "#211b16";
  switch (id) {
    case "sofa":
      return <SofaTop c={c} fabric={fabric} />;
    case "table":
      return (
        <>
          <rect x={-f.w / 2} y={-f.d / 2} width={f.w} height={f.d} rx={9} fill={wood} stroke={stroke} strokeWidth={1.4} />
          <path d={`M${-f.w / 2 + 13} ${-f.d / 2 + 8} V${f.d / 2 - 8} M${f.w / 2 - 13} ${-f.d / 2 + 8} V${f.d / 2 - 8}`} stroke="#f8f4ee" strokeWidth={0.8} strokeDasharray="3 3" opacity={0.8} />
        </>
      );
    case "chair":
      return (
        <>
          <rect x={-f.w / 2} y={-f.d / 2} width={f.w} height={f.d} rx={5} fill={fabric} stroke={stroke} strokeWidth={1.4} />
          <rect x={-f.w / 2} y={-f.d / 2} width={4.5} height={f.d} fill={wood} stroke={stroke} strokeWidth={0.8} />
          <rect x={f.w / 2 - 4.5} y={-f.d / 2} width={4.5} height={f.d} fill={wood} stroke={stroke} strokeWidth={0.8} />
          <path d={`M${-f.w / 2 + 4.5} ${-f.d / 2 + 18} H${f.w / 2 - 4.5}`} stroke={stroke} strokeWidth={0.8} opacity={0.7} />
        </>
      );
    case "rug": {
      const r = byId(RUGS, c.rug);
      return (
        <>
          <rect x={-f.w / 2} y={-f.d / 2} width={f.w} height={f.d} fill={r.field} stroke={stroke} strokeWidth={0.8} />
          <rect x={-f.w / 2 + 8} y={-f.d / 2 + 8} width={f.w - 16} height={f.d - 16} fill="none" stroke={r.border} strokeWidth={3} />
        </>
      );
    }
    case "lamp":
      return (
        <>
          <circle r={22} fill="#efe6d6" stroke={stroke} strokeWidth={1.2} />
          <circle r={16} fill={wood} stroke={stroke} strokeWidth={0.6} opacity={0.9} />
          <circle r={2.5} fill="#a98a5a" />
        </>
      );
  }
}

export function PlanView({
  config,
  selected,
  locale,
  variant,
  onAnnounce,
  idPrefix,
}: {
  config: Config;
  selected: ItemId;
  locale: Locale;
  variant: "mini" | "full";
  onAnnounce?: (msg: string) => void;
  idPrefix: string;
}) {
  const d = t(locale);
  const p = presetOf(config);
  const W = p.room.w;
  const D = p.room.d;
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: ItemId; ox: number; oz: number; pid: number } | null>(null);
  const full = variant === "full";
  const pad = full ? 70 : 26;

  const toRoom = (e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, z: 0 };
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = svg.getScreenCTM();
    if (!m) return { x: 0, z: 0 };
    const r = pt.matrixTransform(m.inverse());
    return { x: r.x, z: r.y };
  };

  const announcePos = (id: ItemId) => {
    const s = store.get().config.items[id];
    onAnnounce?.(d.cfg.moved(d.items[id], fmtNum(locale, s.x), fmtNum(locale, s.z), fmtNum(locale, s.r)));
  };

  const onKey = (id: ItemId) => (e: KeyboardEvent<SVGGElement>) => {
    const step = e.shiftKey ? STEP_LARGE_CM : STEP_CM;
    let dx = 0;
    let dz = 0;
    let dr = 0;
    switch (e.key) {
      case "ArrowLeft":
        dx = -step;
        break;
      case "ArrowRight":
        dx = step;
        break;
      case "ArrowUp":
        dz = -step;
        break;
      case "ArrowDown":
        dz = step;
        break;
      case "r":
      case "R":
        dr = e.shiftKey ? -ROTATE_STEP : ROTATE_STEP;
        break;
      case "Enter":
      case " ":
        store.select(id);
        onAnnounce?.(d.cfg.selected(d.items[id]));
        e.preventDefault();
        return;
      default:
        return;
    }
    e.preventDefault();
    store.select(id);
    const { blocked } = store.moveItem(id, dx, dz, dr);
    if (blocked) onAnnounce?.(d.cfg.blocked(d.items[id]));
    else announcePos(id);
  };

  const onDown = (id: ItemId) => (e: RPointerEvent<SVGGElement>) => {
    if (e.button !== 0) return;
    store.select(id);
    const r = toRoom(e);
    const it = store.get().config.items[id];
    drag.current = { id, ox: it.x - r.x, oz: it.z - r.z, pid: e.pointerId };
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    e.preventDefault();
  };
  const onMove = (e: RPointerEvent<SVGGElement>) => {
    const g = drag.current;
    if (!g || g.pid !== e.pointerId) return;
    const r = toRoom(e);
    store.placeItem(g.id, r.x + g.ox, r.z + g.oz);
  };
  const onUp = (e: RPointerEvent<SVGGElement>) => {
    const g = drag.current;
    if (!g || g.pid !== e.pointerId) return;
    drag.current = null;
    announcePos(g.id);
  };

  const floorPattern = `${idPrefix}-floor`;
  const sel = config.items[selected];
  const ext = halfExtents(selected, config.layout, sel.r);
  const order: ItemId[] = ["rug", ...ITEM_IDS.filter((i) => i !== "rug")];

  const windowMarks = p.windows.map((w, i) => {
    const len = w.width;
    if (w.wall === "back") return <rect key={i} x={w.offset - len / 2} y={-T} width={len} height={T} fill="#f8f4ee" stroke="#211b16" strokeWidth={0.8} />;
    const z = w.offset - len / 2;
    const x = w.wall === "left" ? -T : W;
    return <rect key={i} x={x} y={z} width={T} height={len} fill="#f8f4ee" stroke="#211b16" strokeWidth={0.8} />;
  });
  const windowLines = p.windows.map((w, i) => {
    const len = w.width;
    if (w.wall === "back") return <path key={i} d={`M${w.offset - len / 2} ${-T / 2} h${len}`} stroke="#211b16" strokeWidth={0.8} />;
    const x = w.wall === "left" ? -T / 2 : W + T / 2;
    return <path key={i} d={`M${x} ${w.offset - len / 2} v${len}`} stroke="#211b16" strokeWidth={0.8} />;
  });

  const label = full ? d.plan.title : d.cfg.planLabel;

  return (
    <svg
      ref={svgRef}
      className="plan-svg"
      viewBox={`${-T - pad} ${-T - pad} ${W + 2 * T + pad * 2} ${D + 2 * T + pad * 2}`}
      role="group"
      aria-label={label}
      data-testid={`plan-${variant}`}
    >
      <defs>
        <pattern id={floorPattern} width={p.floor === "limestone" ? 50 : 20} height={p.floor === "limestone" ? 50 : 100} patternUnits="userSpaceOnUse">
          {p.floor === "terrazzo" ? (
            <>
              <circle cx={4} cy={14} r={1.2} fill="#b9ab98" />
              <circle cx={14} cy={60} r={1.6} fill="#8f8476" />
              <circle cx={9} cy={84} r={1} fill="#c79f84" />
            </>
          ) : (
            <path d={p.floor === "limestone" ? "M0 0H50M0 0V50" : "M0 0V100M0 0H20"} stroke="#cfc3b2" strokeWidth={0.8} fill="none" />
          )}
        </pattern>
      </defs>
      {/* floor */}
      <rect x={0} y={0} width={W} height={D} fill="#f3ede4" />
      <rect x={0} y={0} width={W} height={D} fill={`url(#${floorPattern})`} />
      {/* walls (poché) */}
      <path d={`M${-T} ${-T}H${W + T}V${D + T}H${-T}Z M0 0V${D}H${W}V0Z`} fill="#3a2d23" fillRule="evenodd" />
      {p.niches.map((n, i) => (
        <rect key={i} x={n.offset - n.width / 2} y={-T + 4} width={n.width} height={T - 4} fill="#e9dfd0" />
      ))}
      {windowMarks}
      {windowLines}

      {full && (
        <g fontSize={13} fill="#5a4e44" fontFamily="inherit">
          {/* overall width */}
          <path d={`M0 ${-T - 30}H${W} M0 ${-T - 38}v16 M${W} ${-T - 38}v16`} stroke="#5a4e44" strokeWidth={0.8} />
          <text x={W / 2} y={-T - 38} textAnchor="middle">
            {fmtNum(locale, W)}
          </text>
          {/* overall depth */}
          <path d={`M${-T - 30} 0V${D} M${-T - 38} 0h16 M${-T - 38} ${D}h16`} stroke="#5a4e44" strokeWidth={0.8} />
          <text x={-T - 38} y={D / 2} textAnchor="middle" transform={`rotate(-90 ${-T - 38} ${D / 2})`}>
            {fmtNum(locale, D)}
          </text>
          <text x={W / 2} y={D + T + 26} textAnchor="middle" fontSize={11} fill="#74675b">
            {d.plan.legend.split(".")[0]}
          </text>
        </g>
      )}

      {order.map((id) => {
        const it = config.items[id];
        const isSel = id === selected;
        const f = footprint(id, config.layout);
        return (
          <g
            key={id}
            className="piece"
            data-item={id}
            transform={`translate(${it.x} ${it.z}) rotate(${it.r})`}
            tabIndex={full ? -1 : 0}
            role={full ? undefined : "button"}
            aria-pressed={full ? undefined : isSel}
            aria-label={full ? undefined : `${d.items[id]} — ${fmtNum(locale, it.x)}, ${fmtNum(locale, it.z)} ${d.cm}, ${fmtNum(locale, it.r)}°`}
            onPointerDown={onDown(id)}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={full ? undefined : onKey(id)}
            onFocus={full ? undefined : () => store.select(id)}
          >
            <PieceShape id={id} c={config} />
            <rect className="focus-ring" x={-f.w / 2 - 6} y={-f.d / 2 - 6} width={f.w + 12} height={f.d + 12} rx={6} />
            {isSel && <rect x={-f.w / 2 - 5} y={-f.d / 2 - 5} width={f.w + 10} height={f.d + 10} rx={6} fill="none" stroke="#9a4a2c" strokeWidth={full ? 2 : 3} strokeDasharray={full ? "6 4" : undefined} />}
            {/* front indicator */}
            {id !== "rug" && id !== "lamp" && <path d={`M-6 ${f.d / 2 + 4} L0 ${f.d / 2 + 10} L6 ${f.d / 2 + 4}`} fill="none" stroke="#211b16" strokeWidth={1} opacity={0.6} />}
          </g>
        );
      })}

      {full && (
        <g fontSize={12} fill="#7f3a20" pointerEvents="none">
          {/* distance from left wall and back wall to selected footprint */}
          <path d={`M0 ${sel.z}H${sel.x - ext.hx}`} stroke="#9a4a2c" strokeWidth={0.9} strokeDasharray="4 3" />
          <path d={`M${sel.x} 0V${sel.z - ext.hz}`} stroke="#9a4a2c" strokeWidth={0.9} strokeDasharray="4 3" />
          <text x={(sel.x - ext.hx) / 2} y={sel.z - 5} textAnchor="middle">
            {fmtNum(locale, Math.max(0, sel.x - ext.hx))}
          </text>
          <text x={sel.x + 5} y={(sel.z - ext.hz) / 2} textAnchor="start">
            {fmtNum(locale, Math.max(0, sel.z - ext.hz))}
          </text>
        </g>
      )}
      {full &&
        order
          .filter((id) => id !== "rug")
          .map((id) => {
            const it = config.items[id];
            return (
              <text key={id} x={it.x} y={it.z + 4} textAnchor="middle" fontSize={12} fill="#211b16" pointerEvents="none" style={{ paintOrder: "stroke", stroke: "#f8f4ee", strokeWidth: 3 }}>
                {d.items[id].replace(/[«»]/g, "")}
              </text>
            );
          })}
    </svg>
  );
}
