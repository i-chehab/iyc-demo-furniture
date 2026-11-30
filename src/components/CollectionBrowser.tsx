"use client";

import { useMemo } from "react";
import type { Locale } from "@/lib/catalog";
import { CATEGORIES, MATERIALS, PRODUCTS, SORTS, sortWidth, type Category, type MaterialTag, type SortId } from "@/lib/products";
import { s } from "@/lib/site";
import { replaceSearch, useSearch } from "@/lib/url";
import { ProductCard } from "./ProductCard";

type Filters = { category: Category | "all"; material: MaterialTag | "any"; sort: SortId };
const DEFAULTS: Filters = { category: "all", material: "any", sort: "featured" };

function parse(search: string): Filters {
  const q = new URLSearchParams(search);
  const c = q.get("category");
  const m = q.get("material");
  const so = q.get("sort");
  return {
    category: (CATEGORIES as readonly string[]).includes(c ?? "") ? (c as Category) : "all",
    material: (MATERIALS as readonly string[]).includes(m ?? "") ? (m as MaterialTag) : "any",
    sort: (SORTS as readonly string[]).includes(so ?? "") ? (so as SortId) : "featured",
  };
}

function writeUrl(f: Filters) {
  const q = new URLSearchParams();
  if (f.category !== "all") q.set("category", f.category);
  if (f.material !== "any") q.set("material", f.material);
  if (f.sort !== "featured") q.set("sort", f.sort);
  replaceSearch(q.toString());
}

export function CollectionBrowser({ locale }: { locale: Locale }) {
  const d = s(locale).collection;
  const search = useSearch();
  const f = useMemo(() => (search ? parse(search) : DEFAULTS), [search]);

  const update = (patch: Partial<Filters>) => writeUrl({ ...f, ...patch });

  const list = useMemo(() => {
    const out = PRODUCTS.filter((p) => (f.category === "all" || p.category === f.category) && (f.material === "any" || p.materials.includes(f.material)));
    const collator = new Intl.Collator(locale);
    out.sort((a, b) => {
      switch (f.sort) {
        case "name":
          return collator.compare(a.name[locale], b.name[locale]);
        case "width-asc":
          return sortWidth(a) - sortWidth(b) || a.rank - b.rank;
        case "width-desc":
          return sortWidth(b) - sortWidth(a) || a.rank - b.rank;
        default:
          return a.rank - b.rank;
      }
    });
    return out;
  }, [f, locale]);

  const filtered = f.category !== "all" || f.material !== "any";

  return (
    <div className="browser">
      <div className="filters" role="search" aria-label={d.filters}>
        <fieldset className="filter-group">
          <legend>{d.category}</legend>
          <div className="chips wrap-chips">
            {(["all", ...CATEGORIES] as const).map((c) => (
              <label key={c} className="chip plain">
                <input type="radio" name="category" value={c} checked={f.category === c} onChange={() => update({ category: c })} data-testid={`filter-category-${c}`} />
                <span>{c === "all" ? d.all : d.categories[c]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="filter-group">
          <legend>{d.material}</legend>
          <div className="chips wrap-chips">
            {(["any", ...MATERIALS] as const).map((m) => (
              <label key={m} className="chip plain">
                <input type="radio" name="material" value={m} checked={f.material === m} onChange={() => update({ material: m })} data-testid={`filter-material-${m}`} />
                <span>{m === "any" ? d.anyMaterial : d.materials[m]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="filter-group sort">
          <label htmlFor="sort">{d.sort}</label>
          <select id="sort" value={f.sort} onChange={(e) => update({ sort: e.target.value as SortId })} data-testid="sort">
            {SORTS.map((so) => (
              <option key={so} value={so}>
                {d.sorts[so]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="results-bar">
        <p aria-live="polite" data-testid="result-count">
          {d.count(list.length)}
        </p>
        {filtered && (
          <button type="button" className="text-btn" onClick={() => update({ category: "all", material: "any" })} data-testid="clear-filters">
            {d.clear}
          </button>
        )}
      </div>
      {list.length ? (
        <div className="pgrid" data-testid="results">
          {list.map((p) => (
            <ProductCard key={p.slug} p={p} locale={locale} headingLevel={2} />
          ))}
        </div>
      ) : (
        <p className="empty">{d.none}</p>
      )}
    </div>
  );
}
