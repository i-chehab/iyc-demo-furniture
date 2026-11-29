"use client";

import { useEffect, useRef, useState } from "react";
import { VIEWS, type Locale, type ViewId } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { store, useStore } from "@/lib/store";
import type { SceneHandle } from "@/three/scene";
import { FallbackRoom } from "./FallbackRoom";
import { IconOrbit } from "./Icons";

type Mode = "loading" | "3d" | "fallback";

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function Stage({ locale }: { locale: Locale }) {
  const d = t(locale);
  const config = useStore((s) => s.config);
  const selected = useStore((s) => s.selected);
  const hydrated = useStore((s) => s.hydrated);
  const viewNonce = useStore((s) => s.viewNonce);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<SceneHandle | null>(null);
  const [mode, setMode] = useState<Mode>("loading");
  const [forced, setForced] = useState(false);
  const [touch, setTouch] = useState(false);

  // create / dispose the 3D scene
  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams(window.location.search);
    const renderMode = params.get("render") === "1";
    if (renderMode) document.documentElement.classList.add("render-mode");
    let cancelled = false;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (params.get("gl") === "0" || !webglAvailable()) {
      // resolve asynchronously, like the 3D path, so both branches settle state the same way
      Promise.resolve().then(() => {
        if (cancelled) return;
        setTouch(coarse);
        setForced(params.get("gl") === "0");
        setMode("fallback");
        document.documentElement.dataset.stage = "fallback";
      });
      return () => {
        cancelled = true;
      };
    }
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    import("@/three/scene")
      .then(({ createScene }) => {
        if (cancelled || !canvasRef.current) return;
        const h = createScene(canvasRef.current, {
          reducedMotion: rm.matches,
          renderMode,
          isMobile: window.matchMedia("(max-width: 900px)").matches,
          onSelect: (id) => {
            store.select(id);
            store.announce(d.cfg.selected(d.items[id]));
          },
          onPlace: (id, x, z) => store.placeItem(id, x, z),
        });
        handleRef.current = h;
        setTouch(coarse);
        const s = store.get();
        h.update(s.config, s.selected);
        h.setView(s.config.view, false);
        setMode("3d");
        h.firstFrame.then(() => {
          document.documentElement.dataset.stage = "3d";
          if (renderMode) setTimeout(() => (document.documentElement.dataset.renderReady = "1"), 150);
        });
        (window as unknown as { __sahnScene?: SceneHandle }).__sahnScene = h;
      })
      .catch(() => {
        if (!cancelled) {
          setMode("fallback");
          document.documentElement.dataset.stage = "fallback";
        }
      });
    const onRm = () => handleRef.current?.setReducedMotion(rm.matches);
    rm.addEventListener("change", onRm);
    return () => {
      cancelled = true;
      rm.removeEventListener("change", onRm);
      handleRef.current?.dispose();
      handleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  useEffect(() => {
    handleRef.current?.update(config, selected);
  }, [config, selected, mode]);

  useEffect(() => {
    handleRef.current?.setView(store.get().config.view, true);
  }, [viewNonce, mode]);

  const setView = (v: ViewId) => {
    if (v === store.get().config.view) store.reapplyView();
    else store.setConfig({ view: v });
  };

  return (
    <div className="stage-wrap">
      <div className="stage" data-mode={mode} data-testid="stage">
        {mode !== "fallback" && (
          <canvas
            ref={canvasRef}
            className="gl"
            role="img"
            aria-label={`${d.cfg.stageLabel}. ${d.cfg.stageHint}`}
            data-testid="gl-canvas"
          />
        )}
        {mode === "loading" && (
          <div className="stage-loading" aria-live="polite">
            <span>{d.cfg.loading}</span>
          </div>
        )}
        {mode === "fallback" && (
          <>
            <FallbackRoom
              config={config}
              selected={selected}
              locale={locale}
              onSelect={(id) => {
                store.select(id);
                store.announce(d.cfg.selected(d.items[id]));
              }}
            />
            <div className="fallback-note" role="note" data-testid="fallback-note">
              <strong>{d.cfg.fallbackTitle}</strong>
              {forced ? d.cfg.fallbackForced : d.cfg.fallbackBody}
            </div>
          </>
        )}
        {mode === "3d" && <p className="stage-hint">{touch ? d.cfg.stageHintTouch : d.cfg.stageHint}</p>}
        {mode !== "loading" && (
          <p className="stage-sel" aria-hidden="true">
            {d.items[selected]}
          </p>
        )}
        <div className="stage-bar">
          <fieldset className="seg" aria-label={d.cfg.view}>
            <legend className="sr-only">{d.cfg.view}</legend>
            {VIEWS.map((v) => (
              <label key={v.id}>
                <input type="radio" name="view" value={v.id} checked={config.view === v.id} onChange={() => setView(v.id)} onClick={() => v.id === config.view && setView(v.id)} />
                {v.name[locale]}
              </label>
            ))}
          </fieldset>
          {mode === "3d" && (
            <div className="orbit">
              <button type="button" className="icon-btn" aria-label={d.cfg.orbitLeft} onClick={() => handleRef.current?.orbit(-30)}>
                <IconOrbit ccw />
              </button>
              <button type="button" className="icon-btn" aria-label={d.cfg.orbitRight} onClick={() => handleRef.current?.orbit(30)}>
                <IconOrbit />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
