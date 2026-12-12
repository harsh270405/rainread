import { cn } from "@/lib/utils";

/** Wordmark: a speech bubble with a page fold, and the name. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 28 28" className="size-7" aria-hidden="true">
        <path
          d="M5 6.5A3.5 3.5 0 0 1 8.5 3h11A3.5 3.5 0 0 1 23 6.5v9a3.5 3.5 0 0 1-3.5 3.5H12l-5.2 4.3c-.6.5-1.8.1-1.8-.7Z"
          fill="var(--accent)"
        />
        <path
          d="M10 8.5c1.6-.9 3.2-.9 4 0 .8-.9 2.4-.9 4 0v6c-1.6-.9-3.2-.9-4 0-.8-.9-2.4-.9-4 0Z"
          fill="none"
          stroke="var(--accent-ink)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-[21px] leading-none font-bold tracking-[-0.01em]">
        RainRead
      </span>
    </span>
  );
}
