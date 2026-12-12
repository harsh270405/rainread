import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";

/** Header for inner pages (settings): logo, and a way back to the shelf. */
export function AppHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
      <Link href="/" className="rounded-md" aria-label="RainRead home">
        <Logo />
      </Link>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:bg-paper-2 hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Shelf
      </Link>
    </header>
  );
}
