/** Client-safe model catalog (no SDK imports, so the UI can use it too). */
export type ProviderId = "anthropic" | "google";

export interface ModelInfo {
  id: string;
  provider: ProviderId;
  label: string;
  blurb: string;
  contextTokens: number;
}

export const MODELS: ModelInfo[] = [
  {
    id: "claude-sonnet-5-5",
    provider: "anthropic",
    label: "Claude Sonnet 5.5",
    blurb: "Warm, sharp reader. The best balance of depth and cost.",
    contextTokens: 1_000_000,
  },
  {
    id: "claude-opus-5-5",
    provider: "anthropic",
    label: "Claude Opus 5.5",
    blurb: "Deepest analysis of themes and subtext. Costs about 2× Sonnet.",
    contextTokens: 1_000_000,
  },
  {
    id: "claude-haiku-5-5",
    provider: "anthropic",
    label: "Claude Haiku 5.5",
    blurb: "Quick and very cheap. Lighter on nuance.",
    contextTokens: 1_000_000,
  },
  {
    id: "gemini-4-carbon",
    provider: "google",
    label: "Gemini 4 Carbon",
    blurb: "Google's flagship long-context model.",
    contextTokens: 1_000_000,
  },
  {
    id: "gemini-3.8-flash",
    provider: "google",
    label: "Gemini 3.8 Flash",
    blurb: "Fast and inexpensive.",
    contextTokens: 1_000_000,
  },
];

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  anthropic: "Anthropic",
  google: "Google",
};

export function findModel(
  id: string | null | undefined,
): ModelInfo | undefined {
  return MODELS.find((m) => m.id === id);
}
