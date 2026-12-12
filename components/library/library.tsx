"use client";

import { ArrowRight, Settings, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BookCover } from "@/components/book-cover";
import { DarwinAvatar } from "@/components/darwin-avatar";
import { UploadZone } from "@/components/library/upload-zone";
import { Logo } from "@/components/logo";
import { Rain } from "@/components/rain";
import { forgetCover } from "@/lib/pdf-cover";
import type { BookSummary } from "@/lib/types";
import { api, formatTokens } from "@/lib/utils";
import heroRain from "@/public/images/hero-rain.jpg";

const nf = new Intl.NumberFormat("en");
const plural = (n: number, word: string) =>
  `${nf.format(n)} ${word}${n === 1 ? "" : "s"}`;

export function Library() {
  const [books, setBooks] = useState<BookSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<BookSummary[]>("/api/books")
      .then(setBooks)
      .catch((e: Error) => setError(e.message));
  }, []);

  async function remove(book: BookSummary) {
    if (
      !confirm(
        `Remove "${book.title}" and all its chats? This can't be undone.`,
      )
    )
      return;
    await api(`/api/books/${book.id}`, { method: "DELETE" });
    forgetCover(book.id);
    setBooks((bs) => bs?.filter((b) => b.id !== book.id) ?? null);
  }

  const added = (b: BookSummary) => setBooks((bs) => [b, ...(bs ?? [])]);
  const latest =
    books?.find((b) => b.conversationCount > 0) ?? books?.[0] ?? null;

  return (
    <>
      {/* Hero: a rainy window, lamp-warm */}
      <section className="relative m-2.5 h-[min(76vh,640px)] min-h-[500px] overflow-hidden rounded-[22px] bg-[#3a3a38] sm:m-3.5">
        <Image
          src={heroRain}
          alt=""
          priority
          placeholder="blur"
          sizes="100vw"
          className="absolute inset-0 size-full object-cover object-[center_60%]"
        />
        <div className="absolute inset-0 bg-[radial-gradient(110%_85%_at_88%_105%,rgba(233,152,60,0.62),transparent_58%),linear-gradient(90deg,rgba(22,17,13,0.62),rgba(22,17,13,0.15)_55%,transparent),linear-gradient(180deg,rgba(22,17,13,0.4),transparent_30%,transparent_60%,rgba(22,17,13,0.5))]" />
        <Rain className="absolute inset-0 size-full" />

        <nav className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 pt-5 text-white sm:px-7">
          <Link href="/" aria-label="RainRead home" className="rounded-md">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/settings"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-white/40 bg-white/10 px-4 text-sm font-medium backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <Settings className="size-4" />
              <span className="hidden sm:inline">Settings</span>
            </Link>
          </div>
        </nav>

        <div className="absolute bottom-[calc(clamp(56px,13.6vw,280px)*0.69+1.5rem)] left-5 z-10 max-w-[25rem] text-white sm:left-8">
          <p className="text-[15px] font-semibold text-[#f8cf94]">
            The kind of day books were made for.
          </p>
          <p className="mt-2 text-lg leading-relaxed sm:text-xl">
            Curl up, open a book, and talk it over with a friend who can't wait
            to hear what you thought.
          </p>
        </div>

        <figure className="absolute top-[24%] right-6 z-10 hidden w-[19rem] rounded-[20px_20px_20px_6px] bg-bubble p-4 text-ink shadow-lift lg:block motion-safe:animate-[bubble-in_600ms_var(--ease-out-expo)_300ms_both]">
          <figcaption className="mb-1.5 flex items-center gap-2 text-[13px] font-semibold">
            <DarwinAvatar size="sm" /> Darwin
          </figcaption>
          <p className="text-[15px] leading-snug">
            Okay, I just finished it and that ending got me. I need to talk to
            someone. Where are you up to?
          </p>
        </figure>

        <h1 className="display-tight pointer-events-none absolute inset-x-0 -bottom-[0.11em] z-10 px-3 font-display text-[clamp(56px,13.6vw,280px)] leading-[0.8] font-extrabold tracking-[-0.015em] whitespace-nowrap text-paper uppercase sm:px-5">
          Book club of two
        </h1>
      </section>

      {/* Pick up where you left off, or add a book */}
      <section
        aria-label="Continue reading"
        className="mx-auto grid max-w-[1400px] gap-3 px-2.5 pt-3 sm:px-3.5 md:grid-cols-[1.65fr_1fr] md:gap-3.5"
      >
        <div className="flex items-center gap-4 rounded-[20px] bg-card px-4 py-3.5 shadow-soft">
          {latest ? (
            <>
              <Link
                href={`/books/${latest.id}`}
                className="w-12 shrink-0 transition-transform duration-300 ease-out-expo hover:-translate-y-1 sm:w-14"
              >
                <BookCover
                  bookId={latest.id}
                  title={latest.title}
                  author={latest.author}
                  compact
                />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-accent-text">
                  {latest.conversationCount > 0
                    ? "Pick up where you left off"
                    : "Newest on your shelf"}
                </p>
                <p className="truncate font-display text-xl leading-tight font-bold">
                  {latest.title}
                </p>
                <p className="truncate text-[13px] text-ink-soft">
                  {latest.author ? `${latest.author} · ` : ""}
                  {latest.pageCount} pages
                </p>
              </div>
              <Link
                href={`/books/${latest.id}`}
                aria-label={
                  latest.conversationCount > 0
                    ? "Keep talking"
                    : "Talk to Darwin"
                }
                className="inline-flex size-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-ink text-sm font-semibold text-paper transition-transform active:scale-[0.97] sm:w-auto sm:px-4"
              >
                <span className="hidden sm:inline">
                  {latest.conversationCount > 0
                    ? "Keep talking"
                    : "Talk to Darwin"}
                </span>
                <ArrowRight className="size-4" />
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-4 py-2">
              <DarwinAvatar size="lg" />
              <div>
                <p className="font-display text-2xl leading-tight font-bold">
                  {books === null
                    ? "Finding your books…"
                    : "Bring Darwin a book"}
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  Add a PDF and Darwin will read every page before you say hi.
                </p>
              </div>
            </div>
          )}
        </div>
        <UploadZone onUploaded={added} />
      </section>

      {/* The shelf */}
      <section
        aria-labelledby="shelf-heading"
        className="mx-auto max-w-[1400px] px-5 pt-12 pb-24 sm:px-8"
      >
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2
            id="shelf-heading"
            className="font-display text-4xl font-bold tracking-[-0.01em]"
          >
            Your shelf
          </h2>
          {books && books.length > 0 && (
            <p className="text-sm text-ink-soft">
              {plural(books.length, "book")} read by Darwin
            </p>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            Couldn't load your shelf: {error}
          </p>
        )}

        {books?.length === 0 && (
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-end">
            <div
              className="relative flex items-end gap-1.5 px-4"
              aria-hidden="true"
            >
              {[
                ["#8c3b2e", 132],
                ["#2f5d50", 150],
                ["#9a6b2f", 120],
              ].map(([c, hgt], i) => (
                <div
                  key={c}
                  className="w-7 rounded-[3px] shadow-soft"
                  style={{
                    background: c as string,
                    height: hgt as number,
                    transform:
                      i === 2 ? "rotate(8deg) translate(6px, 4px)" : undefined,
                  }}
                />
              ))}
              <div className="absolute inset-x-0 -bottom-3 h-3 rounded-sm bg-[linear-gradient(180deg,#b98a5e,#8f6542)] shadow-soft" />
            </div>
            <div className="pb-1">
              <p className="text-lg font-semibold">Nothing on the shelf yet</p>
              <p className="mt-1 max-w-[44ch] text-ink-soft">
                Add the last book you couldn't put down, and Darwin will read it
                cover to cover.
              </p>
            </div>
          </div>
        )}

        {books && books.length > 0 && (
          <ul className="grid grid-cols-2 gap-y-12 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {books.map((book) => (
              <li key={book.id} className="group relative px-3 sm:px-4">
                <Link
                  href={`/books/${book.id}`}
                  className="relative block rounded-md focus-visible:outline-offset-4"
                >
                  <span className="relative block pb-3">
                    <BookCover
                      bookId={book.id}
                      title={book.title}
                      author={book.author}
                      className="relative z-[1] origin-bottom transition-transform duration-300 ease-out-expo group-hover:-translate-y-2 group-hover:-rotate-2"
                    />
                    {/* A run of wooden shelf under each row */}
                    <span
                      aria-hidden="true"
                      className="absolute -inset-x-3 bottom-0 h-3 bg-[linear-gradient(180deg,#c49a6c,#94693f)] shadow-[0_8px_14px_-8px_rgb(var(--shadow)/0.6)] sm:-inset-x-4"
                    />
                  </span>
                  <span className="mt-4 block line-clamp-2 font-semibold leading-snug">
                    {book.title}
                  </span>
                  <span
                    className="mt-0.5 block text-[13px] text-ink-soft"
                    title={`About ${formatTokens(book.tokenEstimate)} tokens`}
                  >
                    {book.pageCount} pages
                    {book.conversationCount > 0 &&
                      ` · ${book.conversationCount} ${book.conversationCount === 1 ? "chat" : "chats"}`}
                  </span>
                  {!book.fits && (
                    <span className="mt-1 block text-[13px] font-medium text-danger">
                      Too long for the current model
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() => remove(book)}
                  aria-label={`Remove ${book.title}`}
                  className="absolute top-2 right-5 z-[2] flex size-8 cursor-pointer items-center justify-center rounded-full bg-card text-ink opacity-0 shadow-soft transition-opacity group-hover:opacity-100 hover:text-danger focus-visible:opacity-100 sm:right-6 [@media(hover:none)]:opacity-100"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
