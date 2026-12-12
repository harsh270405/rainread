"use client";

import { Eye, ShieldCheck } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SpoilerControl({
  spoilerPage,
  pageCount,
  onChange,
}: {
  spoilerPage: number | null;
  pageCount: number;
  onChange: (page: number | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(
    String(spoilerPage ?? Math.round(pageCount / 2)),
  );
  const ref = useRef<HTMLDivElement>(null);
  const inputId = useId();

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const page = Math.min(Math.max(Number(draft) || 1, 1), pageCount);
  const pct = pageCount > 1 ? ((page - 1) / (pageCount - 1)) * 100 : 100;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors",
          spoilerPage
            ? "bg-accent-soft text-accent-text hover:bg-[color-mix(in_oklab,var(--accent)_30%,var(--card))]"
            : "border border-line-strong text-ink-soft hover:text-ink",
        )}
      >
        {spoilerPage ? (
          <ShieldCheck className="size-4" />
        ) : (
          <Eye className="size-4" />
        )}
        <span className="hidden sm:inline">
          {spoilerPage
            ? `No spoilers past p. ${spoilerPage}`
            : "Spoilers allowed"}
        </span>
        <span className="sm:hidden">
          {spoilerPage ? `p. ${spoilerPage}` : "Spoilers"}
        </span>
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-[19rem] origin-top-right motion-safe:animate-[pop_160ms_var(--ease-out-expo)] rounded-2xl border border-line bg-card p-5 shadow-[0_4px_10px_rgba(20,22,35,0.08),0_24px_48px_-20px_rgba(20,22,35,0.45)]">
          <p className="font-display text-xl font-bold">Still reading?</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            Tell Darwin where you are, and nothing after that page gets spoiled.
          </p>
          <label
            className="mt-5 flex items-baseline justify-between text-sm"
            htmlFor={inputId}
          >
            <span className="font-semibold">I'm on page</span>
            <span className="tabular-nums text-ink-soft">
              <span className="text-base font-semibold text-accent-text">
                {page}
              </span>{" "}
              of {pageCount}
            </span>
          </label>
          <input
            id={inputId}
            type="range"
            min={1}
            max={pageCount}
            value={page}
            onChange={(e) => setDraft(e.target.value)}
            className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full accent-[var(--accent)] [&::-webkit-slider-thumb]:size-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-card [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:shadow-[0_1px_3px_rgba(0,0,0,0.35)]"
            style={{
              background: `linear-gradient(to right, var(--accent) ${pct}%, var(--line-strong) ${pct}%)`,
            }}
          />
          <div className="mt-5 flex justify-between gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                onChange(null);
                setOpen(false);
              }}
            >
              I've finished it
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                onChange(page);
                setOpen(false);
              }}
            >
              Save my page
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
