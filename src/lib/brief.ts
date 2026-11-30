import { FABRICS, PRESETS, RUGS, WOODS, byId, type Locale } from "./catalog";
import { t } from "./i18n";
import { dimsOf, finishLabel, productBySlug } from "./products";
import type { SampleItem, ShortlistState } from "./shortlist";
import { s } from "./site";

export function sampleName(x: SampleItem, locale: Locale) {
  const list: { id: string; name: Record<Locale, string>; code: string }[] = x.kind === "fabric" ? FABRICS : x.kind === "wood" ? WOODS : RUGS;
  const m = byId(list, x.id);
  return { name: m.name[locale], code: m.code };
}

export function roomName(query: string, locale: Locale) {
  const id = new URLSearchParams(query).get("room") ?? "courtyard";
  return byId(PRESETS, id).name[locale];
}

/** Plain-text summary of a shortlist (used by "copy summary" and the inquiry brief). */
export function buildSummary(locale: Locale, st: ShortlistState, origin: string, note = ""): string {
  const d = s(locale);
  const cm = t(locale).cm;
  const lines: string[] = [d.contact.briefHeader, ""];
  if (st.items.length) {
    lines.push(`${d.shortlist.pieces}:`);
    for (const it of st.items) {
      const p = productBySlug(it.slug);
      if (!p) continue;
      const dims = dimsOf(p);
      const f = finishLabel(p, it.finish, locale);
      lines.push(`- ${p.name[locale]}${f ? ` — ${f}` : ""}${dims ? ` (${dims.w} × ${dims.d} × ${dims.h} ${cm})` : ""}`);
    }
    lines.push("");
  }
  if (st.samples.length) {
    lines.push(`${d.shortlist.samples}:`);
    for (const x of st.samples) {
      const n = sampleName(x, locale);
      lines.push(`- ${n.name} [${n.code}]`);
    }
    lines.push("");
  }
  if (st.rooms.length) {
    lines.push(`${d.shortlist.rooms}:`);
    for (const r of st.rooms) lines.push(`- ${roomName(r.query, locale)} (${r.ref}): ${origin}/${locale}/planner/?${r.query}`);
    lines.push("");
  }
  if (note.trim()) {
    lines.push(`${d.contact.notesLabel}:`, note.trim(), "");
  }
  lines.push(t(locale).cfg.illustrative, t(locale).disclosure.text);
  return lines.join("\n");
}
