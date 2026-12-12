import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/lib/env";

/**
 * File storage for uploaded PDFs. Local disk for now; swap this module for
 * Vercel Blob / S3 / R2 when hosting, keeping the same three functions.
 */
const KEY_RE = /^[A-Za-z0-9_-]+\.pdf$/;

function resolveKey(key: string): string {
  if (!KEY_RE.test(key)) throw new Error("Invalid storage key");
  const dir = path.resolve(
    /*turbopackIgnore: true*/ process.cwd(),
    env().UPLOAD_DIR,
  );
  const file = path.resolve(/*turbopackIgnore: true*/ dir, key);
  if (!file.startsWith(dir + path.sep)) throw new Error("Invalid storage key");
  return file;
}

export async function putFile(key: string, data: Uint8Array): Promise<void> {
  const file = resolveKey(key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
}

export async function getFile(key: string): Promise<Uint8Array> {
  return new Uint8Array(await readFile(resolveKey(key)));
}

export async function deleteFile(key: string): Promise<void> {
  await rm(resolveKey(key), { force: true });
}
