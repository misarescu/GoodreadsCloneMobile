const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export type CatalogStats = {
  books: number;
  authors: number;
  /** Null when the backend predates the `reviews` field. */
  reviews: number | null;
};

/** Parses a GET /api/stats/catalog body. A missing `reviews` becomes null. */
export function parseCatalogStats(body: unknown): CatalogStats {
  const b = body as Record<string, unknown> | null | undefined;
  if (typeof b?.books !== "number" || typeof b?.authors !== "number") {
    throw new Error("unexpected response");
  }
  return {
    books: b.books,
    authors: b.authors,
    reviews: typeof b.reviews === "number" ? b.reviews : null,
  };
}

export async function fetchCatalogStats(): Promise<CatalogStats> {
  const res = await fetch(`${API_BASE_URL}/api/stats/catalog`);
  if (!res.ok) throw new Error(`status ${res.status}`);
  return parseCatalogStats(await res.json());
}
