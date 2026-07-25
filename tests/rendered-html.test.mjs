import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

const port = 43119;
const origin = `http://127.0.0.1:${port}`;
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let server;

before(async () => {
  server = spawn(
    process.execPath,
    [
      resolve(projectRoot, "node_modules/next/dist/bin/next"),
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      `${port}`,
    ],
    {
      cwd: projectRoot,
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  let output = "";
  server.stdout.on("data", (chunk) => {
    output += chunk;
  });
  server.stderr.on("data", (chunk) => {
    output += chunk;
  });

  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (server.exitCode !== null) {
      throw new Error(`Next.js exited before becoming ready.\n${output}`);
    }

    try {
      const response = await fetch(`${origin}/dashboard`);
      if (response.ok) return;
    } catch {}

    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  throw new Error(`Next.js did not become ready.\n${output}`);
});

after(() => {
  server?.kill("SIGTERM");
});

async function render(pathname = "/") {
  return fetch(`${origin}${pathname}`, {
    headers: { accept: "text/html" },
    redirect: "manual",
  });
}

test("redirects the root route into the application", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  assert.match(page, /redirect\(["']\/dashboard["']\)/);
});

test("server-renders the dashboard application shell", async () => {
  const response = await render("/dashboard");

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /Ledgerly/);
  assert.match(html, /Dashboard/);
  assert.match(html, /Skip to main content/);
  assert.match(html, /Main navigation/);
});

test("keeps route fallbacks and recovery experiences in place", async () => {
  const [loading, notFound, error, unauthorized, offline] = await Promise.all([
    readFile(new URL("../app/loading.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/not-found.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/error.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/unauthorized/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/offline/page.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(loading, /Skeleton/);
  assert.match(notFound, /Page not found/);
  assert.match(error, /Unable to load this page/);
  assert.match(error, /\breset\b/);
  assert.match(unauthorized, /Authentication required/);
  assert.match(offline, /offline/i);
});
