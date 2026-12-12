"use client";

import { Check, KeyRound } from "lucide-react";
import { useEffect, useState } from "react";
import { MODELS, PROVIDER_LABELS, type ProviderId } from "@/lib/ai/models";
import { api, cn } from "@/lib/utils";

interface SettingsState {
  model: string;
  showPageRefs: boolean;
  providers: Record<ProviderId, boolean>;
}

const KEY_VARS: Record<ProviderId, string> = {
  anthropic: "ANTHROPIC_API_KEY",
  google: "GOOGLE_GENERATIVE_AI_API_KEY",
};

export function SettingsForm() {
  const [state, setState] = useState<SettingsState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    api<SettingsState>("/api/settings")
      .then(setState)
      .catch((e: Error) => setError(e.message));
  }, []);

  async function save(
    change: Partial<Pick<SettingsState, "model" | "showPageRefs">>,
    key: string,
  ) {
    setSaving(key);
    setError(null);
    try {
      setState(
        await api<SettingsState>("/api/settings", {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(change),
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(null);
    }
  }
  const choose = (model: string) => save({ model }, model);

  if (!state)
    return (
      <p className={cn("mt-10", error ? "text-danger" : "text-ink-soft")}>
        {error ? `Couldn't load settings: ${error}` : "Loading…"}
      </p>
    );

  return (
    <div className="mt-10 space-y-10">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      )}
      <section>
        <h2 className="border-b border-line pb-3 font-display text-2xl font-bold">
          Chat
        </h2>
        <div className="mt-4 flex items-center justify-between gap-6 rounded-xl border border-line-strong bg-card px-4 py-3.5">
          <span>
            <span id="page-refs-label" className="block font-semibold">
              Page references
            </span>
            <span className="mt-0.5 block text-sm text-ink-soft">
              Show a small <span className="font-extrabold text-accent">*</span>{" "}
              where Darwin points to a page. Tap it to see the page and open the
              book there.
            </span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={state.showPageRefs}
            aria-labelledby="page-refs-label"
            disabled={saving !== null}
            onClick={() =>
              save({ showPageRefs: !state.showPageRefs }, "showPageRefs")
            }
            className={cn(
              "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 disabled:cursor-wait",
              state.showPageRefs ? "bg-accent" : "bg-line-strong",
            )}
          >
            <span
              className={cn(
                "inline-block size-5 rounded-full bg-card shadow-soft transition-transform duration-200 ease-out-expo",
                state.showPageRefs ? "translate-x-6" : "translate-x-1",
              )}
            />
          </button>
        </div>
      </section>
      {(Object.keys(PROVIDER_LABELS) as ProviderId[]).map((provider) => {
        const hasKey = state.providers[provider];
        return (
          <section key={provider}>
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="font-display text-2xl font-bold">
                {PROVIDER_LABELS[provider]}
              </h2>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                  hasKey ? "bg-ok-soft text-ok" : "bg-paper-2 text-ink-soft",
                )}
              >
                <KeyRound className="size-3" />
                {hasKey ? "Key found" : "No key"}
              </span>
            </div>
            {!hasKey && (
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Add{" "}
                <code className="rounded bg-paper-2 px-1.5 py-0.5 text-[13px] text-ink">
                  {KEY_VARS[provider]}
                </code>{" "}
                to{" "}
                <code className="rounded bg-paper-2 px-1.5 py-0.5 text-[13px] text-ink">
                  .env.local
                </code>{" "}
                and restart the dev server.
              </p>
            )}
            <div className="mt-4 grid gap-2.5">
              {MODELS.filter((m) => m.provider === provider).map((m) => {
                const selected = state.model === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={!hasKey || saving !== null}
                    onClick={() => choose(m.id)}
                    className={cn(
                      "flex cursor-pointer items-center gap-4 rounded-xl border bg-card px-4 py-3.5 text-left transition-[border-color,box-shadow] disabled:cursor-not-allowed disabled:opacity-50",
                      selected
                        ? "border-accent shadow-[0_0_0_1px_var(--accent)]"
                        : "border-line-strong hover:border-ink-soft/60",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full border",
                        selected
                          ? "border-accent bg-accent text-accent-ink"
                          : "border-line-strong",
                      )}
                    >
                      {selected && <Check className="size-3" />}
                    </span>
                    <span>
                      <span className="block font-semibold">{m.label}</span>
                      <span className="mt-0.5 block text-sm text-ink-soft">
                        {m.blurb}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
