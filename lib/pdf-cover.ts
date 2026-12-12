"use client";

/**
 * Renders a book's first PDF page into a small JPEG, once, and remembers it
 * in localStorage. Renders run one at a time so a big shelf doesn't stall.
 */

const PREFIX = "rainread:cover:v1:";
const WIDTH = 360;

let queue: Promise<unknown> = Promise.resolve();
const inflight = new Map<string, Promise<string | null>>();

export function cachedCover(bookId: string): string | null {
  try {
    return localStorage.getItem(PREFIX + bookId);
  } catch {
    return null;
  }
}

export function forgetCover(bookId: string) {
  try {
    localStorage.removeItem(PREFIX + bookId);
  } catch {}
}

async function render(bookId: string): Promise<string | null> {
  const { pdfjs } = await import("react-pdf");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({ url: `/api/books/${bookId}/file` });
  const doc = await task.promise;
  try {
    const page = await doc.getPage(1);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: WIDTH / base.width });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    const url = canvas.toDataURL("image/jpeg", 0.82);
    try {
      localStorage.setItem(PREFIX + bookId, url);
    } catch {
      // Storage full: still show it this session.
    }
    return url;
  } finally {
    task.destroy();
  }
}

export function loadCover(bookId: string): Promise<string | null> {
  const hit = cachedCover(bookId);
  if (hit) return Promise.resolve(hit);
  const existing = inflight.get(bookId);
  if (existing) return existing;
  const job = queue.then(() => render(bookId)).catch(() => null);
  queue = job;
  inflight.set(bookId, job);
  return job;
}
