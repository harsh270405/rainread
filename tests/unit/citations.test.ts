import { describe, expect, it } from "vitest";
import {
  citationPage,
  citationRanges,
  linkifyCitations,
} from "@/lib/citations";

describe("linkifyCitations", () => {
  it("turns page citations into cite links attached to the word before", () => {
    expect(linkifyCitations("See [p. 42] and [p.7].")).toBe(
      "See[*](#cite-42) and[*](#cite-7).",
    );
  });

  it("merges citations that sit side by side, folding neighbours into ranges", () => {
    expect(linkifyCitations("like dirt [p. 4] [p. 21], [p. 22]. Then")).toBe(
      "like dirt[*](#cite-4,21-22). Then",
    );
    expect(linkifyCitations("born [p. 27][p. 21][p. 21]")).toBe(
      "born[*](#cite-21,27)",
    );
  });

  it("keeps ranges and lists inside one bracket as a single marker", () => {
    expect(linkifyCitations("by the creek [p. 239-240], or")).toBe(
      "by the creek[*](#cite-239-240), or",
    );
    expect(linkifyCitations("x [pp. 12–14] y")).toBe("x[*](#cite-12-14) y");
    expect(linkifyCitations("x [p. 239-40]")).toBe("x[*](#cite-239-240)");
    expect(linkifyCitations("x [p. 3, 9]")).toBe("x[*](#cite-3,9)");
    expect(linkifyCitations("x [pages 5 and 6] [P. 30]")).toBe(
      "x[*](#cite-5-6,30)",
    );
  });

  it("leaves existing markdown links alone", () => {
    expect(linkifyCitations("[p. 3](https://example.com)")).toBe(
      "[p. 3](https://example.com)",
    );
  });
});

describe("citationRanges", () => {
  it("reads every range from a cite link", () => {
    expect(citationRanges("#cite-12")).toEqual([{ from: 12, to: 12 }]);
    expect(citationRanges("#cite-4,21-22")).toEqual([
      { from: 4, to: 4 },
      { from: 21, to: 22 },
    ]);
    expect(citationRanges("https://example.com")).toBeNull();
    expect(citationPage("#cite-9-10,40")).toBe(9);
    expect(citationPage(undefined)).toBeNull();
  });
});
