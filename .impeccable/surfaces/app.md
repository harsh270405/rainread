---
version: 1
slug: "app"
primary_target: "app"
related_targets: ["app/books","app/settings"]
---

# Surface brief: RainRead app (shelf, book chat, settings)

Scope: the whole app shell: library/shelf (`/`), book chat (`/books/[id]`), settings. Mode: operate.
Audience and job: casual readers who want to talk a book over with Darwin, the AI friend who has read every page. See PRODUCT.md.
Constraints: keep all behaviour, API, routes, test hooks (aria-labels "Open page N", "Send", alerts). Light and dark both supported via the existing toggle; a reader on a sofa in the evening or at a desk by day.
Product name: RainRead (decided 2026-12-12).

## Direction contract

THESIS: Every book owns a one-of-a-kind marbled endpaper generated from its id, and that ink is the book's identity everywhere it appears. Refuses the generic AI-chat look (grey sidebar, one indigo accent) and the cream-paper-and-serif bookish default.

OWN-WORLD: Crisp near-white page (#FBFAF8) and deep ink (#1B1E2B); dark mode is ink-blue night (#12141C). Colour lives in the marbling: seven curated ink sets (indigo/ochre/vermilion/teal, oxblood/gold, forest, plum…), drawn as banded stripes pushed through SVG turbulence displacement. The open book's lead ink becomes the accent for citations, buttons and focus. Gloock for book titles and headings, Hanken Grotesk for everything else; three text sizes in the chat.

STORY: The reader sees their shelf as a row of marbled hardcovers with paper title labels, uploads a PDF, opens a book, sees its endpaper fill the rail, and talks with Darwin, whose avatar is a roundel of the same marbling. They click page chips to check passages and set a spoiler page.

FIRST VIEWPORT: Shelf: compact header, a left-aligned Gloock headline "Talk it over with Darwin." with one sentence and the upload drop zone beside it; the shelf grid of marbled covers starts above the fold. Chat: 300px marbled rail (book title, new chat, chat list) on the left; the conversation on a white page in a 720px column; header with chat title, spoiler control, model pill, open-book and theme controls; composer anchored at the bottom.

FORM: Grounded candidate 5 of 7 (marbled endpapers), assigned by the roll; seed:15d0d14e954eaae5. Signature move: the ink settles. When a book opens, its rail marbling animates from straight stripes into swirls once (SMIL displacement scale, skipped under reduced motion), and Darwin's marbled avatar slowly turns while thinking.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
