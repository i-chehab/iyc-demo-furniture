"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { FABRICS, ITEM_IDS, LAYOUTS, LIGHTS, PRESETS, RUGS, WOODS, byId, type Locale } from "@/lib/catalog";
import { fmtNum, t } from "@/lib/i18n";
import { ROTATE_STEP, STEP_CM, STEP_LARGE_CM, defaultConfig, encodeConfig, referenceCode } from "@/lib/state";
import { shortlist } from "@/lib/shortlist";
import { s as site } from "@/lib/site";
import { shareUrl, store, useStore } from "@/lib/store";
import { IconArrow, IconBag, IconLink, IconReset, IconRotate } from "./Icons";
import { PlanView } from "./PlanView";
import { Stage } from "./Stage";

type Tab = "room" | "materials" | "arrange";
const TABS: Tab[] = ["room", "materials", "arrange"];

function Chip({ name, value, checked, onChange, label, swatch, testid }: { name: string; value: string; checked: boolean; onChange: () => void; label: string; swatch?: string; testid?: string }) {
  return (
    <label className={`chip${swatch ? "" : " plain"}`}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} data-testid={testid} />
      {swatch && <span className="sw" style={{ background: swatch }} aria-hidden="true" />}
      <span>{label}</span>
    </label>
  );
}

const fabricSwatch = (c: string) => `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${c} 70%, white), ${c} 60%, color-mix(in srgb, ${c} 80%, black))`;

