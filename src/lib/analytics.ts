import { sendGAEvent } from "@next/third-parties/google";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

type Params = Record<string, string | number | boolean | undefined>;

/** Send a GA4 event. Does nothing when Google Analytics isn't configured. */
export function track(event: string, params: Params = {}) {
  if (!GA_ID || typeof window === "undefined") return;
  try {
    sendGAEvent("event", event, params);
  } catch {
    /* analytics must never break the page */
  }
}
