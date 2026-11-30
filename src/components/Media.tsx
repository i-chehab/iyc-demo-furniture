import manifest from "@/lib/media-manifest.json";

type Entry = { width: number; height: number; widths: number[]; formats: string[] };
const MEDIA = manifest as Record<string, Entry>;

export function mediaEntry(name: string): Entry {
  const m = MEDIA[name];
  if (!m) throw new Error(`Unknown media "${name}"`);
  return m;
}

const set = (name: string, m: Entry, ext: string) => m.widths.map((w) => `/media/${name}-${w}.${ext} ${w}w`).join(", ");

/** Fallback JPEG URL closest to a target width (used for OG images). */
export function mediaJpg(name: string, target = 1200) {
  const m = mediaEntry(name);
  const w = m.widths.find((x) => x >= target) ?? m.widths[m.widths.length - 1];
  return { url: `/media/${name}-${w}.jpg`, width: w, height: Math.round((m.height * w) / m.width) };
}

/**
 * Responsive local AVIF/WebP/JPEG with intrinsic dimensions.
 * `priority` = eager + high fetch priority (use for the single LCP image of a page).
 */
export function Media({
  name,
  alt,
  sizes = "100vw",
  priority = false,
  className,
  testid,
}: {
  name: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  testid?: string;
}) {
  const m = mediaEntry(name);
  const fallback = m.widths.find((w) => w >= 1200) ?? m.widths[m.widths.length - 1];
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set(name, m, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set(name, m, "webp")} sizes={sizes} />
      <img
        src={`/media/${name}-${fallback}.jpg`}
        srcSet={set(name, m, "jpg")}
        sizes={sizes}
        width={m.width}
        height={m.height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding={priority ? "sync" : "async"}
        data-testid={testid}
      />
    </picture>
  );
}

/**
 * A captioned AI-generated editorial concept image (`editorial-*` media keys).
 * Always lazy: these never are the LCP image of a page except the home hero, which uses <Media> directly.
 */
export function AiFigure({ name, alt, caption, sizes, className, tag, note }: { name: string; alt: string; caption?: string; sizes?: string; className?: string; tag: string; note: string }) {
  return (
    <figure className={`ed-fig${className ? ` ${className}` : ""}`} data-provenance="ai-concept">
      <Media name={name} alt={alt} sizes={sizes} testid={`ai-${name}`} />
      <figcaption className="caption">
        <span className="tag tag-ai">{tag}</span>
        <span>{caption ? `${caption} — ${note}` : note}</span>
      </figcaption>
    </figure>
  );
}

/** A captioned CGI figure. */
export function CgiFigure({ name, alt, caption, sizes, priority, className, note }: { name: string; alt: string; caption?: string; sizes?: string; priority?: boolean; className?: string; note: string }) {
  return (
    <figure className={`cgi-fig${className ? ` ${className}` : ""}`}>
      <Media name={name} alt={alt} sizes={sizes} priority={priority} />
      <figcaption className="caption">
        <span className="tag">CGI</span>
        <span>{caption ? `${caption} — ${note}` : note}</span>
      </figcaption>
    </figure>
  );
}
