import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  const backgroundTasks = [];
  const response = await worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil(task) {
        backgroundTasks.push(task);
      },
      passThroughOnException() {},
    },
  );
  await Promise.allSettled(backgroundTasks);
  return response;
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
