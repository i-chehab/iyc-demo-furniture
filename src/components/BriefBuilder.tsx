"use client";

import { useState } from "react";
import type { Locale } from "@/lib/catalog";
import { buildSummary } from "@/lib/brief";
import { shortlistCount, useShortlist } from "@/lib/shortlist";
import { IYC, s } from "@/lib/site";
import { useOrigin } from "@/lib/url";
import { IconCopy, IconExternal } from "./Icons";

export function BriefBuilder({ locale }: { locale: Locale }) {
  const d = s(locale).contact;
  const st = useShortlist();
  const [note, setNote] = useState("");
  const origin = useOrigin();
  const [msg, setMsg] = useState("");
  const [fallback, setFallback] = useState(false);
  const text = buildSummary(locale, st, origin, note);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMsg(d.copied);
      setFallback(false);
    } catch {
      setFallback(true);
    }
  };

  return (
    <div className="brief" data-testid="brief">
      <h2 className="h-sub">{d.briefTitle}</h2>
      <p>{d.briefIntro}</p>
      {shortlistCount(st) === 0 && <p className="illus">{d.empty}</p>}
      <label className="field">
        <span>{d.note}</span>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={4} placeholder={d.notePlaceholder} maxLength={1200} data-testid="brief-note" />
      </label>
      <pre className="brief-preview" data-testid="brief-preview" tabIndex={0} aria-label={d.briefTitle}>
        {text}
      </pre>
      <div className="hero-actions">
        <button type="button" className="btn" onClick={copy} data-testid="copy-brief">
          <IconCopy /> {d.copy}
        </button>
        <a className="btn btn-clay" href={IYC} target="_blank" rel="noopener noreferrer" data-testid="cta">
          {d.cta} <IconExternal />
        </a>
      </div>
      <p className="illus">{d.ctaNote}</p>
      <p className="toast" role="status">
        {msg}
      </p>
      {fallback && (
        <label className="copy-fallback">
          {d.copyFallback}
          <textarea readOnly value={text} rows={8} onFocus={(e) => e.currentTarget.select()} />
        </label>
      )}
    </div>
  );
}
