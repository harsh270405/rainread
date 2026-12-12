# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Casual readers: people who just finished a book they love, or are partway through one, and want someone to talk about it with. They come for the pleasure of discussing the book, not for study help. Today the only user is the owner, running it locally; it will later become a public website with accounts.

## Product Purpose

Upload a book as a PDF and chat about it with an AI friend who has read every page. Success is a conversation that feels like talking to a well-read friend: it remembers the whole book, has opinions, asks you questions back, and never spoils what you haven't read yet.

## Positioning

The friend holds the entire book in mind on every message (the full text goes into the model's context, prompt-cached), rather than retrieving a few passages. So it can discuss arcs, callbacks, foreshadowing and endings the way someone who has just finished the book would, and back every point with a clickable page citation.

## Operating Context

- A reader opens the app after (or during) a reading session, picks a book from their shelf, and chats in one or more conversations per book.
- Replies stream in and can take from a few seconds to about a minute (long-context models; the first message on a book is slowest).
- Page citations like `[p. 42]` open the PDF at that page in a side panel, so the reader can check the passage.
- Desktop first; phones must work too.

## Capabilities and Constraints

- PDF upload with per-page text extraction; scanned PDFs without a text layer are rejected with a hint to OCR them.
- Books up to roughly 900k tokens; most novels are 100k to 250k.
- Several conversations per book, saved; first message titles the chat.
- Spoiler guard per conversation: "I'm on page N", and the friend won't reveal anything after it.
- Model choice in Settings: Claude (Sonnet 5.5, Opus 5.5, Haiku 5.5) or Gemini (4 Carbon, 3.8 Flash). API keys live in `.env.local`, never in the UI.
- Light and dark themes.
- Stack: Next.js 16 App Router, TypeScript, Tailwind CSS v4, Vercel AI SDK, SQLite via Drizzle, react-pdf.
- Product name: RainRead (renamed from the working name BookChat on 2026-12-12).
- The AI friend is named **Darwin** (confirmed), with a consistent identity.

## Brand Commitments

- The AI is a friend, not a tutor or study guide: warm, casual, opinionated, curious, asks questions back, short paragraphs instead of bullet-point essays.
- The friend is called Darwin and has a consistent personality.
- Must not feel corporate (productivity SaaS, support bot) or like a generic AI chat clone.
- Priorities: the chat itself and the shelf matter most; the first visit matters too.

## Evidence on Hand

- Real sample book for testing: `data/samples/lightning-thief.pdf` (copyrighted; local only, never shipped or shown publicly).
- No testimonials, user counts, pricing or press exist. Do not fabricate any.
- No logo or brand assets exist yet.

## Product Principles

1. The book is the hero: the reader's book and their thoughts about it come first; chrome stays out of the way.
2. Feels like a friend, not a tool: copy, pacing and empty states sound like a person who loves books.
3. Grounded in the text: claims point back to pages the reader can open.
4. Respect where the reader is: never spoil past their page.
5. Calm while waiting: long replies should feel like a friend thinking, not a machine stalling.
