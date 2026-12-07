import { afterEach, expect, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import { OpenFeature, InMemoryProvider } from "@openfeature/web-sdk";
import App from "./App";
import { parseCatalogStats } from "./stats";

async function setFlag(on: boolean) {
  await OpenFeature.setProviderAndWait(
    new InMemoryProvider({
      "mobile-review-count": {
        disabled: false,
        variants: { on: true, off: false },
        defaultVariant: on ? "on" : "off",
      },
    }),
  );
}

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
    Response.json({ books: 12, authors: 7, reviews: 1 }),
  );
  render(<App />);
  expect(await screen.findByText("12 books by 7 authors")).toBeTruthy();
  expect(calls).toContain("http://localhost:8080/api/stats/catalog");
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

test("shows the review count when the flag is on", async () => {
  await setFlag(true);
  stubFetch(async () => Response.json({ books: 12, authors: 7, reviews: 5 }));
  render(<App />);
  expect((await screen.findByTestId("catalog-reviews")).textContent).toBe(
    "5 reviews",
  );
  expect(screen.getByText("12 books by 7 authors")).toBeTruthy();
});

test("hides the review count when the flag is off", async () => {
  await setFlag(false);
  stubFetch(async () => Response.json({ books: 12, authors: 7, reviews: 5 }));
  render(<App />);
  await screen.findByText("12 books by 7 authors");
  expect(screen.queryByTestId("catalog-reviews")).toBeNull();
});

test("hides the review count when the backend omits reviews", async () => {
  await setFlag(true);
  stubFetch(async () => Response.json({ books: 12, authors: 7 }));
  render(<App />);
  await screen.findByText("12 books by 7 authors");
  expect(screen.queryByTestId("catalog-reviews")).toBeNull();
});

test("parseCatalogStats reads reviews and tolerates its absence", () => {
  expect(parseCatalogStats({ books: 1, authors: 2, reviews: 3 })).toEqual({
    books: 1,
    authors: 2,
    reviews: 3,
  });
  expect(parseCatalogStats({ books: 1, authors: 2 }).reviews).toBeNull();
  expect(() => parseCatalogStats({ books: 1 })).toThrow();
});
