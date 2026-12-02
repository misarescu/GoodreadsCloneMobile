const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export type Book = {
  id: number | string;
  title: string;
  average_rating?: number | null;
  review_count: number;
  /** True when the book was added in the last 30 days. */
  is_new?: boolean;
};

/** Fetches GET /api/books. `review_count` comes from the server (0 when absent). */
export async function fetchBooks(): Promise<Book[]> {
  const res = await fetch(`${API_BASE_URL}/api/books`);
  if (!res.ok) throw new Error(`status ${res.status}`);
  const body = await res.json();
  if (!Array.isArray(body)) throw new Error("unexpected response");
  return body.map((b, i) => ({
    ...b,
    id: b.id ?? i,
    is_new: b.is_new === true,
    review_count: typeof b.review_count === "number" ? b.review_count : 0,
  }));
}

export function reviewCountLabel(count: number): string {
  return `${count} ${count === 1 ? "review" : "reviews"}`;
}
