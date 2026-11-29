"use client";

import { useEffect, useRef } from "react";
import { FABRICS, RUGS, WOODS, type Locale } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { store, useStore } from "@/lib/store";
import { fabricTexture, rugTexture, woodTexture } from "@/lib/textures";

type Kind = "fabric" | "wood" | "rug";

function SwatchCanvas({ kind, id }: { kind: Kind; id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let done = false;
    const draw = () => {
      if (done) return;
      done = true;
      const ctx = el.getContext("2d");
      if (!ctx) return;
      const W = (el.width = 480);
      const H = (el.height = 360);
      if (kind === "rug") {
        const r = RUGS.find((x) => x.id === id)!;
        const tex = rugTexture(r, 1024, 700).color;
        // corner close-up: border and field
        ctx.drawImage(tex, 0, 0, 360, 270, 0, 0, W, H);
        return;
      }
      const src = kind === "fabric" ? fabricTexture(FABRICS.find((x) => x.id === id)!, 256).color : woodTexture(WOODS.find((x) => x.id === id)!, 512).color;
      const pat = ctx.createPattern(src, "repeat");
      if (!pat) return;
      ctx.save();
      if (kind === "fabric") {
        // close-up: draw the weave at 1.5× so individual threads read
        ctx.scale(1.5, 1.5);
      } else {
        ctx.scale(0.9, 0.9);
      }
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, W * 2, H * 2);
      ctx.restore();
    };
    if (!("IntersectionObserver" in window)) {
      draw();
      return;
    }
    // draw anyway once the main thread is idle (keeps print / full-page capture complete)
    const idle = window.setTimeout(draw, 2500);
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          draw();
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(idle);
    };
  }, [kind, id]);
  return <canvas ref={ref} width={480} height={360} aria-hidden="true" />;
}

export function Materials({ locale }: { locale: Locale }) {
  const d = t(locale);
  const config = useStore((s) => s.config);
  const groups: { kind: Kind; title: string; list: { id: string; name: Record<Locale, string>; note: Record<Locale, string>; code: string }[]; current: string }[] = [
    { kind: "fabric", title: d.materials.fabric, list: FABRICS, current: config.fabric },
    { kind: "wood", title: d.materials.wood, list: WOODS, current: config.wood },
    { kind: "rug", title: d.materials.rug, list: RUGS, current: config.rug },
  ];
  return (
    <section id="materials" className="section" aria-labelledby="mat-title">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow">{d.materials.eyebrow}</p>
            <h2 id="mat-title" className="display">
              {d.materials.title}
            </h2>
          </div>
          <p className="lede">{d.materials.intro}</p>
        </div>
        {groups.map((g) => (
          <div className="mat-group" key={g.kind}>
            <h3>{g.title}</h3>
            <div className="mat-grid">
              {g.list.map((m) => {
                const inUse = g.current === m.id;
                return (
                  <article key={m.id} className={`mat-card${inUse ? " in-use" : ""}`} data-testid={`mat-${g.kind}-${m.id}`}>
                    <div className="mat-swatch">
                      <SwatchCanvas kind={g.kind} id={m.id} />
                    </div>
                    <div className="mat-body">
                      <b>{m.name[locale]}</b>
                      <small>{m.note[locale]}</small>
                      <div className="mat-meta">
                        <span dir="ltr">{m.code}</span>
                        {inUse ? (
                          <span className="pill">{d.materials.inUse}</span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{ minHeight: 32, padding: "2px 10px", fontSize: 12.5 }}
                            onClick={() => {
                              store.setConfig({ [g.kind]: m.id } as Partial<typeof config>);
                              store.announce(`${m.name[locale]} — ${d.materials.inUse}`);
                            }}
                            aria-label={`${d.materials.apply}: ${m.name[locale]}`}
                          >
                            {d.materials.apply}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
        <figure className="detail-figure">
          <img src="/renders/detail-sofa.jpg" width={1400} height={900} loading="lazy" alt={d.materials.detailCaption} />
          <figcaption className="caption">
            <span className="tag">CGI</span>
            <span>
              <b>{d.materials.details}.</b> {d.materials.detailCaption}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
