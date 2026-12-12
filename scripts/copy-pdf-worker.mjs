// Copies the pdf.js worker that matches react-pdf's pdfjs-dist into /public,
// so the PDF viewer can load it from a stable URL.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const src = require.resolve("pdfjs-dist/build/pdf.worker.min.mjs");
mkdirSync("public", { recursive: true });
copyFileSync(src, "public/pdf.worker.min.mjs");
console.log("Copied pdf.js worker to public/pdf.worker.min.mjs");
