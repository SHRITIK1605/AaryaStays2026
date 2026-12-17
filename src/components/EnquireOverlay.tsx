"use client";

import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/analytics";
import { PHONE_DISPLAY, PHONE_TEL, readStayQuery, stayMessage, STAY_QUERY_EVENT, whatsappHref } from "@/lib/stay-query";
import { Logo } from "./Logo";

type EnquireRequest = {
  stay?: string;
  /** Which button was clicked, e.g. "header" or "host_card_sidebar". Shown in Google Analytics. */
  source?: string;
};

type EnquireContextValue = {
  openEnquire: (request?: EnquireRequest) => void;
};

const EnquireContext = createContext<EnquireContextValue | null>(null);

export function useEnquire() {
  const value = useContext(EnquireContext);
  if (!value) throw new Error("useEnquire must be used within EnquireProvider");
  return value;
}

export function WhatsAppIcon({ size = 24, color = "#25D366" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path fill={color} d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.16h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2Zm5.76 13.87c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.12.1-1.81-.11-.41-.13-.95-.31-1.63-.61-2.87-1.24-4.74-4.13-4.88-4.32-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.26.64-.38 1.02-.38.12 0 .23 0 .33.01.29.01.44.03.63.49.24.58.82 2 .89 2.15.07.14.12.32.02.51-.09.19-.14.31-.28.48-.14.16-.29.36-.41.49-.14.14-.28.29-.12.55.16.26.71 1.17 1.53 1.9 1.05.94 1.94 1.23 2.22 1.37.28.14.44.12.6-.07.16-.19.7-.81.88-1.09.19-.28.37-.23.63-.14.26.1 1.64.77 1.92.91.28.14.47.21.54.33.07.12.07.69-.17 1.37Z" />
    </svg>
  );
}

/** Pages where the floating WhatsApp button would get in the way (admin, check-in forms). */
const NO_FLOAT = /^\/(admin|webcheckin|checkin|check-in|builder|mehmaaan)/;

