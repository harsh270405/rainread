"use client";

import {
  ArrowLeft,
  BookOpen,
  MessageSquarePlus,
  Trash2,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { use, useCallback, useEffect, useRef, useState } from "react";
import { BookCover } from "@/components/book-cover";
import { ChatThread } from "@/components/chat/chat-thread";
import { SpoilerControl } from "@/components/chat/spoiler-control";
import { DarwinAvatar } from "@/components/darwin-avatar";
import { Button } from "@/components/ui/button";
import { findModel } from "@/lib/ai/models";
import type {
  BookSummary,
  BookUIMessage,
  ConversationSummary,
} from "@/lib/types";
import { api, cn } from "@/lib/utils";

const PdfViewer = dynamic(() => import("@/components/pdf/pdf-viewer"), {
  ssr: false,
});

interface Detail {
  book: BookSummary;
  conversations: ConversationSummary[];
}

export function BookView({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = use(params);
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const selectedId = search.get("c");

  const [detail, setDetail] = useState<Detail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [modelId, setModelId] = useState<string | null>(null);
  const [showPageRefs, setShowPageRefs] = useState(false);
  const [pdfPage, setPdfPage] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Guards against starting two chats at once (dev mode runs effects twice).
  const creating = useRef(false);

  const select = useCallback(
    (id: string) => router.replace(`${pathname}?c=${id}`, { scroll: false }),
    [router, pathname],
  );

  const refresh = useCallback(async () => {
    const d = await api<Detail>(`/api/books/${bookId}`);
    setDetail(d);
    return d;
  }, [bookId]);

  const newChat = useCallback(
    async (current?: Detail) => {
      const d = current ?? detail;
      const convo = await api<ConversationSummary>(
        `/api/books/${bookId}/conversations`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          // Carry the reading position over from the latest chat.
          body: JSON.stringify({
            spoilerPage: d?.conversations[0]?.spoilerPage ?? null,
          }),
        },
      );
      setDetail((prev) =>
        prev
          ? { ...prev, conversations: [convo, ...prev.conversations] }
          : prev,
      );
      select(convo.id);
      setSidebarOpen(false);
    },
    [bookId, detail, select],
  );

  // Load the book and its chats whenever the book changes.
  useEffect(() => {
    refresh().catch((e: Error) => setLoadError(e.message));
    api<{ model: string; showPageRefs: boolean }>("/api/settings")
      .then((s) => {
        setModelId(s.model);
        setShowPageRefs(s.showPageRefs);
      })
      .catch(() => {});
  }, [refresh]);

  // The chat on screen: the one in the address, else the most recent one.
  const loaded = detail?.book.id === bookId ? detail : null;
  const convo =
    loaded?.conversations.find((c) => c.id === selectedId) ??
    loaded?.conversations[0] ??
    null;

  // A book with no chats yet opens straight into a fresh one.
  useEffect(() => {
    if (!loaded || loaded.conversations.length > 0 || creating.current) return;
    creating.current = true;
    newChat(loaded)
      .catch((e: Error) => setLoadError(e.message))
      .finally(() => {
        creating.current = false;
      });
  }, [loaded, newChat]);

  async function updateSpoiler(page: number | null) {
    if (!convo) return;
    const updated = await api<ConversationSummary>(
      `/api/conversations/${convo.id}`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ spoilerPage: page }),
      },
    );
    setDetail((d) =>
      d
        ? {
            ...d,
            conversations: d.conversations.map((c) =>
              c.id === updated.id ? updated : c,
            ),
          }
        : d,
    );
  }

  async function deleteChat(c: ConversationSummary) {
    if (!confirm(`Delete the chat "${c.title}"?`)) return;
    await api(`/api/conversations/${c.id}`, { method: "DELETE" });
    const rest = detail?.conversations.filter((x) => x.id !== c.id) ?? [];
    setDetail((d) => (d ? { ...d, conversations: rest } : d));
    // Deleting the open chat falls through to the next most recent one,
    // or a fresh chat if that was the last.
    if (c.id === convo?.id && rest[0]) select(rest[0].id);
  }

  if (loadError) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-3 p-8 text-center">
        <p className="font-display text-3xl font-bold">
          Couldn't open this book
        </p>
        <p className="max-w-[44ch] text-ink-soft">{loadError}</p>
        <Link
          href="/"
          className="mt-2 inline-flex items-center gap-1.5 font-semibold text-accent-text underline underline-offset-4"
        >
          <ArrowLeft className="size-4" /> Back to your shelf
        </Link>
      </div>
    );
  }
  if (!detail)
    return (
      <div className="flex h-dvh">
        <div className="hidden w-[288px] animate-pulse bg-paper-2 md:block" />
        <p className="m-auto text-ink-soft">Opening the book…</p>
      </div>
    );

  const { book } = detail;
  const model = findModel(modelId);
  const dock = pdfPage != null ? "xl" : "md";
  const docked = dock === "xl" ? "xl:hidden" : "md:hidden";

  return (
    <div className="flex h-dvh overflow-hidden">
      {/* Rail: the book and your chats */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[288px] flex-col border-r border-line bg-paper-2 transition-transform duration-300 ease-out-expo",
          dock === "xl"
            ? "xl:static xl:translate-x-0"
            : "md:static md:translate-x-0",
          sidebarOpen ? "translate-x-0 shadow-lift" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-4 pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-4" /> Shelf
          </Link>
          <Button
            size="icon-sm"
            variant="ghost"
            className={docked}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X className="size-4" />
          </Button>
        </div>

        <div className="px-5 pt-4">
          <button
            type="button"
            onClick={() => setPdfPage(pdfPage ?? 1)}
            className="block w-[7.5rem] cursor-pointer rounded-md transition-transform duration-300 ease-out-expo hover:-translate-y-1"
            aria-label="Read the book"
          >
            <BookCover
              bookId={book.id}
              title={book.title}
              author={book.author}
            />
          </button>
          <h1 className="mt-4 font-display text-[1.65rem] leading-[1.02] font-bold [text-wrap:balance]">
            {book.title}
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            {book.author ? `${book.author} · ` : ""}
            {book.pageCount} pages
          </p>
          <div className="mt-4 flex gap-2">
            <Button variant="primary" size="sm" onClick={() => newChat()}>
              <MessageSquarePlus className="size-4" /> New chat
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPdfPage(pdfPage ?? 1)}
            >
              <BookOpen className="size-4" /> Read
            </Button>
          </div>
        </div>

        <nav
          aria-label="Chats"
          className="mt-6 min-h-0 flex-1 overflow-y-auto px-3 pb-4"
        >
          <p className="px-2 pb-1.5 text-xs font-semibold text-ink-soft">
            Chats with Darwin
          </p>
          <ul className="flex flex-col gap-0.5">
            {detail.conversations.map((c) => (
              <li
                key={c.id}
                className={cn(
                  "group flex items-center rounded-xl text-[15px] transition-colors",
                  c.id === convo?.id
                    ? "bg-card font-semibold shadow-soft"
                    : "text-ink-soft hover:bg-card/60 hover:text-ink",
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    select(c.id);
                    setSidebarOpen(false);
                  }}
                  aria-current={c.id === convo?.id ? "true" : undefined}
                  className="min-w-0 flex-1 cursor-pointer truncate px-3 py-2.5 text-left"
                >
                  {c.title}
                </button>
                <button
                  type="button"
                  onClick={() => deleteChat(c)}
                  aria-label={`Delete chat ${c.title}`}
                  className="mr-1.5 flex size-7 cursor-pointer items-center justify-center rounded-lg text-ink-soft opacity-0 group-hover:opacity-100 hover:bg-danger-soft hover:text-danger focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className={cn("fixed inset-0 z-30 bg-[#1d1815]/35", docked)}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Chat */}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[68px] shrink-0 items-center gap-3 border-b border-line px-3 sm:px-6">
          <button
            type="button"
            className={cn("w-8 shrink-0 cursor-pointer", docked)}
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <BookCover
              bookId={book.id}
              title={book.title}
              author={book.author}
              compact
            />
          </button>
          <DarwinAvatar className="hidden sm:inline-flex" />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="font-semibold">Darwin</p>
            <p className="truncate text-[13px] text-ink-soft">
              {convo && convo.title !== "New chat"
                ? convo.title
                : `has read all ${book.pageCount} pages`}
            </p>
          </div>
          {convo && (
            <SpoilerControl
              spoilerPage={convo.spoilerPage}
              pageCount={book.pageCount}
              onChange={updateSpoiler}
            />
          )}
          {model && (
            <Link
              href="/settings"
              className="hidden h-8 items-center rounded-full border border-line-strong px-3 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink lg:inline-flex"
              title="Change model in Settings"
            >
              {model.label}
            </Link>
          )}
          <Button
            size="icon"
            variant="ghost"
            className={docked}
            onClick={() => setPdfPage(pdfPage ?? 1)}
            aria-label="Open the book"
          >
            <BookOpen className="size-[18px]" />
          </Button>
        </header>
        {!book.fits && (
          <p
            role="alert"
            className="border-b border-danger/20 bg-danger-soft px-5 py-2.5 text-sm text-danger"
          >
            This book is too long for {model?.label ?? "the current model"}.{" "}
            <Link href="/settings" className="font-semibold underline">
              Pick another model
            </Link>
          </p>
        )}
        {convo ? (
          <ConversationLoader
            key={convo.id}
            conversationId={convo.id}
            bookTitle={book.title}
            onCite={showPageRefs ? setPdfPage : undefined}
            onFirstReply={() => refresh().catch(() => {})}
          />
        ) : (
          <div className="flex-1" />
        )}
      </main>

      {/* The book */}
      {pdfPage != null && (
        <section
          aria-label="The book"
          className="fixed inset-0 z-50 flex flex-col bg-card md:static md:z-auto md:w-[42%] md:max-w-[640px] md:border-l md:border-line motion-safe:animate-[bubble-in_260ms_var(--ease-out-expo)]"
        >
          <div className="flex h-[68px] shrink-0 items-center justify-between gap-3 border-b border-line px-4">
            <p className="truncate font-display text-xl font-bold">
              {book.title}
            </p>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setPdfPage(null)}
              aria-label="Close book"
            >
              <X className="size-[18px]" />
            </Button>
          </div>
          <div className="min-h-0 flex-1">
            <PdfViewer
              url={`/api/books/${book.id}/file`}
              page={pdfPage}
              pageCount={book.pageCount}
              onPageChange={setPdfPage}
            />
          </div>
        </section>
      )}
    </div>
  );
}

function ConversationLoader({
  conversationId,
  bookTitle,
  onCite,
  onFirstReply,
}: {
  conversationId: string;
  bookTitle: string;
  onCite?: (page: number) => void;
  onFirstReply: () => void;
}) {
  const [messages, setMessages] = useState<BookUIMessage[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ messages: BookUIMessage[] }>(`/api/conversations/${conversationId}`)
      .then((r) => setMessages(r.messages))
      .catch((e: Error) => setError(e.message));
  }, [conversationId]);

  if (error)
    return (
      <p role="alert" className="m-auto max-w-md p-8 text-center text-danger">
        Couldn't load this chat: {error}
      </p>
    );
  if (!messages) return <div className="flex-1" />;
  return (
    <ChatThread
      conversationId={conversationId}
      initialMessages={messages}
      bookTitle={bookTitle}
      onCite={onCite}
      onFirstReply={onFirstReply}
    />
  );
}
