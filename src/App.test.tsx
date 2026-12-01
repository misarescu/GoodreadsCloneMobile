import { expect, test } from "bun:test";
import { renderToString } from "react-dom/server";
import App from "./App";

test("the app renders its greeting form", () => {
  const html = renderToString(<App />);
  expect(html).toContain("<form");
});