/** Round WhatsApp button fixed to the bottom-right corner on every public page. */
function FloatingWhatsApp() {
  const pathname = usePathname() || "/";
  if (NO_FLOAT.test(pathname)) return null;
  return (
    <a
      href={`https://wa.me/${PHONE_TEL.replace("+", "")}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="wa-float fixed right-4 z-[45] grid size-12 place-items-center rounded-full bg-[#25D366] md:size-14 shadow-[0_8px_24px_rgba(37,211,102,0.45)] transition-transform hover:scale-105 md:right-6"
      onClick={(event) => {
        const name = document.querySelector<HTMLElement>("[data-stay-name]")?.dataset.stayName;
        event.currentTarget.href = whatsappHref(name);
        const params = { enquire_source: "floating_whatsapp", stay: name ?? "general" };
        track("enquire_click", { ...params, page_path: window.location.pathname });
        track("generate_lead", { method: "whatsapp", ...params });
      }}
    >
      <WhatsAppIcon size={28} color="#fff" />
    </a>
  );
}

export function EnquireProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<EnquireRequest | null>(null);
  const requestRef = useRef<EnquireRequest | null>(null);
  requestRef.current = request;

  // Someone selecting our phone number anywhere on the site (the Enquire popup, the footer)
  // and copying it by hand, e.g. long-press > Copy on a phone, counts as a lead too.
  useEffect(() => {
    function onCopy() {
      const digits = (window.getSelection()?.toString() ?? "").replace(/\D/g, "");
      if (!digits.includes(PHONE_TEL.slice(-10))) return;
      const open = requestRef.current;
      track("generate_lead", {
        method: "copy_phone",
        enquire_source: open ? open.source ?? "other" : "manual_copy",
        stay: open?.stay ?? "general",
      });
    }
    document.addEventListener("copy", onCopy);
    return () => document.removeEventListener("copy", onCopy);
  }, []);

  return (
    <EnquireContext.Provider value={{ openEnquire: (next) => {
        track("enquire_click", { enquire_source: next?.source ?? "other", stay: next?.stay ?? "general", page_path: window.location.pathname });
        setRequest(next ?? {});
      } }}>
      {children}
      <FloatingWhatsApp />
      {request && <EnquireDialog request={request} onClose={() => setRequest(null)} />}
    </EnquireContext.Provider>
  );
}

function EnquireDialog({ request, onClose }: { request: EnquireRequest; onClose: () => void }) {
  const leadParams = { enquire_source: request.source ?? "other", stay: request.stay ?? "general" };
  const titleId = useId();
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState(() => stayMessage(readStayQuery(), request.stay));

  useEffect(() => {
    function refresh() {
      setMessage(stayMessage(readStayQuery(), request.stay));
    }
    window.addEventListener(STAY_QUERY_EVENT, refresh);
    return () => window.removeEventListener(STAY_QUERY_EVENT, refresh);
  }, [request.stay]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  async function copyPhone() {
    // Count the copy first, so a browser that blocks the clipboard (some in-app browsers) still records it.
    track("generate_lead", { method: "copy_phone", ...leadParams });
    setCopied(true);
    try {
      await navigator.clipboard.writeText(PHONE_DISPLAY);
    } catch {
      /* clipboard blocked: the number is still on screen to copy by hand */
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1f2a26]/60 p-4 backdrop-blur-[2px]" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-[420px] rounded-[28px] bg-[#F6F1E8] px-6 pb-7 pt-7 text-center shadow-[0_24px_80px_rgba(0,0,0,0.22)] sm:px-8 sm:pb-9 sm:pt-9"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-8 place-items-center rounded-full text-[20px] leading-none text-[#8d8d8d] hover:bg-black/5">×</button>
        <div className="flex justify-center">
          <Logo compact />
        </div>
        <h2 id={titleId} className="mt-5 font-display text-[20px] font-medium leading-snug text-pine sm:text-[24px]">
          {request.stay && request.stay !== "general" ? `Ask about the ${request.stay}` : "Get in touch with us"}
        </h2>
        <p className="mt-1 text-[13px] text-[#6b6b6b]">Rohit usually replies within an hour.</p>

        {/* 1. Primary: WhatsApp */}
        <a
          onClick={() => track("generate_lead", { method: "whatsapp", ...leadParams })}
          href={`https://wa.me/${PHONE_TEL.replace("+", "")}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
          className="wa-cta relative mt-5 flex h-[56px] items-center justify-center gap-2.5 overflow-hidden rounded-[16px] bg-gradient-to-r from-[#1FAF5A] via-[#25D366] to-[#1FAF5A] text-[17px] font-semibold text-white shadow-[0_10px_24px_rgba(37,211,102,0.35)]"
        >
          <WhatsAppIcon size={26} color="#fff" />
          Chat on WhatsApp
        </a>
        <p className="mt-2 text-[12px] text-[#8d8d8d]">Your dates and guests are filled in for you.</p>

        {/* 2. Secondary: call and copy */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <a
            href={`tel:${PHONE_TEL}`}
            onClick={() => track("generate_lead", { method: "call", ...leadParams })}
            className="flex h-12 items-center justify-center gap-2 rounded-[14px] border border-pine/40 bg-white text-[15px] font-medium text-pine"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M5 4h3.5l1.6 4-2.1 1.4a11 11 0 0 0 6.6 6.6l1.4-2.1 4 1.6V19a2 2 0 0 1-2.2 2A17 17 0 0 1 3 6.2 2 2 0 0 1 5 4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
            Call
          </a>
          <button
            type="button"
            onClick={copyPhone}
            aria-label={copied ? "Number copied" : "Copy phone number"}
            className="flex h-12 items-center justify-center gap-2 rounded-[14px] border border-pine/40 bg-white text-[15px] font-medium text-pine"
          >
            {copied ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M5 12.5 9.2 17 19 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <rect x="8" y="8" width="11" height="12" rx="2" stroke="currentColor" strokeWidth="1.7" />
                <path d="M6 16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="1.7" />
              </svg>
            )}
            {copied ? "Copied" : "Copy number"}
          </button>
        </div>
        <p className="mt-3 select-all text-[15px] tracking-[0.3px] text-ink">{PHONE_DISPLAY}</p>

        {/* 3. Tertiary: SMS */}
        <a
          onClick={() => track("generate_lead", { method: "sms", ...leadParams })}
          href={`sms:${PHONE_TEL}?&body=${encodeURIComponent(message)}`}
          className="mt-3 inline-block text-[13px] text-[#8d8d8d] underline underline-offset-2"
        >
          or send an SMS
        </a>
      </div>
    </div>
  );
}
