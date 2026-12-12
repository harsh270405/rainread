import { describe, expect, it } from "vitest";
import { buildBookBlock, buildSpoilerBlock, PERSONA } from "@/lib/ai/prompt";

const book = {
  title: "Test Book",
  author: "A. Writer",
  pageCount: 3,
  pages: [
    { pageNumber: 1, text: "It was a dark night." },
    { pageNumber: 2, text: "   " },
    { pageNumber: 3, text: "The end." },
  ],
};

describe("buildBookBlock", () => {
  it("includes the persona, title, author and page-marked text", () => {
    const block = buildBookBlock(book);
    expect(block.startsWith(PERSONA)).toBe(true);
    expect(block).toContain('"Test Book" by A. Writer, 3 pages');
    expect(block).toContain("[p. 1]\nIt was a dark night.");
    expect(block).toContain("[p. 3]\nThe end.");
  });

  it("skips blank pages", () => {
    expect(buildBookBlock(book)).not.toContain("[p. 2]");
  });

  it("is deterministic, so the prompt cache prefix stays stable", () => {
    expect(buildBookBlock(book)).toBe(buildBookBlock(structuredClone(book)));
  });
});

describe("buildSpoilerBlock", () => {
  it("allows everything when there is no limit", () => {
    expect(buildSpoilerBlock(null, 300)).toMatch(/discuss anything freely/i);
  });

  it("treats a limit at or past the last page as finished", () => {
    expect(buildSpoilerBlock(300, 300)).toMatch(/discuss anything freely/i);
  });

  it("names the reader's page and forbids later pages", () => {
    const block = buildSpoilerBlock(42, 300);
    expect(block).toContain("page 42 of 300");
    expect(block).toContain("after page 42");
  });
});
