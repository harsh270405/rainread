"use client";

import { Loader2, Plus } from "lucide-react";
import { useRef, useState } from "react";
import type { BookSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

type Phase =
  | { kind: "idle" }
  | { kind: "uploading"; pct: number }
  | { kind: "reading" };

function upload(
  file: File,
  onProgress: (pct: number) => void,
  onUploaded: () => void,
) {
  return new Promise<BookSummary>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/books");
    xhr.upload.onprogress = (e) =>
      e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.upload.onload = onUploaded;
    xhr.onload = () => {
      const body = JSON.parse(xhr.responseText || "{}");
      if (xhr.status >= 200 && xhr.status < 300) resolve(body);
      else reject(new Error(body.error ?? `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () =>
      reject(new Error("Upload failed. Is the server running?"));
    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}

export function UploadZone({
  onUploaded,
  className,
}: {
  onUploaded: (book: BookSummary) => void;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = phase.kind !== "idle";

  async function handle(file: File | undefined) {
    if (!file || busy) return;
    setError(null);
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("That isn't a PDF. Choose a .pdf file of the book.");
      return;
    }
    setPhase({ kind: "uploading", pct: 0 });
    try {
      const book = await upload(
        file,
        (pct) => setPhase({ kind: "uploading", pct }),
        () => setPhase({ kind: "reading" }),
      );
      onUploaded(book);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setPhase({ kind: "idle" });
      if (input.current) input.current.value = "";
    }
  }

  const pct =
    phase.kind === "uploading" ? phase.pct : phase.kind === "reading" ? 1 : 0;

  return (
    <div className={className}>
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handle(e.dataTransfer.files[0]);
        }}
        className={cn(
          "group relative flex h-full w-full cursor-pointer items-center gap-3.5 overflow-hidden rounded-[20px] border-[1.5px] border-dashed border-line-strong bg-paper-2/60 px-4 py-3.5 text-left transition-[border-color,background-color] duration-200 hover:border-accent hover:bg-card",
          dragging && "border-accent bg-accent-soft",
          busy && "cursor-wait",
        )}
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink transition-transform duration-200 group-hover:scale-105">
          {busy ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <Plus className="size-5" strokeWidth={2.5} />
          )}
        </span>
        <span className="min-w-0">
          <span className="block font-semibold">
            {phase.kind === "uploading"
              ? `Uploading… ${Math.round(phase.pct * 100)}%`
              : phase.kind === "reading"
                ? "Darwin is reading every page…"
                : dragging
                  ? "Let go to add it"
                  : "Add a book"}
          </span>
          <span className="block text-[13px] text-ink-soft">
            {busy
              ? "A long book takes a few seconds."
              : "Drop a PDF or click to choose"}
          </span>
        </span>
        {busy && (
          <span className="absolute inset-x-0 bottom-0 h-1 bg-paper-2">
            <span
              className="block h-full bg-accent transition-[width] duration-300"
              style={{ width: `${Math.max(pct * 100, 4)}%` }}
            />
          </span>
        )}
      </button>
      <input
        ref={input}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => handle(e.target.files?.[0])}
      />
      {error && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      )}
    </div>
  );
}
