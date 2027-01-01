import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import App from "./App";

export { HUM_PAGES, HUM_APP_STORE_ID, HUM_APP_STORE_URL, SITE_ORIGIN } from "./lib/hum-pages";

export function render(path: string): string {
  return renderToString(
    <Router ssrPath={path}>
      <App />
    </Router>,
  );
}
