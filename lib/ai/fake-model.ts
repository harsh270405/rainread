import "server-only";
import { MockLanguageModelV4, simulateReadableStream } from "ai/test";

/**
 * A scripted model for end-to-end tests (RAINREAD_FAKE_AI=1), so the UI can be
 * exercised without API keys or cost.
 */
export function fakeModel() {
  const words =
    "I'm your test-mode book friend. The very first page sets the mood [p. 1], and the second one pays it off [p. 2]. What did you think?".split(
      /(?<= )/,
    );
  return new MockLanguageModelV4({
    provider: "fake",
    modelId: "fake",
    doStream: async () => ({
      stream: simulateReadableStream({
        initialDelayInMs: 50,
        chunkDelayInMs: 10,
        chunks: [
          { type: "text-start", id: "t" },
          ...words.map((delta) => ({
            type: "text-delta" as const,
            id: "t",
            delta,
          })),
          { type: "text-end", id: "t" },
          {
            type: "finish",
            finishReason: { unified: "stop", raw: undefined },
            usage: {
              inputTokens: {
                total: 100,
                noCache: 100,
                cacheRead: undefined,
                cacheWrite: undefined,
              },
              outputTokens: {
                total: words.length,
                text: words.length,
                reasoning: undefined,
              },
            },
          },
        ],
      }),
    }),
  });
}
