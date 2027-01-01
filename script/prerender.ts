import { build } from "vite";
import { readFile, rm, writeFile } from "fs/promises";
import path from "path";
import { pathToFileURL } from "url";
import type * as ServerEntry from "../client/src/entry-server";
import type { HumPage } from "../client/src/lib/hum-pages";

const DIST = path.resolve("dist");
const SSR_DIST = path.resolve("node_modules/.cache/prerender");
const ROOT_TAG = '<div id="root"></div>';

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Fails the build rather than publishing a page with a missing title or body. */
function replaceOnce(html: string, target: string | RegExp, replacement: string): string {
  const parts = html.split(target);
  if (parts.length !== 2) throw new Error(`prerender: expected exactly one ${target} in index.html, found ${parts.length - 1}`);
  return parts.join(replacement);
}

function headTags(page: HumPage, entry: typeof ServerEntry): string {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const url = `${entry.SITE_ORIGIN}${page.path}`;
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Hum" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${entry.SITE_ORIGIN}/hum/share.jpg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="675" />`,
    `<meta property="og:image:alt" content="Hum: Feel close, all day. A notification reads: Leo is thinking of you." />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  if (page.noIndex) return [...tags, `<meta name="robots" content="noindex" />`].join("\n  ");

  tags.push(`<link rel="canonical" href="${url}" />`);
  tags.push(`<meta name="apple-itunes-app" content="app-id=${entry.HUM_APP_STORE_ID}" />`);
  if (page.path === entry.HUM_PAGES.landing.path) {
    const app = {
      "@context": "https://schema.org",
      "@type": "MobileApplication",
      name: "Hum: Long Distance Couples",
      description: page.description,
      url,
      installUrl: entry.HUM_APP_STORE_URL,
      image: `${entry.SITE_ORIGIN}/hum/icon.jpg`,
      operatingSystem: "iOS 26.1 or later",
      applicationCategory: "LifestyleApplication",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      author: { "@type": "Person", name: "Harun Rashid", url: entry.SITE_ORIGIN },
    };
    tags.push(`<script type="application/ld+json">${JSON.stringify(app).replace(/</g, "\\u003c")}</script>`);
  }
  return tags.join("\n  ");
}

/** Writes finished HTML for Hum's pages and the 404, so crawlers and link previews don't need JavaScript. */
export async function prerender() {
  await build({
    logLevel: "warn",
    build: { ssr: "src/entry-server.tsx", outDir: SSR_DIST, emptyOutDir: true, copyPublicDir: false },
  });
  const entry: typeof ServerEntry = await import(pathToFileURL(path.join(SSR_DIST, "entry-server.js")).href);
  const template = await readFile(path.join(DIST, "index.html"), "utf-8");

  const writePage = (file: string, head: string, body: string) => {
    const withHead = replaceOnce(template, /<title>[^<]*<\/title>/, head);
    return writeFile(path.join(DIST, file), replaceOnce(withHead, ROOT_TAG, `<div id="root">${body}</div>`));
  };

  for (const page of Object.values<HumPage>(entry.HUM_PAGES)) {
    // The invite page reads its code from the URL fragment, which only exists in the browser.
    const body = page.noIndex ? "" : entry.render(page.path);
    await writePage(page.file, headTags(page, entry), body);
  }
  await writePage(
    "404.html",
    `<title>Page not found</title>\n  <meta name="robots" content="noindex" />`,
    entry.render("/404"),
  );
  await rm(SSR_DIST, { recursive: true, force: true });
}
