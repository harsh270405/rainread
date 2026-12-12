"use client";

import { memo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Citation } from "@/components/chat/citation";
import { DarwinAvatar } from "@/components/darwin-avatar";
import { citationRanges, linkifyCitations } from "@/lib/citations";
import type { BookUIMessage } from "@/lib/types";
import { cn } from "@/lib/utils";

function textOf(message: BookUIMessage) {
  return message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
}

/** Split a reply into chat-sized bubbles at paragraph breaks, keeping lists and quotes with their lead-in. */
export function toBubbles(text: string): string[] {
  const chunks = text.split(/\n{2,}/).filter((c) => c.trim());
  const out: string[] = [];
  for (const c of chunks) {
    const continues = /^\s*([-*+]\s|\d+[.)]\s|>)/.test(c);
    if (continues && out.length) out[out.length - 1] += `\n\n${c}`;
    else out.push(c);
  }
  return out;
}

const DARWIN_BUBBLE =
  "rounded-[20px] bg-bubble px-4 py-3 text-ink shadow-soft motion-safe:animate-[bubble-in_280ms_var(--ease-out-expo)]";

export const MessageBubble = memo(function MessageBubble({
  message,
  onCite,
}: {
  message: BookUIMessage;
  /** Opens the book at a page. Leave it out to hide the page markers. */
  onCite?: (page: number) => void;
}) {
  const text = textOf(message);

  if (message.role === "user") {
    return (
      <div className="flex justify-end pl-12">
        <div className="max-w-[min(85%,34rem)] rounded-[20px_20px_6px_20px] bg-me px-4 py-2.5 leading-relaxed whitespace-pre-wrap text-me-ink shadow-soft motion-safe:animate-[bubble-in_220ms_var(--ease-out-expo)]">
          {text}
        </div>
      </div>
    );
  }

  const bubbles = toBubbles(text);

  return (
    <div className="flex items-end gap-2 pr-2 sm:gap-2.5 sm:pr-16">
      <DarwinAvatar size="sm" className="mb-0.5" />
      <div className="flex min-w-0 flex-col items-start gap-1">
        {bubbles.length === 0 && (
          <div className={DARWIN_BUBBLE}>
            <TypingDots />
          </div>
        )}
        {bubbles.map((b, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: bubbles only grow at the end while streaming
            key={i}
            className={cn(
              DARWIN_BUBBLE,
              "friend-prose max-w-[38rem]",
              i === bubbles.length - 1 ? "rounded-bl-[6px]" : "",
            )}
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ href, children }) => {
                  const ranges = citationRanges(href);
                  // Page references stay in the saved text; they only show
                  // when the reader has them switched on.
                  if (ranges)
                    return onCite ? (
                      <Citation ranges={ranges} onCite={onCite} />
                    ) : null;
                  return (
                    <a href={href} target="_blank" rel="noreferrer">
                      {children}
                    </a>
                  );
                },
              }}
            >
              {linkifyCitations(b)}
            </ReactMarkdown>
          </div>
        ))}
      </div>
    </div>
  );
});

export function TypingDots() {
  return (
    <output
      className="flex h-6 items-center gap-1.5 px-0.5"
      aria-label="Darwin is typing"
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-2 rounded-full bg-ink-soft/60 motion-safe:animate-[typing-dot_1.2s_ease-in-out_infinite]"
          style={{ animationDelay: `${i * 160}ms` }}
        />
      ))}
    </output>
  );
}
