import "server-only";
import {
  type AnthropicLanguageModelOptions,
  createAnthropic,
} from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { LanguageModel } from "ai";
import { env } from "@/lib/env";
import { fakeModel } from "./fake-model";
import { findModel, MODELS, type ModelInfo, type ProviderId } from "./models";

export function providerKey(provider: ProviderId): string | undefined {
  const e = env();
  return provider === "anthropic"
    ? e.ANTHROPIC_API_KEY
    : (e.GOOGLE_GENERATIVE_AI_API_KEY ?? e.GEMINI_API_KEY);
}

export function availableProviders(): Record<ProviderId, boolean> {
  if (env().RAINREAD_FAKE_AI === "1") return { anthropic: true, google: true };
  return {
    anthropic: Boolean(providerKey("anthropic")),
    google: Boolean(providerKey("google")),
  };
}

/** The model to use when the user hasn't picked one (or picked one without a key). */
export function resolveModel(saved: string | null | undefined): ModelInfo {
  const available = availableProviders();
  const candidates = [
    findModel(saved),
    findModel(env().DEFAULT_MODEL),
    ...MODELS,
  ];
  return (
    candidates.find((m) => m && available[m.provider]) ??
    findModel(saved) ??
    MODELS[0]
  );
}

export function languageModel(model: ModelInfo): LanguageModel {
  if (env().RAINREAD_FAKE_AI === "1") return fakeModel();
  const apiKey = providerKey(model.provider);
  if (!apiKey) {
    throw new MissingKeyError(model.provider);
  }
  return model.provider === "anthropic"
    ? createAnthropic({ apiKey })(model.id)
    : createGoogleGenerativeAI({ apiKey })(model.id);
}

/** Per-provider request options for a chat turn. */
export function chatProviderOptions(model: ModelInfo) {
  if (model.provider !== "anthropic") return undefined;
  return {
    anthropic: {
      // Conversation, not hard reasoning: medium keeps replies quick and cheaper.
      effort: "medium",
      // Server-side fallback if a safety classifier declines a turn (not offered for Haiku).
      ...(model.id === "claude-haiku-5-5"
        ? {}
        : { fallbacks: "default" as const }),
    } satisfies AnthropicLanguageModelOptions,
  };
}

export class MissingKeyError extends Error {
  constructor(public provider: ProviderId) {
    super(
      provider === "anthropic"
        ? "No Anthropic API key. Add ANTHROPIC_API_KEY to .env.local."
        : "No Google API key. Add GOOGLE_GENERATIVE_AI_API_KEY to .env.local.",
    );
  }
}
