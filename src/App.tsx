import { useEffect, useState } from "react";
import "./App.css";
import BookList from "./BookList";

const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; books: number; authors: number };

function App() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/stats/catalog`);
        if (!res.ok) throw new Error(`status ${res.status}`);
        const body = await res.json();
        if (typeof body?.books !== "number" || typeof body?.authors !== "number") {
          throw new Error("unexpected response");
        }
        if (!cancelled) {
          setState({ status: "ready", books: body.books, authors: body.authors });
        }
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
      <BookList />
    </main>
  );
}

export default App;
