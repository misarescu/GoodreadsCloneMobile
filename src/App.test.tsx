import { afterEach, expect, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import App from "./App";

const realFetch = globalThis.fetch;
afterEach(() => {
  cleanup();
  globalThis.fetch = realFetch;
});

function stubFetch(impl: (url: string) => Promise<Response>) {
  const calls: string[] = [];
  globalThis.fetch = ((url: string) => {
    calls.push(url);
    return impl(url);
  }) as unknown as typeof fetch;
  return calls;
}

test("shows Loading… while the request is pending", () => {
  stubFetch(() => new Promise(() => {}));
  render(<App />);
  expect(screen.getByText("Loading…")).toBeTruthy();
});

test("shows the catalog size once loaded", async () => {
  const calls = stubFetch(async () =>
    Response.json({ books: 12, authors: 7 }),
  );
  render(<App />);
  expect(await screen.findByText("12 books by 7 authors")).toBeTruthy();
  expect(calls).toEqual(["http://localhost:8080/api/stats/catalog"]);
});

test("shows Catalog unavailable when the request fails", async () => {
  stubFetch(async () => new Response("nope", { status: 500 }));
  render(<App />);
  expect(await screen.findByText("Catalog unavailable")).toBeTruthy();
});

test("shows Catalog unavailable when fetch rejects", async () => {
  stubFetch(async () => {
    throw new Error("network");
  });
  render(<App />);
  expect(await screen.findByText("Catalog unavailable")).toBeTruthy();
});
