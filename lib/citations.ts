/** A page number, or a span like 239-240 (any dash). */
const NUM = String.raw`\d{1,5}(?:\s*[-–—]\s*\d{1,5})?`;
/**
 * One bracketed citation: [p. 42], [p.42], [pp. 239-240], [p. 3, 5],
 * [pages 12 and 14]. Not an existing markdown link.
 */
const ONE = String.raw`\[(?:pp?|pages?)\.?\s*${NUM}(?:\s*(?:,|&|and)\s*(?:(?:pp?|pages?)\.?\s*)?${NUM})*\](?!\()`;
/** A run of citations side by side, e.g. "[p. 21] [p. 22]" or "[p. 21], [p. 22]". */
const RUN_RE = new RegExp(String.raw`[ \t]*${ONE}(?:\s*,?\s*${ONE})*`, "gi");
const NUM_RE = /(\d{1,5})(?:\s*[-–—]\s*(\d{1,5}))?/g;
/** Longest span we expand; anything wider is kept as its two ends. */
const MAX_SPAN = 60;

export type PageRange = { from: number; to: number };

/** "239-40" means 239–240: fill in the missing leading digits. */
function spanEnd(from: number, raw: string): number {
  let to = Number(raw);
  if (to < from && raw.length < String(from).length) {
    to = Number(String(from).slice(0, -raw.length) + raw);
  }
  return to;
}

/** Sorted, de-duplicated pages folded into ranges: 4, 21-22. */
function toRanges(pages: number[]): PageRange[] {
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const out: PageRange[] = [];
  for (const p of sorted) {
    const last = out.at(-1);
    if (last && p === last.to + 1) last.to = p;
    else out.push({ from: p, to: p });
  }
  return out;
}

const fmt = (r: PageRange) =>
  r.from === r.to ? `${r.from}` : `${r.from}-${r.to}`;

/**
 * Turns each run of page citations, including ranges and lists, into one
 * markdown link, which the chat renders as a single small * marker.
 */
export function linkifyCitations(text: string): string {
  return text.replace(RUN_RE, (run) => {
    const pages: number[] = [];
    for (const [, a, b] of run.matchAll(NUM_RE)) {
      const from = Number(a);
      const to = b ? spanEnd(from, b) : from;
      if (to > from && to - from <= MAX_SPAN) {
        for (let p = from; p <= to; p++) pages.push(p);
      } else {
        pages.push(from);
        if (to > from) pages.push(to);
      }
    }
    return `[*](#cite-${toRanges(pages).map(fmt).join(",")})`;
  });
}

/** The page ranges in a cite link, in order, or null if it isn't one. */
export function citationRanges(href: string | undefined): PageRange[] | null {
  const m = href?.match(/^#cite-(\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*)$/);
  if (!m) return null;
  return m[1].split(",").map((part) => {
    const [from, to = from] = part.split("-").map(Number);
    return { from, to };
  });
}

/** The first page of a cite link. */
export function citationPage(href: string | undefined): number | null {
  return citationRanges(href)?.[0]?.from ?? null;
}
