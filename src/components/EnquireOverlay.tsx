"use client";

import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { readStayQuery, stayMessage, STAY_QUERY_EVENT } from "@/lib/stay-query";
import { Logo } from "./Logo";

const PHONE_DISPLAY = "+91 7999913023";
const PHONE_TEL = "+917999913023";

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
      {request && <EnquireDialog request={request} onClose={() => setRequest(null)} />}
    </EnquireContext.Provider>
  );
}

function EnquireDialog({ request, onClose }: { request: EnquireRequest; onClose: () => void }) {
  const leadParams = { enquire_source: request.source ?? "other", stay: request.stay ?? "general" };
  const titleId = useId();
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState(() => stayMessage(readStayQuery()));

  useEffect(() => {
    function refresh() {
      setMessage(stayMessage(readStayQuery()));
    }
    window.addEventListener(STAY_QUERY_EVENT, refresh);
    return () => window.removeEventListener(STAY_QUERY_EVENT, refresh);
  }, []);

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
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#8d8d8d]/80 p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-[440px] rounded-[28px] bg-[#F6F1E8] px-6 pb-8 pt-7 text-center shadow-[0_24px_80px_rgba(0,0,0,0.18)] sm:px-8 sm:pb-12 sm:pt-10"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex justify-center">
          <Logo compact />
        </div>
        <h2 id={titleId} className="mt-6 font-display text-[18px] font-medium leading-snug text-pine sm:mt-8 sm:text-[24px]">
          Get in touch with us at
        </h2>
        <div className="mt-4 flex h-12 items-center justify-center gap-3 rounded-[14px] bg-white px-4 text-[16px] tracking-[0.2px] text-ink sm:mt-5 sm:h-[54px] sm:text-[20px]">
          <span>{PHONE_DISPLAY}</span>
          <button type="button" onClick={copyPhone} aria-label={copied ? "Number copied" : "Copy phone number"} className="text-[#9aa0a6]">
            {copied ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M5 12.5 9.2 17 19 7" stroke="#2E6A5F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                <rect x="8" y="8" width="11" height="12" rx="2" stroke="currentColor" strokeWidth="1.7" />
                <path d="M6 16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="1.7" />
              </svg>
            )}
          </button>
        </div>
        <a href={`tel:${PHONE_TEL}`} onClick={() => track("generate_lead", { method: "call", ...leadParams })} className="mt-3 flex h-11 items-center justify-center gap-2 rounded-[12px] bg-pine text-[15px] font-medium text-white sm:mt-4 sm:h-[52px] sm:text-[17px]">
          <img src="/icons/phone.svg" alt="" width={18} height={18} />
          Call Now
          <span aria-hidden>→</span>
        </a>
        <div className="mt-7 flex items-center gap-4 text-[13px] tracking-[0.16em] text-[#b0b0b0]">
          <span className="h-px flex-1 bg-[#d9d4cc]" />
          OR
          <span className="h-px flex-1 bg-[#d9d4cc]" />
        </div>
        <div className="mt-6 flex justify-center gap-10">
          <a onClick={() => track("generate_lead", { method: "whatsapp", ...leadParams })} href={`https://wa.me/${PHONE_TEL.replace("+", "")}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="grid justify-items-center gap-2 text-[13px] text-[#8d8d8d]">
            <span className="grid size-12 place-items-center rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
              <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
                <path fill="#25D366" d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.16h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2Zm5.76 13.87c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.12.1-1.81-.11-.41-.13-.95-.31-1.63-.61-2.87-1.24-4.74-4.13-4.88-4.32-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.26.64-.38 1.02-.38.12 0 .23 0 .33.01.29.01.44.03.63.49.24.58.82 2 .89 2.15.07.14.12.32.02.51-.09.19-.14.31-.28.48-.14.16-.29.36-.41.49-.14.14-.28.29-.12.55.16.26.71 1.17 1.53 1.9 1.05.94 1.94 1.23 2.22 1.37.28.14.44.12.6-.07.16-.19.7-.81.88-1.09.19-.28.37-.23.63-.14.26.1 1.64.77 1.92.91.28.14.47.21.54.33.07.12.07.69-.17 1.37Z" />
              </svg>
            </span>
            Whatsapp
          </a>
          <a onClick={() => track("generate_lead", { method: "sms", ...leadParams })} href={`sms:${PHONE_TEL}?&body=${encodeURIComponent(message)}`} className="grid justify-items-center gap-2 text-[13px] text-[#8d8d8d]">
            <span className="grid size-12 place-items-center rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M6 16.5 3.5 19V6.8A2.3 2.3 0 0 1 5.8 4.5h12.4A2.3 2.3 0 0 1 20.5 6.8v7.4a2.3 2.3 0 0 1-2.3 2.3H6Z" stroke="#2E6A5F" strokeWidth="1.7" strokeLinejoin="round" />
                <circle cx="8.5" cy="10.5" r="1" fill="#2E6A5F" />
                <circle cx="12" cy="10.5" r="1" fill="#2E6A5F" />
                <circle cx="15.5" cy="10.5" r="1" fill="#2E6A5F" />
              </svg>
            </span>
            SMS
          </a>
        </div>
      </div>
    </div>
  );
}
