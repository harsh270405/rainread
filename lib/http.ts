import { ZodError } from "zod";
import { MissingKeyError } from "@/lib/ai/providers";

export function jsonError(message: string, status: number, extra?: object) {
  return Response.json({ error: message, ...extra }, { status });
}

/** Turns thrown errors into JSON responses; logs anything unexpected. */
export function handleError(err: unknown) {
  if (err instanceof ZodError) {
    return jsonError("Invalid request", 400, { issues: err.issues });
  }
  if (err instanceof MissingKeyError) {
    return jsonError(err.message, 400, { code: "missing_key" });
  }
  console.error(err);
  return jsonError("Something went wrong on the server.", 500);
}
