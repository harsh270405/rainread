import { and, eq, notExists } from "drizzle-orm";
import { z } from "zod";
import { getBook, toConversationSummary } from "@/lib/books";
import { getDb, LOCAL_USER_ID, schema } from "@/lib/db";
import { handleError, jsonError } from "@/lib/http";

const bodySchema = z.object({
  spoilerPage: z.number().int().positive().nullable().optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ bookId: string }> },
) {
  try {
    const { bookId } = await params;
    const body = bodySchema.parse(await req.json().catch(() => ({})));
    const db = await getDb();
    if (!(await getBook(db, bookId))) return jsonError("Book not found.", 404);
    // Reuse an untouched chat instead of piling up empty ones.
    const empty = await db.query.conversations.findFirst({
      where: and(
        eq(schema.conversations.bookId, bookId),
        notExists(
          db
            .select()
            .from(schema.messages)
            .where(eq(schema.messages.conversationId, schema.conversations.id)),
        ),
      ),
    });
    if (empty)
      return Response.json(toConversationSummary(empty), { status: 200 });

    const [convo] = await db
      .insert(schema.conversations)
      .values({
        id: crypto.randomUUID(),
        bookId,
        userId: LOCAL_USER_ID,
        spoilerPage: body.spoilerPage ?? null,
      })
      .returning();
    return Response.json(toConversationSummary(convo), { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
