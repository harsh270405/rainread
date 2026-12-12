import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  type SystemModelMessage,
  streamText,
  type ToolSet,
  toUIMessageStream,
} from "ai";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { buildBookBlock, buildSpoilerBlock } from "@/lib/ai/prompt";
import { chatProviderOptions, languageModel } from "@/lib/ai/providers";
import { fitsInContext } from "@/lib/ai/tokens";
import {
  getBook,
  getBookPages,
  getConversation,
  getMessages,
  getSavedModel,
} from "@/lib/books";
import { getDb, schema } from "@/lib/db";
import { handleError, jsonError } from "@/lib/http";
import type { BookUIMessage, MessageMeta } from "@/lib/types";

export const maxDuration = 300;

const bodySchema = z.object({
  id: z.string(),
  message: z.object({
    id: z.string().min(1),
    role: z.literal("user"),
    parts: z
      .array(
        z.object({
          type: z.literal("text"),
          text: z.string().min(1).max(20_000),
        }),
      )
      .min(1),
  }),
});

export async function POST(req: Request) {
  try {
    const { id: conversationId, message } = bodySchema.parse(await req.json());
    const db = await getDb();
    const convo = await getConversation(db, conversationId);
    if (!convo) return jsonError("Chat not found.", 404);
    const book = await getBook(db, convo.bookId);
    if (!book) return jsonError("Book not found.", 404);

    const model = await getSavedModel(db);
    if (!fitsInContext(book.tokenEstimate, model.contextTokens)) {
      return jsonError(
        `This book (~${book.tokenEstimate.toLocaleString()} tokens) is too long for ${model.label}'s memory.`,
        413,
        { code: "too_large" },
      );
    }

    const history = await getMessages(db, conversationId);
    const userMessage: BookUIMessage = { ...message };
    const all = [...history, userMessage];
    const pages = await getBookPages(db, book.id);

    const instructions: SystemModelMessage[] = [
      {
        // Stable prefix (persona + whole book): cached so later turns are cheap.
        // Gemini caches identical prefixes implicitly.
        role: "system",
        content: buildBookBlock({
          title: book.title,
          author: book.author,
          pageCount: book.pageCount,
          pages,
        }),
        providerOptions: {
          anthropic: { cacheControl: { type: "ephemeral", ttl: "1h" } },
        },
      },
      {
        role: "system",
        content: buildSpoilerBlock(convo.spoilerPage, book.pageCount),
      },
    ];

    const result = streamText({
      model: languageModel(model),
      instructions,
      messages: await convertToModelMessages(all),
      maxOutputTokens: 16_000,
      providerOptions: chatProviderOptions(model),
    });

    // Finish the reply on the server even if the browser disconnects (reload,
    // closed tab), so the saved chat never ends in a half-written message.
    result.consumeStream();

    return createUIMessageStreamResponse({
      stream: toUIMessageStream<ToolSet, BookUIMessage>({
        stream: result.stream,
        originalMessages: all,
        generateMessageId: () => crypto.randomUUID(),
        messageMetadata: ({ part }): MessageMeta | undefined => {
          if (part.type === "start") return { model: model.id };
          if (part.type === "finish") {
            const u = part.totalUsage;
            return {
              model: model.id,
              usage: {
                inputTokens: u.inputTokens,
                cacheReadTokens: u.inputTokenDetails?.cacheReadTokens,
                cacheWriteTokens: u.inputTokenDetails?.cacheWriteTokens,
                outputTokens: u.outputTokens,
              },
            };
          }
          return undefined;
        },
        onError: (err) => {
          console.error("chat stream error", err);
          return err instanceof Error ? err.message : "The model call failed.";
        },
        onEnd: async ({ messages, responseMessage }) => {
          // Only keep turns that produced a reply; failed turns are dropped so the
          // user can retry without leaving empty answers in the history.
          const replied = responseMessage.parts.some(
            (p) => p.type === "text" && p.text.trim().length > 0,
          );
          if (!replied) return;
          const fresh = messages.slice(history.length);
          await db.transaction(async (tx) => {
            for (const [i, m] of fresh.entries()) {
              if (m.role !== "user" && m.role !== "assistant") continue;
              await tx
                .insert(schema.messages)
                .values({
                  id: m.id,
                  conversationId,
                  role: m.role,
                  parts: JSON.stringify({
                    parts: m.parts,
                    metadata: m.metadata,
                  }),
                  seq: history.length + i,
                })
                .onConflictDoNothing();
            }
            const firstText = message.parts[0].text.replace(/\s+/g, " ").trim();
            await tx
              .update(schema.conversations)
              .set({
                updatedAt: new Date(),
                ...(history.length === 0 && convo.title === "New chat"
                  ? {
                      title:
                        firstText.length > 60
                          ? `${firstText.slice(0, 57)}…`
                          : firstText,
                    }
                  : {}),
              })
              .where(eq(schema.conversations.id, conversationId));
          });
        },
      }),
    });
  } catch (err) {
    return handleError(err);
  }
}
