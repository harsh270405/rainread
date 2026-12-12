import { describe, expect, it } from "vitest";
import {
  CONTEXT_RESERVE_TOKENS,
  estimateTokens,
  fitsInContext,
} from "@/lib/ai/tokens";

describe("tokens", () => {
  it("estimates about four characters per token", () => {
    expect(estimateTokens("a".repeat(400))).toBe(100);
  });

  it("keeps room for the conversation", () => {
    expect(fitsInContext(1_000_000 - CONTEXT_RESERVE_TOKENS, 1_000_000)).toBe(
      true,
    );
    expect(
      fitsInContext(1_000_000 - CONTEXT_RESERVE_TOKENS + 1, 1_000_000),
    ).toBe(false);
  });
});
