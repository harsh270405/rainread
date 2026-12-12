"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { ArrowUp, Square } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { MessageBubble, TypingDots } from "@/components/chat/message-bubble";
import { DarwinAvatar } from "@/components/darwin-avatar";
import { Button } from "@/components/ui/button";
import type { BookUIMessage } from "@/lib/types";

const STARTERS = [
  "So… what did you make of the ending?",
  "Who's your favourite character, and why?",
  "Which scene do you think matters most?",
  "What's the book really about, underneath the plot?",
];

export function ChatThread({
  conversationId,
  initialMessages,
  bookTitle,
  onCite,
  onFirstReply,
}: {
  conversationId: string;
  initialMessages: BookUIMessage[];
  bookTitle: string;
  onCite?: (page: number) => void;
  onFirstReply: () => void;
}) {
  const [input, setInput] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const firstReplyPending = useRef(initialMessages.length === 0);

  const transport = useMemo(
    () =>
      new DefaultChatTransport<BookUIMessage>({
        api: "/api/chat",
        // The server keeps the history; send only the new message.
        prepareSendMessagesRequest: ({ id, messages }) => ({
          body: { id, message: messages.at(-1) },
        }),
      }),
    [],
  );

  const {
    messages,
    sendMessage,
    status,
    stop,
    error,
    setMessages,
    clearError,
  } = useChat<BookUIMessage>({
    id: conversationId,
    messages: initialMessages,
    transport,
    onFinish: () => {
      if (firstReplyPending.current) {
        firstReplyPending.current = false;
        onFirstReply();
      }
    },
  });

  const busy = status === "submitted" || status === "streaming";

  // Keep the newest message in view while streaming.
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll whenever messages change
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: resize when the text changes
  useEffect(() => {
    const t = textarea.current;
    if (!t) return;
    t.style.height = "auto";
    t.style.height = `${Math.min(t.scrollHeight, 200)}px`;
  }, [input]);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    clearError();
    sendMessage({ text: trimmed });
    setInput("");
  }

  function retry() {
    // Put the failed question back in the composer.
    const last = messages.at(-1);
    if (last?.role === "user") {
      setMessages(messages.slice(0, -1));
      setInput(
        last.parts.map((p) => (p.type === "text" ? p.text : "")).join(""),
      );
    }
    clearError();
    textarea.current?.focus();
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-[780px] flex-col gap-5 px-4 py-8 sm:px-8">
          {messages.length === 0 && (
            <div className="flex flex-col gap-4">
              <p className="self-center text-xs text-ink-soft">
                Darwin finished the book. Say hello.
              </p>
              <div className="flex items-end gap-2 pr-2 sm:gap-2.5 sm:pr-16">
                <DarwinAvatar size="sm" className="mb-0.5" />
                <div className="flex flex-col items-start gap-1">
                  <div className="rounded-[20px] bg-bubble px-4 py-3 shadow-soft">
                    Hey! I just read every page of{" "}
                    <em className="font-semibold not-italic">{bookTitle}</em>{" "}
                    and I've been dying to talk about it.
                  </div>
                  <div className="rounded-[20px_20px_20px_6px] bg-bubble px-4 py-3 shadow-soft">
                    Where are you up to? Or just pick something:
                  </div>
                </div>
              </div>
              <ul className="flex flex-wrap gap-2 pl-[2.375rem]">
                {STARTERS.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => send(s)}
                      className="cursor-pointer rounded-full border border-line-strong bg-card/70 px-4 py-2 text-[15px] font-medium transition-[border-color,background-color,transform] duration-150 hover:border-accent hover:bg-accent-soft active:scale-[0.97]"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} onCite={onCite} />
          ))}
          {status === "submitted" && messages.at(-1)?.role !== "assistant" && (
            <div className="flex items-end gap-2.5">
              <DarwinAvatar size="sm" className="mb-0.5" />
              <div className="flex flex-col items-start gap-1">
                <div className="rounded-[20px_20px_20px_6px] bg-bubble px-4 py-3 shadow-soft">
                  <TypingDots />
                </div>
                {messages.length <= 1 && (
                  <p className="pl-2 text-xs text-ink-soft">
                    Opening the book first, so this one takes a moment.
                  </p>
                )}
              </div>
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="mx-auto max-w-md rounded-2xl border border-danger/25 bg-danger-soft px-4 py-3 text-center text-[15px] text-danger"
            >
              <p>{error.message || "Something went wrong."}</p>
              <button
                type="button"
                onClick={retry}
                className="mt-1 cursor-pointer font-semibold underline underline-offset-4"
              >
                Edit and try again
              </button>
            </div>
          )}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mx-auto w-full max-w-[780px] px-4 pb-4 sm:px-8 sm:pb-5"
      >
        <div className="flex items-end gap-2 rounded-[26px] border border-line bg-card py-1.5 pr-1.5 pl-5 shadow-lift transition-[border-color,box-shadow] duration-200 focus-within:border-accent focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_18%,transparent),var(--shadow-lift)]">
          <textarea
            ref={textarea}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            aria-label="Message Darwin"
            placeholder="Message Darwin…"
            className="max-h-[200px] min-h-10 flex-1 resize-none bg-transparent py-2 text-[16px] outline-none placeholder:text-ink-soft focus-visible:outline-none"
          />
          {busy ? (
            <Button
              size="icon"
              variant="secondary"
              onClick={stop}
              aria-label="Stop"
              className="size-10"
            >
              <Square className="size-3.5 fill-current" />
            </Button>
          ) : (
            <Button
              type="submit"
              size="icon"
              variant="accent"
              disabled={!input.trim()}
              aria-label="Send"
              className="size-10"
            >
              <ArrowUp className="size-5" strokeWidth={2.5} />
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
