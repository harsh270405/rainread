import { z } from "zod";

const schema = z.object({
  // Keeps the file name from before the RainRead rename, so existing libraries still load.
  DATABASE_URL: z.string().default("file:data/bookchat.db"),
  DATABASE_AUTH_TOKEN: z.string().optional(),
  UPLOAD_DIR: z.string().default("data/uploads"),
  ANTHROPIC_API_KEY: z.string().optional(),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  DEFAULT_MODEL: z.string().optional(),
  /** "1" swaps in a scripted model, for end-to-end tests. */
  RAINREAD_FAKE_AI: z.string().optional(),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

/** Server-only, validated environment. Empty strings count as unset. */
export function env(): Env {
  if (!cached) {
    const raw = Object.fromEntries(
      Object.entries(process.env).filter(([, v]) => v !== ""),
    );
    cached = schema.parse(raw);
  }
  return cached;
}
