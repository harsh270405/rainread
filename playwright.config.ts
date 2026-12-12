import { defineConfig } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Uses the Chrome already installed on this machine (no browser download).
    channel: "chrome",
  },
  webServer: {
    command: `npx next dev --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 180_000,
    reuseExistingServer: false,
    env: {
      RAINREAD_FAKE_AI: "1",
      DATABASE_URL: "file:data/e2e/bookchat.db",
      UPLOAD_DIR: "data/e2e/uploads",
      NEXT_DIST_DIR: ".next-e2e",
    },
  },
});
