import { useEffect } from "react";

export const SITE_ORIGIN = "https://www.harunrashid.dev";
export const HUM_APP_STORE_ID = "6823044664";
export const HUM_APP_STORE_URL = `https://apps.apple.com/app/hum-long-distance-couples/id${HUM_APP_STORE_ID}`;

export interface HumPage {
  path: string;
  /** The HTML file the build writes for this page; vercel.json maps the path to it. */
  file: string;
  title: string;
  description: string;
  /** Invite links are private: they stay out of search results. */
  noIndex?: boolean;
}

export const HUM_PAGES = {
  landing: {
    path: "/hum-couple",
    file: "hum-couple.html",
    title: "Hum: Private Long Distance Couples App for iPhone",
    description:
      "Send a touch your partner feels from any distance. Private, end-to-end encrypted chat, live drawing and a Home Screen widget, just for two. Free on iPhone.",
  },
  support: {
    path: "/hum-couple-support",
    file: "hum-couple-support.html",
    title: "Hum support: pairing, touches, widgets and trips",
    description:
      "Help with Hum, the iPhone app for long distance couples: how to pair, send touches, add the widget, share a trip and control your data.",
  },
  privacy: {
    path: "/hum-couple-privacy-policy",
    file: "hum-couple-privacy-policy.html",
    title: "Hum privacy policy",
    description:
      "What Hum, the iPhone app for couples, handles, why, and where it goes. What you share with your partner is end-to-end encrypted.",
  },
  join: {
    path: "/hum-couple/join",
    file: "hum-couple-join.html",
    title: "Join on Hum: Couples",
    description: "Open your invite to Hum, a private space for the two of you.",
    noIndex: true,
  },
} satisfies Record<string, HumPage>;

/** Keeps the head right when a page opens by in-site navigation; direct loads get it from the built HTML. */
export function useHumPageMeta(page: HumPage) {
  useEffect(() => {
    document.title = page.title;
    const existing = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const tag = existing ?? document.head.appendChild(Object.assign(document.createElement("meta"), { name: "description" }));
    const previous = existing?.content;
    tag.content = page.description;
    return () => {
      if (previous === undefined) tag.remove();
      else tag.content = previous;
    };
  }, [page]);
}
