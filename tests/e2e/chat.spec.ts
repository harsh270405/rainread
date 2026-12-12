import { rmSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

test.beforeAll(() => {
  // The test server keeps its own uploads apart from your real library.
  rmSync("data/e2e/uploads", { recursive: true, force: true });
});

test("rejects a PDF with no real text", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Book club of two" }),
  ).toBeVisible();

  await page
    .locator('input[type="file"]')
    .setInputFiles(path.join(__dirname, "../fixtures/two-pages.pdf"));
  // The fixture is tiny, so the server rejects it as having too little text.
  await expect(page.getByText(/almost no selectable text/)).toBeVisible();
});

test("chat about a book and open a cited page", async ({ page, request }) => {
  // Page markers are off by default; the test database keeps settings
  // between runs, so start from the default.
  await request.put("/api/settings", { data: { showPageRefs: false } });
  const res = await request.post("/api/books", {
    multipart: {
      file: {
        name: "sample-novel.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from(
          await import("./make-pdf").then((m) => m.makeNovelPdf()),
        ),
      },
    },
  });
  expect(res.status()).toBe(201);
  const book = await res.json();

  await page.goto(`/books/${book.id}`);
  await page.getByRole("button", { name: /favourite character/ }).click();
  await expect(page.getByText("What did you think?")).toBeVisible();

  // The reply is saved: it is still there after a reload.
  await page.reload();
  await expect(page.getByText("test-mode book friend")).toBeVisible();

  // Page markers are hidden while the setting is off.
  await expect(page.getByText("test-mode book friend")).toBeVisible();
  await expect(page.getByRole("button", { name: "Show page 2" })).toHaveCount(
    0,
  );

  // Switch them on in settings: small markers that expand to the page.
  await page.goto("/settings");
  const toggle = page.getByRole("switch", { name: "Page references" });
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await page.goBack();

  // Page references are small markers that expand to the page.
  await page.getByRole("button", { name: "Show page 2" }).click();
  await page.getByRole("button", { name: "Open page 2" }).click();
  await expect(page.getByLabel("Page number")).toHaveValue("2");
});
