import { sendGAEvent } from "@next/third-parties/google";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

type Params = Record<string, string | number | boolean | undefined>;

/** Which kind of page the visitor is on, so every event can be split by page in GA. */
export function pageType(path = typeof window === "undefined" ? "" : window.location.pathname) {
  if (path === "/" || path === "") return "home";
  if (path.startsWith("/stay/")) return "stay";
  if (path.startsWith("/guides") || path.startsWith("/homestay-in-thane") || path.startsWith("/best-homestays-in-thane")) return "guide";
  return "other";
}

/** Send a GA4 event. Does nothing when Google Analytics isn't configured. */
export function track(event: string, params: Params = {}) {
  if (!GA_ID || typeof window === "undefined") return;
  try {
    sendGAEvent("event", event, { page_type: pageType(), ...params });
  } catch {
    /* analytics must never break the page */
  }
}
