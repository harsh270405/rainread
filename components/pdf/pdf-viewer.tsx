"use client";

import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { Button } from "@/components/ui/button";

// Copied into /public by scripts/copy-pdf-worker.mjs (runs on npm install).
pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

export default function PdfViewer({
  url,
  page,
  pageCount,
  onPageChange,
}: {
  url: string;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(480);
  const [draft, setDraft] = useState(String(page));

  useEffect(() => setDraft(String(page)), [page]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(Math.floor(entry.contentRect.width) - 32),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = (p: number) => onPageChange(Math.min(Math.max(p, 1), pageCount));

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-center gap-2 border-b border-line px-3 py-2">
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={() => go(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go(Number(draft) || page);
          }}
          className="flex items-center gap-1 text-sm"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
            className="w-12 rounded-md border border-line-strong bg-card px-1.5 py-0.5 text-center tabular-nums"
            aria-label="Page number"
          />
          <span className="text-ink-soft tabular-nums">/ {pageCount}</span>
        </form>
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={() => go(page + 1)}
          disabled={page >= pageCount}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
      <div ref={box} className="min-h-0 flex-1 overflow-y-auto bg-paper-2 p-4">
        <Document
          file={url}
          loading={
            <Loader2 className="mx-auto mt-10 size-6 animate-spin text-accent-text" />
          }
          error={
            <p className="p-4 text-sm text-danger">Couldn't open the PDF.</p>
          }
        >
          <Page
            pageNumber={page}
            width={Math.max(width, 200)}
            className="mx-auto overflow-hidden rounded-sm shadow-[0_2px_6px_rgba(20,22,35,0.15),0_20px_40px_-20px_rgba(20,22,35,0.5)]"
            loading={<div style={{ height: width * 1.4 }} />}
          />
        </Document>
      </div>
    </div>
  );
}
