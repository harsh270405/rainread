# RainRead

A book club of two: curl up with a book and talk it over with Darwin, a friend who has read
every page.

Upload a PDF and RainRead gives the AI **the entire book** on every message. There is no
chunking or search, so Darwin can talk about arcs, callbacks and the ending the way someone
who just finished the book would.

## Features

- **Whole book in memory**: books up to ~900k tokens (most novels are 100–250k) go straight
  into the model's context. The book is prompt-cached, so follow-up messages are much cheaper
  and faster than the first.
- **A friend, not a study guide**: Darwin is casual and opinionated, and asks you questions
  back. Replies arrive as text-message bubbles, with a typing indicator while he thinks.
- **Spoiler guard**: tell Darwin which page you're on and he won't reveal anything after it.
- **Page references (optional)**: Darwin cites pages as he goes, and the citations are always
  saved. Turn on *Page references* in Settings to show them as a small `*` after a sentence;
  tap it to see the page (ranges like `pp. 239–240` are grouped) and open the PDF there.
  Off by default.
- **Your shelf**: real covers rendered from each PDF's first page, a "pick up where you left
  off" card, and several saved chats per book. Opening a book goes straight to its latest
  chat, or a fresh one.
- **Claude or Gemini**: pick the model in Settings.
- **Rainy-afternoon look**: a rain-streaked window with gently animated rain (paused under
  reduced motion), warm lamp-amber accents, and self-hosted Bricolage Grotesque and Figtree
  fonts.

## Quick start

Requires Node.js 22+.

```powershell
npm install
copy .env.example .env.local   # then add at least one API key
npm run dev
```

Open http://localhost:3000 and drop a PDF on the page.

### API keys (`.env.local`)

| Variable | Where to get it |
|---|---|
| `ANTHROPIC_API_KEY` | https://console.anthropic.com/settings/keys |
| `GOOGLE_GENERATIVE_AI_API_KEY` | https://aistudio.google.com/apikey |

Restart `npm run dev` after changing keys.

### Models

| Model | Notes |
|---|---|
| Claude Sonnet 5.5 | Recommended. Best mix of depth and cost. |
| Claude Opus 5.5 | Deepest literary analysis, about 2× Sonnet's price. |
| Claude Haiku 5.5 | Cheapest Claude. |
| Gemini 4 Carbon | Google's flagship. Needs a paid Gemini plan. |
| Gemini 3.8 Flash | Fast and cheap. Works on the free tier, with low rate limits. |

**Cost:** every message sends the whole book. A 120k-token novel on Claude Sonnet 5.5 costs
roughly $0.50 for the first message (the 1-hour cache write). Later messages within that hour cost
about $0.01–0.02 each, because the book is read from cache.

## Using it

- **Add a book**: drop a PDF on the "Add a book" card on the home page, or click it to choose
  one. The PDF needs a text layer (most ebooks do).
- **Talk to Darwin**: open a book from your shelf. Start with one of the suggested questions
  or type your own. Press Enter to send and Shift+Enter for a new line.
- **Spoilers**: use the spoiler button in the chat header to set the page you're on.
- **Read along**: the *Read* button opens the PDF beside the chat.
- **Settings**: choose the model and switch page references on or off.

## How it works

1. **Upload** (`app/api/books/route.ts`): `unpdf` extracts the text page by page, and pages
   are stored in SQLite with a token estimate. Scanned PDFs with no text layer are rejected
   with a hint to OCR them first.
2. **Chat** (`app/api/chat/route.ts`): the system prompt is
   `persona + full book with [p. N] markers` (cached), followed by a small per-chat spoiler
   rule. Only the new message travels from the browser; history is loaded from the database.
   The Vercel AI SDK streams the reply. The server finishes and saves the reply even if you
   close the tab.
3. **Caching**: Anthropic uses an explicit 1-hour cache breakpoint on the book block. Gemini
   caches identical prefixes implicitly.

## Project layout

```
app/                    pages (shelf, book chat, settings) and API routes
app/fonts/              self-hosted variable fonts (OFL)
components/             UI: library/, chat/, pdf/, ui/
public/images/          hero photo and Darwin's avatar (see CREDITS.md)
lib/ai/                 model catalog, providers, prompt builder, token estimate
lib/db/                 Drizzle schema + SQLite connection (auto-migrates on start)
lib/pdf/extract.ts      PDF → pages
lib/storage/            uploaded PDF files (local disk)
drizzle/                SQL migrations
tests/unit, tests/e2e   Vitest and Playwright
data/                   local database and uploads (gitignored)
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on :3000 |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | Biome lint + format check |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end test in your installed Chrome, with a scripted fake model (no API calls) |
| `npm run db:generate` | New migration after editing `lib/db/schema.ts` |

## Deploying later

The app is built so hosting is mostly configuration:

- **Database**: point `DATABASE_URL` at a [Turso](https://turso.tech) database (libSQL, same
  driver) and set `DATABASE_AUTH_TOKEN`.
- **Files**: replace the three functions in `lib/storage/index.ts` with Vercel Blob, S3 or R2.
- **Accounts**: every table already has a `userId`, and today everything belongs to a fixed
  local user (`LOCAL_USER_ID` in `lib/db/index.ts`). Add [Better Auth](https://www.better-auth.com)
  and replace that constant with the signed-in user's id.
- **Host**: Vercel or any Node host. Uploads of large PDFs may need a higher body-size limit
  on your platform.

## Credits

- Hero photo: Unsplash (Unsplash License). Details in `public/images/CREDITS.md`.
- Fonts: Bricolage Grotesque and Figtree, SIL Open Font License (`app/fonts/LICENSES.md`).
- Darwin's avatar: supplied by the project owner; its licence must be confirmed before
  public hosting (see `public/images/CREDITS.md`).

## Roadmap

Planned next: a retrieval fallback for books too long for the model, memory that carries
across chats, and EPUB support.
