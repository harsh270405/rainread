import { eq } from "drizzle-orm";
import { z } from "zod";
import { getBook, getBookDetail } from "@/lib/books";
import { getDb, schema } from "@/lib/db";
import { handleError, jsonError } from "@/lib/http";
import { deleteFile } from "@/lib/storage";

type Ctx = { params: Promise<{ bookId: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { bookId } = await params;
    const detail = await getBookDetail(bookId);
    return detail ? Response.json(detail) : jsonError("Book not found.", 404);
  } catch (err) {
    return handleError(err);
  }
}

const patchSchema = z.object({
  title: z.string().trim().min(1).max(300).optional(),
  author: z.string().trim().max(300).nullable().optional(),
});

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const { bookId } = await params;
    const body = patchSchema.parse(await req.json());
    const db = await getDb();
    if (!(await getBook(db, bookId))) return jsonError("Book not found.", 404);
    await db.update(schema.books).set(body).where(eq(schema.books.id, bookId));
    return Response.json(await getBookDetail(bookId));
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const { bookId } = await params;
    const db = await getDb();
    const book = await getBook(db, bookId);
    if (!book) return jsonError("Book not found.", 404);
    await db.delete(schema.books).where(eq(schema.books.id, bookId));
    await deleteFile(book.fileKey);
    return new Response(null, { status: 204 });
  } catch (err) {
    return handleError(err);
  }
}
