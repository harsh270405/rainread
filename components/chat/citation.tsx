"use client";

import { BookOpen } from "lucide-react";
import { useState } from "react";
import type { PageRange } from "@/lib/citations";
import { cn } from "@/lib/utils";

/**
 * A tiny amber * after a sentence. Click it to see which page(s) Darwin means,
 * then click a page to open the book there.
 */
export function Citation({
  ranges,
  onCite,
}: {
  ranges: PageRange[];
  onCite: (page: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const single = ranges.length === 1 && ranges[0].from === ranges[0].to;
  const label = `${single ? "page" : "pages"} ${ranges.map(spoken).join(", ")}`;

  return (
    <span className="whitespace-nowrap">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`${open ? "Hide" : "Show"} ${label}`}
        title={open ? undefined : `Show ${label}`}
        className={cn(
          "relative -top-[0.4em] inline-flex h-[0.9em] cursor-pointer items-center rounded-sm pl-px align-baseline text-[0.95em] leading-none font-extrabold text-accent transition-colors hover:text-accent-text",
          // Larger hit area without moving the text.
          "before:absolute before:-inset-2 before:content-['']",
          open && "text-accent-text",
        )}
      >
        *
      </button>
      {open && (
        <span className="ml-1 inline-flex gap-1 align-[0.1em] motion-safe:animate-[pop_160ms_var(--ease-out-expo)]">
          {ranges.map((r) => (
            <button
              key={r.from}
              type="button"
              onClick={() => onCite(r.from)}
              aria-label={
                r.from === r.to
                  ? `Open page ${r.from}`
                  : `Open pages ${spoken(r)}`
              }
              className="inline-flex h-[1.4rem] cursor-pointer items-center gap-1 rounded-full bg-accent-soft px-2 text-[0.78rem] font-semibold text-accent-text tabular-nums transition-colors hover:bg-accent hover:text-accent-ink"
            >
              <BookOpen className="size-3" aria-hidden="true" />
              {r.from === r.to ? `p. ${r.from}` : `pp. ${r.from}–${r.to}`}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}

/** "239 to 240" for screen readers; "239" for a single page. */
function spoken(r: PageRange) {
  return r.from === r.to ? `${r.from}` : `${r.from} to ${r.to}`;
}
