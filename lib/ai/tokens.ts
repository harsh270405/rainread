/**
 * Rough token estimate (~4 characters per token for English prose). Good enough
 * to decide whether a book fits in a model's context; providers report exact
 * usage after each call.
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/** Room kept free for the persona prompt, chat history, thinking and the reply. */
export const CONTEXT_RESERVE_TOKENS = 80_000;

export function fitsInContext(bookTokens: number, contextTokens: number) {
  return bookTokens + CONTEXT_RESERVE_TOKENS <= contextTokens;
}
