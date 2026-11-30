"use client";

import { useEffect, useRef } from "react";
import { FABRICS, RUGS, WOODS } from "@/lib/catalog";
import { fabricTexture, rugTexture, woodTexture } from "@/lib/textures";

export type Kind = "fabric" | "wood" | "rug";

export function SwatchCanvas({ kind, id }: { kind: Kind; id: string }) {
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
