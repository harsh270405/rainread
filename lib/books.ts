import "server-only";
import { and, asc, count, desc, eq } from "drizzle-orm";
import { resolveModel } from "@/lib/ai/providers";
import { fitsInContext } from "@/lib/ai/tokens";
import { type Db, getDb, LOCAL_USER_ID, schema } from "@/lib/db";
import type {
  BookSummary,
  BookUIMessage,
  ConversationSummary,
} from "@/lib/types";

const { books, pages, conversations, messages, settings } = schema;

/** Whether Darwin's replies show the small * page markers (off by default). */
export async function getShowPageRefs(db: Db) {
  const row = await db.query.settings.findFirst({
    where: eq(settings.userId, LOCAL_USER_ID),
  });
  return row?.showPageRefs ?? false;
}

export async function getSavedModel(db: Db) {
  const row = await db.query.settings.findFirst({
    where: eq(settings.userId, LOCAL_USER_ID),
  });
  return resolveModel(row?.model);
}

export async function listBooks(): Promise<BookSummary[]> {
  const db = await getDb();
  const model = await getSavedModel(db);
  const rows = await db
    .select({
      book: books,
      conversationCount: count(conversations.id),
    })
    .from(books)
    .leftJoin(conversations, eq(conversations.bookId, books.id))
    .where(eq(books.userId, LOCAL_USER_ID))
    .groupBy(books.id)
    .orderBy(desc(books.createdAt));
  return rows.map(({ book, conversationCount }) =>
    toSummary(book, conversationCount, model.contextTokens),
  );
}

function toSummary(
  book: typeof books.$inferSelect,
  conversationCount: number,
  contextTokens: number,
): BookSummary {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    pageCount: book.pageCount,
    tokenEstimate: book.tokenEstimate,
    fits: fitsInContext(book.tokenEstimate, contextTokens),
    createdAt: book.createdAt.getTime(),
    conversationCount,
  };
}

export async function getBook(db: Db, bookId: string) {
  return db.query.books.findFirst({
    where: and(eq(books.id, bookId), eq(books.userId, LOCAL_USER_ID)),
  });
}

export async function getBookDetail(bookId: string) {
  const db = await getDb();
  const book = await getBook(db, bookId);
  if (!book) return null;
  const model = await getSavedModel(db);
  const convos = await db
    .select()
    .from(conversations)
    .where(eq(conversations.bookId, bookId))
    .orderBy(desc(conversations.updatedAt));
  return {
    book: toSummary(book, convos.length, model.contextTokens),
    conversations: convos.map(toConversationSummary),
  };
}

export function toConversationSummary(
  c: typeof conversations.$inferSelect,
): ConversationSummary {
  return {
    id: c.id,
    bookId: c.bookId,
    title: c.title,
    spoilerPage: c.spoilerPage,
    updatedAt: c.updatedAt.getTime(),
  };
}

export async function getBookPages(db: Db, bookId: string) {
  return db
    .select({ pageNumber: pages.pageNumber, text: pages.text })
    .from(pages)
    .where(eq(pages.bookId, bookId))
    .orderBy(asc(pages.pageNumber));
}

export async function getConversation(db: Db, conversationId: string) {
  return db.query.conversations.findFirst({
    where: and(
      eq(conversations.id, conversationId),
      eq(conversations.userId, LOCAL_USER_ID),
    ),
  });
}

export async function getMessages(
  db: Db,
  conversationId: string,
): Promise<BookUIMessage[]> {
  const rows = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.seq));
  return rows.map((r) => {
    const stored = JSON.parse(r.parts) as Pick<
      BookUIMessage,
      "parts" | "metadata"
    >;
    return {
      id: r.id,
      role: r.role,
      parts: stored.parts,
      metadata: stored.metadata,
    };
  });
}
