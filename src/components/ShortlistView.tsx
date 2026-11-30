"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/catalog";
import { buildSummary, roomName, sampleName } from "@/lib/brief";
import { finishLabel, productBySlug } from "@/lib/products";
import { MAX_ROOMS, MAX_SAMPLES, shortlist, useShortlist } from "@/lib/shortlist";
import { href, s } from "@/lib/site";
import { IconCopy } from "./Icons";
import { Media } from "./Media";
import { Dims } from "./ProductCard";

export function ShortlistView({ locale }: { locale: Locale }) {
  const d = s(locale);
  const v = d.shortlist;
  const st = useShortlist();
  const [msg, setMsg] = useState("");
  const [fallback, setFallback] = useState("");
  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => setMsg(""), 4000);
    return () => clearTimeout(id);
  }, [msg]);

  const copy = async () => {
    const text = buildSummary(locale, st, window.location.origin);
    try {
      await navigator.clipboard.writeText(text);
      setMsg(v.copied);
      setFallback("");
    } catch {
      setFallback(text);
    }
  };

  const empty = !st.items.length && !st.samples.length && !st.rooms.length;

  return (
    <div className="shortlist" data-testid="shortlist">
      <section aria-labelledby="sl-pieces">
        <h2 id="sl-pieces" className="h-sub">
          {v.pieces} <span className="count-inline">({st.items.length})</span>
        </h2>
        {st.items.length ? (
          <ul className="sl-items">
            {st.items.map((it, i) => {
              const p = productBySlug(it.slug)!;
              const q = new URLSearchParams(Object.entries(it.finish).filter(([, x]) => x) as [string, string][]).toString();
              return (
                <li key={`${it.slug}-${i}`} className="sl-item" data-testid={`sl-item-${it.slug}`}>
                  <Media name={p.image} alt="" sizes="120px" />
                  <div>
                    <Link href={`${href(locale, `collection/${p.slug}`)}${q ? `?${q}` : ""}`}>
                      <b>{p.name[locale]}</b>
                    </Link>
                    <span>{finishLabel(p, it.finish, locale)}</span>
                    <Dims p={p} locale={locale} />
                  </div>
                  <button type="button" className="text-btn" onClick={() => shortlist.removeAt(i)} aria-label={`${v.remove}: ${p.name[locale]}`}>
                    {v.remove}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="empty">
            {v.emptyPieces} <Link href={href(locale, "collection")}>{v.browse}</Link>
          </p>
        )}
      </section>

      <section aria-labelledby="sl-samples">
        <h2 id="sl-samples" className="h-sub">
          {v.samples} <span className="count-inline">({v.of(st.samples.length, MAX_SAMPLES)})</span>
        </h2>
        {st.samples.length ? (
          <ul className="sl-samples">
            {st.samples.map((x) => {
              const n = sampleName(x, locale);
              return (
                <li key={`${x.kind}-${x.id}`} data-testid={`sl-sample-${x.kind}-${x.id}`}>
                  {x.kind === "rug" ? <span className="sl-rugdot" aria-hidden="true" /> : <Media name={`macro-${x.kind}-${x.id}`} alt="" sizes="96px" />}
                  <span>
                    <b>{n.name}</b>
                    <small dir="ltr">{n.code}</small>
                  </span>
                  <button type="button" className="text-btn" onClick={() => shortlist.toggleSample(x.kind, x.id)} aria-label={`${v.remove}: ${n.name}`}>
                    {v.remove}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="empty">
            {v.emptySamples} <Link href={href(locale, "materials")}>{v.library}</Link>
          </p>
        )}
      </section>

      <section aria-labelledby="sl-rooms">
        <h2 id="sl-rooms" className="h-sub">
          {v.rooms} <span className="count-inline">({v.of(st.rooms.length, MAX_ROOMS)})</span>
        </h2>
        {st.rooms.length ? (
          <ul className="sl-rooms">
            {st.rooms.map((r, i) => (
              <li key={r.query} data-testid="sl-room">
                <span>
                  <b>{roomName(r.query, locale)}</b> <small dir="ltr">{r.ref}</small>
                </span>
                <Link className="btn btn-sm" href={`${href(locale, "planner")}?${r.query}`}>
                  {v.openRoom}
                </Link>
                <button type="button" className="text-btn" onClick={() => shortlist.removeRoom(i)} aria-label={`${v.remove}: ${roomName(r.query, locale)} ${r.ref}`}>
                  {v.remove}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">
            {v.emptyRooms} <Link href={href(locale, "planner")}>{v.planner}</Link>
          </p>
        )}
      </section>

      <aside className="sl-next" aria-labelledby="sl-next">
        <h2 id="sl-next" className="h-sub">
          {v.next}
        </h2>
        <p>{v.nextBody}</p>
        <div className="hero-actions">
          <button type="button" className="btn" onClick={copy} disabled={empty} data-testid="copy-shortlist">
            <IconCopy /> {v.copy}
          </button>
          <Link className="btn btn-clay" href={href(locale, "contact")}>
            {v.toContact}
          </Link>
          {!empty && (
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                shortlist.clear();
                setMsg(v.cleared);
              }}
              data-testid="clear-shortlist"
            >
              {v.clear}
            </button>
          )}
        </div>
        <p className="toast" role="status">
          {msg}
        </p>
        {fallback && (
          <label className="copy-fallback">
            {v.copyFallback}
            <textarea readOnly value={fallback} rows={8} onFocus={(e) => e.currentTarget.select()} />
          </label>
        )}
      </aside>
    </div>
  );
}
