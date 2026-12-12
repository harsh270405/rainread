import { eq } from "drizzle-orm";
import { z } from "zod";
import {
  getConversation,
  getMessages,
  toConversationSummary,
} from "@/lib/books";
import { getDb, schema } from "@/lib/db";
import { handleError, jsonError } from "@/lib/http";

type Ctx = { params: Promise<{ conversationId: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { conversationId } = await params;
    const db = await getDb();
    const convo = await getConversation(db, conversationId);
    if (!convo) return jsonError("Chat not found.", 404);
    return Response.json({
      conversation: toConversationSummary(convo),
      messages: await getMessages(db, conversationId),
    });
  } catch (err) {
    return handleError(err);
  }
}

const patchSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  spoilerPage: z.number().int().positive().nullable().optional(),
});

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const { conversationId } = await params;
    const body = patchSchema.parse(await req.json());
    const db = await getDb();
    if (!(await getConversation(db, conversationId)))
      return jsonError("Chat not found.", 404);
    const [updated] = await db
      .update(schema.conversations)
      .set(body)
      .where(eq(schema.conversations.id, conversationId))
      .returning();
    return Response.json(toConversationSummary(updated));
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const { conversationId } = await params;
    const db = await getDb();
    if (!(await getConversation(db, conversationId)))
      return jsonError("Chat not found.", 404);
    await db
      .delete(schema.conversations)
      .where(eq(schema.conversations.id, conversationId));
    return new Response(null, { status: 204 });
  } catch (err) {
    return handleError(err);
  }
}
