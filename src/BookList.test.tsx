import { afterEach, expect, test } from "bun:test";
import { cleanup, render, screen, within } from "@testing-library/react";
import BookList from "./BookList";

const realFetch = globalThis.fetch;
afterEach(() => {
  cleanup();
  globalThis.fetch = realFetch;
});

test("shows each book's review count next to its title", async () => {
  globalThis.fetch = (async () =>
    Response.json([
      { id: 1, title: "Dune", average_rating: 4.5, review_count: 12 },
      { id: 2, title: "Emma", average_rating: 3, review_count: 1 },
      { id: 3, title: "Ulysses", average_rating: null, review_count: 0 },
      { id: 4, title: "Legacy", average_rating: 2 },
    ])) as unknown as typeof fetch;
  render(<BookList />);
  await screen.findByText("Dune");
  const items = screen.getAllByTestId("book-item");
  const expected: [string, string][] = [
    ["Dune", "12 reviews"],
    ["Emma", "1 review"],
    ["Ulysses", "0 reviews"],
    ["Legacy", "0 reviews"],
  ];
  expect(items.length).toBe(4);
  items.forEach((item, i) => {
    expect(within(item).getByText(expected[i][0])).toBeTruthy();
    expect(within(item).getByText(expected[i][1])).toBeTruthy();
  });
});

test("shows a New badge only on books with is_new true", async () => {
  globalThis.fetch = (async () =>
    Response.json([
      { id: 1, title: "Fresh", review_count: 0, is_new: true },
      { id: 2, title: "Old", review_count: 0, is_new: false },
      { id: 3, title: "Missing", review_count: 0 },
    ])) as unknown as typeof fetch;
  render(<BookList />);
  await screen.findByText("Fresh");
  const [fresh, old, missing] = screen.getAllByTestId("book-item");
  expect(within(fresh).getByText("New")).toBeTruthy();
  expect(within(old).queryByText("New")).toBeNull();
  expect(within(missing).queryByText("New")).toBeNull();
});
