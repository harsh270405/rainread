import "server-only";
import { extractText, getDocumentProxy, getMeta } from "unpdf";

export interface ExtractedPdf {
  pageCount: number;
  pages: { pageNumber: number; text: string }[];
  title: string | null;
  author: string | null;
}

/** Tidy pdf.js text: collapse runs of spaces, trim lines, cap blank lines. */
export function normalizePageText(text: string): string {
  return text
    .replace(/\r/g, "")
    .replace(/[ \t ]+/g, " ")
    .split("\n")
    .map((l) => l.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function extractPdf(data: Uint8Array): Promise<ExtractedPdf> {
  // pdf.js may detach the buffer it is given, so hand it a copy.
  const pdf = await getDocumentProxy(new Uint8Array(data));
  {
    const { totalPages, text } = await extractText(pdf, { mergePages: false });
    let title: string | null = null;
    let author: string | null = null;
    try {
      const { info } = await getMeta(pdf);
      title =
        typeof info.Title === "string" && info.Title.trim()
          ? info.Title.trim()
          : null;
      author =
        typeof info.Author === "string" && info.Author.trim()
          ? info.Author.trim()
          : null;
    } catch {
      // Metadata is optional.
    }
    return {
      pageCount: totalPages,
      pages: text.map((t, i) => ({
        pageNumber: i + 1,
        text: normalizePageText(t),
      })),
      title,
      author,
    };
  }
}
