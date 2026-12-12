import { cn } from "@/lib/utils";

const SIZES = {
  sm: "size-7",
  md: "size-9",
  lg: "size-11",
} as const;

/**
 * Darwin: a fox reading in his armchair on a rainy night.
 */
export function DarwinAvatar({
  size = "md",
  className,
}: {
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      className={cn("relative inline-flex shrink-0", SIZES[size], className)}
      aria-hidden="true"
    >
      {/* biome-ignore lint/performance/noImgElement: a tiny static avatar; one cached file reused everywhere */}
      <img
        src="/images/darwin.webp"
        alt=""
        width={192}
        height={192}
        decoding="async"
        draggable={false}
        className="block size-full rounded-full bg-[#3a2c22] object-cover ring-1 ring-black/10"
      />
    </span>
  );
}