export function Configurator({ locale, head }: { locale: Locale; head?: ReactNode }) {
  const d = t(locale);
  const uid = useId();
  const config = useStore((s) => s.config);
  const selected = useStore((s) => s.selected);
  const announcement = useStore((s) => s.announcement);
  const [tab, setTab] = useState<Tab>("room");
  const [big, setBig] = useState(false);
  const [toast, setToast] = useState("");
  const [fallbackUrl, setFallbackUrl] = useState("");
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ room: null, materials: null, arrange: null });

  useEffect(() => {
    store.hydrateFromUrl();
  }, []);

  const step = big ? STEP_LARGE_CM : STEP_CM;
  const sel = config.items[selected];

  const announce = (m: string) => store.announce(m);
  const move = (dx: number, dz: number, dr = 0) => {
    const { blocked } = store.moveItem(selected, dx, dz, dr);
    const s = store.get().config.items[selected];
    announce(blocked ? d.cfg.blocked(d.items[selected]) : d.cfg.moved(d.items[selected], fmtNum(locale, s.x), fmtNum(locale, s.z), fmtNum(locale, s.r)));
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.indexOf(tab);
    const rtl = locale === "ar";
    let n = i;
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) n = (i + 1) % TABS.length;
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) n = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = TABS.length - 1;
    else return;
    e.preventDefault();
    setTab(TABS[n]);
    tabRefs.current[TABS[n]]?.focus();
  };

  const share = async () => {
    const url = shareUrl(locale);
    try {
      await navigator.clipboard.writeText(url);
      setToast(d.cfg.shared);
      setFallbackUrl("");
      announce(d.cfg.shared);
    } catch {
      setFallbackUrl(url);
      setToast("");
    }
  };

  const saveRoom = () => {
    const c = store.get().config;
    const r = shortlist.saveRoom(encodeConfig(c), referenceCode(c));
    const m = site(locale).planner;
    const text = r === "added" ? m.saved : r === "exists" ? m.exists : m.full;
    setToast(text);
    announce(text);
  };

  const reset = () => {
    store.applyPreset(config.preset, d.cfg.resetDone);
    setToast(d.cfg.resetDone);
  };

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  return (
    <section id="configurator" className="cfg-section" aria-labelledby={head ? "page-title" : `${uid}-title`}>
      <div className="wrap">
        {head ?? (
          <div className="cfg-head">
            <div>
              <p className="eyebrow">{d.cfg.eyebrow}</p>
              <h2 id={`${uid}-title`} className="display" style={{ fontSize: "clamp(36px,4.6vw,64px)" }}>
                {d.cfg.title}
              </h2>
              <p className="lede">{d.cfg.intro}</p>
            </div>
          </div>
        )}

        <div className="cfg">
          <Stage locale={locale} />

          <div className="panel" data-testid="panel">
            <div className="tabs" role="tablist" aria-label={d.cfg.tablistLabel}>
              {TABS.map((k) => (
                <button
                  key={k}
                  ref={(el) => {
                    tabRefs.current[k] = el;
                  }}
                  role="tab"
                  type="button"
                  id={`${uid}-tab-${k}`}
                  aria-selected={tab === k}
                  aria-controls={`${uid}-panel-${k}`}
                  tabIndex={tab === k ? 0 : -1}
                  onClick={() => setTab(k)}
                  onKeyDown={onTabKey}
                  data-testid={`tab-${k}`}
                >
                  {d.cfg.tabs[k]}
                </button>
              ))}
            </div>

            {/* ROOM */}
            <div className="tabpanel" role="tabpanel" id={`${uid}-panel-room`} aria-labelledby={`${uid}-tab-room`} hidden={tab !== "room"} tabIndex={0}>
              <fieldset>
                <legend>{d.cfg.preset}</legend>
                <div className="preset-cards">
                  {PRESETS.map((p) => {
                    const dc = defaultConfig(p.id);
                    return (
                      <label key={p.id} className="preset-card">
                        <input
                          type="radio"
                          name={`${uid}-preset`}
                          value={p.id}
                          checked={config.preset === p.id}
                          onChange={() => store.applyPreset(p.id, d.cfg.presetApplied(p.name[locale]))}
                          data-testid={`preset-${p.id}`}
                        />
                        <svg className="preset-thumb" viewBox="0 0 54 54" aria-hidden="true">
                          <rect width="54" height="36" fill={p.wall} />
                          <rect y="36" width="54" height="18" fill={p.floor === "oak-plank" ? "#c49d72" : p.floor === "terrazzo" ? "#e1dbd0" : "#d4c7b2"} />
                          {p.windows[0].arch ? <path d="M8 36V20a6 6 0 0 1 12 0v16Z" fill="#fbf6ee" /> : <rect x="8" y="12" width="11" height="22" fill="#fbf6ee" />}
                          <rect x="22" y="30" width="26" height="9" rx="2" fill={byId(FABRICS, dc.fabric).color} />
                          <rect x="22" y="26" width="26" height="6" rx="2" fill={byId(FABRICS, dc.fabric).color} opacity=".85" />
                          <rect x="28" y="44" width="16" height="3" fill={byId(WOODS, dc.wood).color} />
                        </svg>
                        <span>
                          <b>{p.name[locale]}</b>
                          <small>{p.blurb[locale]}</small>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <fieldset>
                <legend>
                  {d.cfg.layout}
                  <span className="val">{byId(LAYOUTS, config.layout).name[locale]}</span>
                </legend>
                <div className="chips">
                  {LAYOUTS.map((l) => (
                    <Chip key={l.id} name={`${uid}-layout`} value={l.id} checked={config.layout === l.id} onChange={() => store.setConfig({ layout: l.id })} label={l.name[locale]} testid={`layout-${l.id}`} />
                  ))}
                </div>
              </fieldset>
              <p className="illus">{d.cfg.illustrative}</p>
            </div>

            {/* MATERIALS */}
            <div className="tabpanel" role="tabpanel" id={`${uid}-panel-materials`} aria-labelledby={`${uid}-tab-materials`} hidden={tab !== "materials"} tabIndex={0}>
              <fieldset>
                <legend>
                  {d.cfg.fabric}
                  <span className="val">{byId(FABRICS, config.fabric).name[locale]}</span>
                </legend>
                <div className="chips scroll-sm">
                  {FABRICS.map((f) => (
                    <Chip key={f.id} name={`${uid}-fabric`} value={f.id} checked={config.fabric === f.id} onChange={() => store.setConfig({ fabric: f.id })} label={f.name[locale]} swatch={fabricSwatch(f.color)} testid={`fabric-${f.id}`} />
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>
                  {d.cfg.wood}
                  <span className="val">{byId(WOODS, config.wood).name[locale]}</span>
                </legend>
                <div className="chips scroll-sm">
                  {WOODS.map((w) => (
                    <Chip
                      key={w.id}
                      name={`${uid}-wood`}
                      value={w.id}
                      checked={config.wood === w.id}
                      onChange={() => store.setConfig({ wood: w.id })}
                      label={w.name[locale]}
                      swatch={`repeating-linear-gradient(100deg, ${w.color} 0 3px, ${w.grain} 3px 4px, ${w.color} 4px 7px)`}
                      testid={`wood-${w.id}`}
                    />
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>
                  {d.cfg.rug}
                  <span className="val">{byId(RUGS, config.rug).name[locale]}</span>
                </legend>
                <div className="chips scroll-sm">
                  {RUGS.map((r) => (
                    <Chip
                      key={r.id}
                      name={`${uid}-rug`}
                      value={r.id}
                      checked={config.rug === r.id}
                      onChange={() => store.setConfig({ rug: r.id })}
                      label={r.name[locale]}
                      swatch={`radial-gradient(circle, ${r.field} 0 48%, ${r.border} 49% 60%, ${r.field} 61%)`}
                      testid={`rug-${r.id}`}
                    />
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>
                  {d.cfg.light}
                  <span className="val">{byId(LIGHTS, config.light).name[locale]}</span>
                </legend>
                <div className="chips scroll-sm">
                  {LIGHTS.map((l) => (
                    <Chip key={l.id} name={`${uid}-light`} value={l.id} checked={config.light === l.id} onChange={() => store.setConfig({ light: l.id })} label={l.name[locale]} testid={`light-${l.id}`} />
                  ))}
                </div>
              </fieldset>
            </div>

            {/* ARRANGE */}
            <div className="tabpanel" role="tabpanel" id={`${uid}-panel-arrange`} aria-labelledby={`${uid}-tab-arrange`} hidden={tab !== "arrange"} tabIndex={0}>
              <fieldset>
                <legend>{d.cfg.select}</legend>
                <div className="chips scroll-sm">
                  {ITEM_IDS.map((id) => (
                    <Chip key={id} name={`${uid}-item`} value={id} checked={selected === id} onChange={() => store.select(id)} label={d.items[id]} testid={`item-${id}`} />
                  ))}
                </div>
              </fieldset>
              <div className="arrange-grid">
                <div className="dpad" role="group" aria-label={d.cfg.move}>
                  <button type="button" style={{ gridColumn: 2, gridRow: 1 }} aria-label={d.cfg.moveLabel(d.items[selected], d.cfg.dir.back, step)} onClick={() => move(0, -step)} data-testid="move-back">
                    <IconArrow dir="up" />
                  </button>
                  <button type="button" style={{ gridColumn: 1, gridRow: 2 }} aria-label={d.cfg.moveLabel(d.items[selected], d.cfg.dir.left, step)} onClick={() => move(-step, 0)} data-testid="move-left">
                    <IconArrow dir="left" />
                  </button>
                  <span className="c" aria-hidden="true" style={{ display: "grid", placeItems: "center", border: "1px dashed var(--line-2)", borderRadius: 6, fontSize: 11, color: "var(--ink-3)" }}>
                    {step}
                  </span>
                  <button type="button" style={{ gridColumn: 3, gridRow: 2 }} aria-label={d.cfg.moveLabel(d.items[selected], d.cfg.dir.right, step)} onClick={() => move(step, 0)} data-testid="move-right">
                    <IconArrow dir="right" />
                  </button>
                  <button type="button" style={{ gridColumn: 2, gridRow: 3 }} aria-label={d.cfg.moveLabel(d.items[selected], d.cfg.dir.forward, step)} onClick={() => move(0, step)} data-testid="move-forward">
                    <IconArrow dir="down" />
                  </button>
                </div>
                <div style={{ display: "grid", gap: 10 }}>
                  <div className="readout" data-testid="readout">
                    <span>
                      <b>{fmtNum(locale, sel.x)}</b> {d.cm} {d.cfg.fromLeft}
                    </span>
                    <span>
                      <b>{fmtNum(locale, sel.z)}</b> {d.cm} {d.cfg.fromBack}
                    </span>
                    <span>
                      <b>{fmtNum(locale, sel.r)}°</b> {d.cfg.rotation}
                    </span>
                  </div>
                  <div className="rot-row">
                    <button type="button" className="icon-btn" aria-label={`${d.items[selected]}: ${d.cfg.rotL}`} onClick={() => move(0, 0, -ROTATE_STEP)} data-testid="rotate-ccw">
                      <IconRotate ccw />
                    </button>
                    <button type="button" className="icon-btn" aria-label={`${d.items[selected]}: ${d.cfg.rotR}`} onClick={() => move(0, 0, ROTATE_STEP)} data-testid="rotate-cw">
                      <IconRotate />
                    </button>
                    <label className="chip plain" style={{ minHeight: 40 }}>
                      <input type="checkbox" checked={big} onChange={(e) => setBig(e.target.checked)} data-testid="step-large" />
                      <span>
                        {d.cfg.moveBy}: {big ? STEP_LARGE_CM : STEP_CM} {d.cm}
                      </span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="mini-plan">
                <PlanView config={config} selected={selected} locale={locale} variant="mini" onAnnounce={announce} idPrefix={`${uid}-mini`} />
              </div>
              <p className="hint">{d.cfg.keyboardHint}</p>
            </div>

            <div className="actions">
              <button type="button" className="btn btn-sm" onClick={reset} data-testid="reset">
                <IconReset /> {d.cfg.reset}
              </button>
              <button type="button" className="btn btn-sm btn-solid" onClick={share} data-testid="share">
                <IconLink /> {d.cfg.share}
              </button>
              <button type="button" className="btn btn-sm" onClick={saveRoom} data-testid="save-room">
                <IconBag /> {site(locale).planner.save}
              </button>
              <a className="btn btn-sm" href="#inquiry">
                {d.cfg.inquire}
              </a>
            </div>
            <p className="toast" role="status" data-testid="toast">
              {toast}
            </p>
            {fallbackUrl && (
              <div className="share-fallback">
                <label>
                  {d.cfg.shareFallback}
                  <input readOnly value={fallbackUrl} onFocus={(e) => e.currentTarget.select()} data-testid="share-url" />
                </label>
              </div>
            )}
          </div>
        </div>
        <p className="sr-only" aria-live="polite" data-testid="live">
          {announcement}
        </p>
        <span hidden data-testid="state">
          {encodeConfig(config)}
        </span>
      </div>
    </section>
  );
}
