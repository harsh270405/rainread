import { connection } from "next/server";
import { estimateTokens } from "@/lib/ai/tokens";
import { listBooks } from "@/lib/books";
import { getDb, LOCAL_USER_ID, schema } from "@/lib/db";
import { handleError, jsonError } from "@/lib/http";
import { extractPdf } from "@/lib/pdf/extract";
import { deleteFile, putFile } from "@/lib/storage";

const MAX_BYTES = 200 * 1024 * 1024;

export async function GET() {
  await connection();
  try {
    return Response.json(await listBooks());
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: Request) {
  let fileKey: string | null = null;
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return jsonError("No file uploaded.", 400);
    if (file.size > MAX_BYTES)
      return jsonError("That PDF is over 200 MB.", 413);

    const data = new Uint8Array(await file.arrayBuffer());
    const magic = new TextDecoder().decode(data.subarray(0, 5));
    if (magic !== "%PDF-") return jsonError("That file isn't a PDF.", 415);

    let extracted: Awaited<ReturnType<typeof extractPdf>>;
    try {
      extracted = await extractPdf(data);
    } catch {
      return jsonError(
        "Couldn't read that PDF. It may be damaged or password-protected.",
        422,
      );
    }

    const fullText = extracted.pages.map((p) => p.text).join("\n");
    const textPages = extracted.pages.filter((p) => p.text.length > 20).length;
    if (fullText.trim().length < 500 || textPages < extracted.pageCount * 0.2) {
      return jsonError(
        "This PDF has almost no selectable text. It's probably scanned images; run it through OCR first.",
        422,
        { code: "no_text" },
      );
    }

    const id = crypto.randomUUID();
    fileKey = `${id}.pdf`;
    await putFile(fileKey, data);

    const fallbackTitle = file.name
      .replace(/\.pdf$/i, "")
      .replace(/[_-]+/g, " ")
      .trim();
    const db = await getDb();
    await db.transaction(async (tx) => {
      await tx.insert(schema.books).values({
        id,
        userId: LOCAL_USER_ID,
        title: extracted.title ?? (fallbackTitle || "Untitled book"),
        author: extracted.author,
        fileKey: fileKey as string,
        fileSize: file.size,
        pageCount: extracted.pageCount,
        tokenEstimate: estimateTokens(fullText),
      });
      const rows = extracted.pages.map((p) => ({ bookId: id, ...p }));
      for (let i = 0; i < rows.length; i += 200) {
        await tx.insert(schema.pages).values(rows.slice(i, i + 200));
      }
    });

    const book = (await listBooks()).find((b) => b.id === id);
    return Response.json(book, { status: 201 });
  } catch (err) {
    if (fileKey) await deleteFile(fileKey).catch(() => {});
    return handleError(err);
  }
}
