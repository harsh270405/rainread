import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { extractPdf, normalizePageText } = await import("@/lib/pdf/extract");

describe("normalizePageText", () => {
  it("collapses spaces and blank lines", () => {
    expect(normalizePageText("  Hello   world \r\n\n\n\n Next  ")).toBe(
      "Hello world\n\nNext",
    );
  });
});

describe("extractPdf", () => {
  it("reads every page of a PDF", async () => {
    const data = new Uint8Array(
      readFileSync(path.join(__dirname, "../fixtures/two-pages.pdf")),
    );
    const pdf = await extractPdf(data);
    expect(pdf.pageCount).toBe(2);
    expect(pdf.pages[0].text).toContain("Chapter One");
    expect(pdf.pages[1].text).toContain("Chapter Two");
  });
});
