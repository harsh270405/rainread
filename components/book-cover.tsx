"use client";

import { useEffect, useState } from "react";
import { cachedCover, loadCover } from "@/lib/pdf-cover";
import { cn } from "@/lib/utils";

const CLOTH = [
  "#8c3b2e",
  "#2f5d50",
  "#3e4e6e",
  "#9a6b2f",
  "#6b3f5a",
  "#4f6b3a",
];

function clothFor(title: string) {
  let h = 0;
  for (const ch of title) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return CLOTH[h % CLOTH.length];
}

/** The book's real first page, or a cloth cover while it renders. */
export function BookCover({
  bookId,
  title,
  author,
  className,
  compact,
}: {
  bookId: string;
  title: string;
  author: string | null;
  className?: string;
  compact?: boolean;
}) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const hit = cachedCover(bookId);
    if (hit) setSrc(hit);
    else
      loadCover(bookId).then((url) => {
        if (alive && url) setSrc(url);
      });
    return () => {
      alive = false;
    };
  }, [bookId]);

  return (
    <div
      className={cn(
        "relative isolate aspect-[2/3] overflow-hidden rounded-[3px_7px_7px_3px] bg-paper-2 shadow-lift",
        className,
      )}
    >
      {src ? (
        // biome-ignore lint/performance/noImgElement: data URL rendered from the PDF
        <img
          src={src}
          alt=""
          className="absolute inset-0 size-full object-cover"
          draggable={false}
        />
      ) : (
        <div
          className="absolute inset-0 flex flex-col justify-between p-[10%] text-[#fbf4ea]"
          style={{ background: clothFor(title) }}
        >
          {!compact && (
            <>
              <p className="font-display line-clamp-5 text-[clamp(14px,1.6vw,22px)] leading-[0.98] font-bold [text-wrap:balance]">
                {title}
              </p>
              {author && (
                <p className="truncate text-[11px] font-medium opacity-80">
                  {author}
                </p>
              )}
            </>
          )}
        </div>
      )}
      {/* Spine crease and page sheen */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[8%] bg-gradient-to-r from-black/25 via-white/10 to-transparent" />
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-black/10 ring-inset" />
    </div>
  );
}
