import { getBook } from "@/lib/books";
import { getDb } from "@/lib/db";
import { handleError, jsonError } from "@/lib/http";
import { getFile } from "@/lib/storage";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ bookId: string }> },
) {
  try {
    const { bookId } = await params;
    const db = await getDb();
    const book = await getBook(db, bookId);
    if (!book) return jsonError("Book not found.", 404);
    const data = await getFile(book.fileKey);
    return new Response(data as BodyInit, {
      headers: {
        "content-type": "application/pdf",
        "content-length": String(data.byteLength),
        "cache-control": "private, max-age=3600",
      },
    });
  } catch (err) {
    return handleError(err);
  }
}
