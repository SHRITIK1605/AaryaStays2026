"use client";

import Link from "next/link";
import { track } from "@/lib/analytics";
import { whatsappHref } from "@/lib/stay-query";
import type { Property } from "@/lib/types";
import { WhatsAppIcon } from "./EnquireOverlay";
import { Photo } from "./Photo";

function cover(stay: Property) {
  return stay.homePhotos?.[0] || stay.cardImages?.[0] || stay.gallery?.[0];
}

/** "Where to stay near here" card placed half way down long guides, with a WhatsApp button. */
export function NearStayCard({ stay, heading, text, listName }: { stay: Property; heading?: string; text?: string; listName: string }) {
  const image = cover(stay);
  return (
    <aside className="mt-10 overflow-hidden rounded-[20px] border border-[#E6DCCB] bg-white shadow-[0_10px_28px_rgba(28,28,28,0.06)] sm:flex">
      {image && (
        <Link href={`/stay/${stay.slug}`} className="relative block h-[170px] shrink-0 sm:h-auto sm:w-[220px]" onClick={() => track("select_item", { item_id: stay.slug, item_name: stay.title, item_list_name: `${listName}_near_card` })}>
          <Photo src={image} alt={stay.title} fill sizes="(min-width: 640px) 220px, 100vw" className="object-cover" />
        </Link>
      )}
      <div className="flex-1 p-4 sm:p-5">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-pine">WHERE TO STAY NEAR HERE</p>
        <p className="mt-1 font-display text-[21px] leading-snug text-ink">{heading ?? stay.title}</p>
        <p className="mt-1 text-[14px] leading-[1.6] text-[#4a4a4a]">{text ?? `${stay.blurb}. ${stay.guestsLabel}, ★ ${stay.rating.toFixed(1)}.`}</p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <a
            href={`https://wa.me/917999913023`}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => {
              event.currentTarget.href = whatsappHref(stay.title);
              const params = { enquire_source: "guide_near_card", stay: stay.title };
              track("enquire_click", { ...params, page_path: window.location.pathname });
              track("generate_lead", { method: "whatsapp", ...params });
            }}
            className="inline-flex items-center gap-2 rounded-[12px] bg-[#25D366] px-4 py-2.5 text-[14px] font-semibold text-white shadow-[0_6px_16px_rgba(37,211,102,0.3)]"
          >
            <WhatsAppIcon size={18} color="#fff" />
            Ask on WhatsApp
          </a>
          <Link
            href={`/stay/${stay.slug}`}
            onClick={() => track("select_item", { item_id: stay.slug, item_name: stay.title, item_list_name: `${listName}_near_card` })}
            className="inline-flex items-center rounded-[12px] border border-pine/40 px-4 py-2.5 text-[14px] font-medium text-pine"
          >
            See the stay ›
          </Link>
        </div>
      </div>
    </aside>
  );
}
