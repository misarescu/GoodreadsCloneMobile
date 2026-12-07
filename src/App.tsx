import { useEffect, useState } from "react";
import "./App.css";
import BookList from "./BookList";
import { reviewCountLabel } from "./books";
import { isEnabled, MOBILE_REVIEW_COUNT } from "./flags";
import { fetchCatalogStats, type CatalogStats } from "./stats";

type State =
  | { status: "loading" }
  | { status: "error" }
  | ({ status: "ready" } & CatalogStats);

function App() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stats = await fetchCatalogStats();
        if (!cancelled) setState({ status: "ready", ...stats });
      } catch {
        if (!cancelled) setState({ status: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  let text: string;
  switch (state.status) {
    case "loading":
      text = "Loading…";
      break;
    case "error":
      text = "Catalog unavailable";
      break;
    default:
      text = `${state.books} books by ${state.authors} authors`;
  }

  return (
    <main className="container">
      <p>{text}</p>
      {state.status === "ready" &&
        state.reviews !== null &&
        isEnabled(MOBILE_REVIEW_COUNT) && (
          <p data-testid="catalog-reviews">{reviewCountLabel(state.reviews)}</p>
        )}
      <BookList />
    </main>
  );
}

export default App;
