import type { UIMessage } from "ai";

export interface MessageMeta {
  model?: string;
  usage?: {
    inputTokens?: number;
    cacheReadTokens?: number;
    cacheWriteTokens?: number;
    outputTokens?: number;
  };
}

export type BookUIMessage = UIMessage<MessageMeta>;

export interface BookSummary {
  id: string;
  title: string;
  author: string | null;
  pageCount: number;
  tokenEstimate: number;
  fits: boolean;
  createdAt: number;
  conversationCount: number;
}

export interface ConversationSummary {
  id: string;
  bookId: string;
  title: string;
  spoilerPage: number | null;
  updatedAt: number;
}
