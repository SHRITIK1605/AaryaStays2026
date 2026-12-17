"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { bookedLabel } from "@/lib/bookings";
import type { Property } from "@/lib/types";
import { useEnquire } from "./EnquireOverlay";
import { Photo } from "./Photo";
import { Slides } from "./Slides";

/* Booking.com-style result list used at the top of every SEO / guide page:
   the stays come first, the written guide follows below. */

type FilterKey = "all" | "groups" | "couples" | "pets" | "parking";

const FILTERS: { key: FilterKey; label: string; test: (s: Property) => boolean }[] = [
  { key: "all", label: "All stays", test: () => true },
  { key: "groups", label: "Groups of 8+", test: (s) => maxGuests(s) >= 8 },
  { key: "couples", label: "Couples", test: (s) => maxGuests(s) <= 4 },
  { key: "pets", label: "Pets allowed", test: (s) => /^allowed/i.test(s.pets || "") },
  { key: "parking", label: "Free parking", test: (s) => (s.highlights || []).some((h) => /free parking/i.test(h)) },
];

function maxGuests(s: Property) {
  const n = Number((s.guestsLabel || s.maxGuests || "").match(/\d+/)?.[0]);
  return Number.isFinite(n) ? n : 0;
}

function ratingWord(r: number) {
  if (r >= 4.8) return "Exceptional";
  if (r >= 4.5) return "Excellent";
  if (r >= 4) return "Very good";
  return "Good";
}

function area(address: string) {
  return address.replace(/,\s*Maharashtra$/i, "");
}

function photosOf(s: Property) {
  const list = s.homePhotos?.length ? s.homePhotos : [...new Set([...(s.cardImages || []), ...(s.gallery || [])])];
  return list.length ? list : ["/images/stay-2.webp"];
}

function Pin() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden className="mt-0.5 shrink-0">
      <path d="M8 14s4.2-3.6 4.2-6.6A4.2 4.2 0 0 0 8 3.2a4.2 4.2 0 0 0-4.2 4.2C3.8 10.4 8 14 8 14Z" stroke="#2E6A5F" strokeWidth="1.4" />
      <circle cx="8" cy="7.3" r="1.2" fill="#2E6A5F" />
    </svg>
  );
}

function Tick() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden className="mt-0.5 shrink-0">
      <path d="m3.5 8.3 2.8 2.8 6.2-6.4" stroke="#146B3A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StayResultCard({
  stay,
  position,
  listName,
  bestMatch,
  priority,
  saved,
  onSave,
}: {
  stay: Property;
  position: number;
  listName: string;
  bestMatch: boolean;
  priority: boolean;
  saved: boolean;
  onSave: () => void;
}) {
  const { openEnquire } = useEnquire();
  const photos = photosOf(stay);
  const [index, setIndex] = useState(0);
  const href = `/stay/${stay.slug}`;
  const chips = (stay.highlights || []).filter((h) => !/guests|bedroom/i.test(h)).slice(0, 4);
  const select = () => track("select_item", { item_id: stay.slug, item_name: stay.title, item_list_name: listName, index: position });

  return (
    <article
      onClickCapture={(e) => { if ((e.target as HTMLElement).closest("a")) select(); }}
      className="relative grid overflow-hidden rounded-[20px] border border-[#E6DCCB] bg-white shadow-[0_8px_24px_rgba(28,28,28,0.06)] transition-shadow hover:shadow-[0_12px_32px_rgba(28,28,28,0.12)] md:grid-cols-[300px_minmax(0,1fr)_210px] lg:grid-cols-[330px_minmax(0,1fr)_220px]"
    >
      {/* Photo */}
      <div className="relative p-2.5 md:pr-0">
        <Link href={href} tabIndex={-1} aria-hidden className="relative block h-[210px] overflow-hidden rounded-[14px] md:h-full md:min-h-[230px]">
          <Slides photos={photos} index={index} alt={() => `${stay.title}, homestay in ${stay.city}`} sizes="(min-width: 768px) 330px, 100vw" className="object-cover" priority={priority} />
          {photos.length > 1 && (
            <span className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
              {photos.slice(0, 5).map((_, dot) => (
                <span key={dot} className={`size-[6px] rounded-full bg-white ${dot === index % Math.min(photos.length, 5) ? "" : "opacity-50"}`} />
              ))}
            </span>
          )}
        </Link>
        {bestMatch ? (
          <span className="absolute left-5 top-5 z-10 rounded-full bg-pine px-3 py-1.5 text-[12px] font-semibold text-white shadow-sm">Best match</span>
        ) : stay.badge ? (
          <span className="absolute left-5 top-5 z-10 rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-semibold text-ink shadow-sm">{stay.badge}</span>
        ) : null}
        <button
          type="button"
          aria-label={saved ? `Remove ${stay.title} from saved` : `Save ${stay.title}`}
          aria-pressed={saved}
          onClick={() => { if (!saved) track("add_to_wishlist", { item_id: stay.slug, item_name: stay.title }); onSave(); }}
          className="absolute right-5 top-5 z-20 grid size-9 place-items-center rounded-full bg-white/90 shadow-[0_2px_8px_rgba(0,0,0,0.12)]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? "#2E6A5F" : "none"} aria-hidden>
            <path d="M12.1 19.3 5.4 12.8A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 6.6 5.6l-6.5 6.5Z" stroke={saved ? "#2E6A5F" : "#3C3C3C"} strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </button>
        {photos.length > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => { setIndex((i) => (i + photos.length - 1) % photos.length); track("photo_browse", { stay: stay.slug, where: listName }); }} className="absolute left-5 top-1/2 z-20 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white text-lg leading-none text-[#4a4a4a] shadow-[0_2px_8px_rgba(0,0,0,0.16)]">‹</button>
            <button type="button" aria-label="Next photo" onClick={() => { setIndex((i) => (i + 1) % photos.length); track("photo_browse", { stay: stay.slug, where: listName }); }} className="absolute right-5 top-1/2 z-20 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white text-lg leading-none text-[#4a4a4a] shadow-[0_2px_8px_rgba(0,0,0,0.16)] md:right-3">›</button>
          </>
        )}
      </div>

      {/* Details */}
      <div className="min-w-0 px-4 pb-2 pt-2 md:px-5 md:py-5">
        <h3 className="font-display text-[22px] font-medium leading-[1.15] tracking-[-0.2px] text-ink md:text-[24px]">
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] hover:text-pine">{stay.title}</Link>
        </h3>
        <p className="mt-1.5 flex items-start gap-1.5 text-[13px] leading-snug text-pine">
          <Pin />
          <span><span className="font-medium underline decoration-pine/30 underline-offset-2">{area(stay.address)}</span> · {stay.walkNote}</span>
        </p>
        <p className="mt-2.5 text-[14px] leading-snug text-[#4a4a4a]">{stay.blurb}</p>
        <p className="mt-3 text-[13px] font-semibold text-ink">
          Entire flat · {stay.bedroomsLabel} · {stay.guestsLabel}
        </p>
        {chips.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {chips.map((c) => (
              <li key={c} className="rounded-full bg-[#F4F0E6] px-2.5 py-1 text-[12px] text-[#46433F]">{c}</li>
            ))}
          </ul>
        )}
        <ul className="mt-3 space-y-1 text-[13px] leading-snug">
          <li className="flex items-start gap-1.5 font-semibold text-[#146B3A]"><Tick />Free cancellation up to 7 days before check-in</li>
          <li className="flex items-start gap-1.5 text-[#146B3A]"><Tick />Superhost who replies within an hour</li>
        </ul>
      </div>

      {/* Rating + call to action */}
      <div className="flex flex-col gap-3 border-t border-[#F0E8DA] px-4 pb-4 pt-3 md:border-l md:border-t-0 md:px-5 md:py-5">
        <div className="flex items-center justify-between gap-3 md:justify-end">
          <div className="text-left md:text-right">
            <p className="text-[15px] font-semibold leading-tight text-ink">{ratingWord(stay.rating)}</p>
            <p className="text-[12px] text-mist">{stay.reviewCount} {stay.reviewCount === 1 ? "review" : "reviews"} on Airbnb</p>
          </div>
          <span className="grid size-11 shrink-0 place-items-center rounded-[10px_10px_10px_2px] bg-pine text-[16px] font-semibold text-white" aria-label={`Rated ${stay.rating.toFixed(1)} out of 5`}>
            {stay.rating.toFixed(1)}
          </span>
        </div>
        <p className="self-start rounded-full bg-gradient-to-r from-[#146B3A] to-[#2E9A62] px-3 py-1 text-[11.5px] font-medium text-white md:self-end" suppressHydrationWarning>
          {bookedLabel(stay.slug)}
        </p>
        <div className="mt-auto flex gap-2 md:flex-col">
          <Link href={href} className="relative z-10 flex flex-1 items-center justify-center gap-1 rounded-[12px] bg-pine px-4 py-3 text-[15px] font-semibold text-white hover:bg-[#245548]">
            See availability <span aria-hidden>›</span>
          </Link>
          <button
            type="button"
            onClick={() => openEnquire({ stay: stay.title, source: "guide_card" })}
            className="relative z-10 flex-1 rounded-[12px] border border-pine px-4 py-3 text-[15px] font-semibold text-pine hover:bg-[#F4F0E6] md:flex-none md:py-2.5"
          >
            Enquire
          </button>
        </div>
      </div>
    </article>
  );
}

export function StayListing({
  stays,
  featured,
  heading,
  listName,
}: {
  stays: Property[];
  /** Stays this page is about. Listed first and marked "Best match". */
  featured: string[];
  heading: string;
  listName: string;
}) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [saved, setSaved] = useState<string[]>([]);
  const ordered = [...stays.filter((s) => featured.includes(s.slug)), ...stays.filter((s) => !featured.includes(s.slug))];
  const active = FILTERS.find((f) => f.key === filter)!;
  const shown = ordered.filter(active.test);
  const usable = FILTERS.filter((f) => f.key === "all" || ordered.some(f.test));
  const markBest = featured.length > 0 && featured.length < stays.length;

  useEffect(() => {
    track("view_item_list", { item_list_name: listName, items: ordered.length });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listName]);

  return (
    <section id="stays" aria-labelledby="stays-heading" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <h2 id="stays-heading" className="font-display text-[20px] leading-tight text-ink md:text-[30px]">{heading}</h2>
        <p className="text-[13px] text-mist md:text-[14px]" aria-live="polite">
          {shown.length} of {ordered.length} {ordered.length === 1 ? "stay" : "stays"} · whole private flats
        </p>
      </div>
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label="Filter stays">
        {usable.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={filter === f.key}
            onClick={() => { setFilter(f.key); track("guide_filter", { filter: f.key, item_list_name: listName }); }}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${filter === f.key ? "border-pine bg-pine text-white" : "border-[#D9CDB8] bg-white text-ink hover:border-pine"}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-4">
        {shown.map((s, i) => (
          <StayResultCard
            key={s.slug}
            stay={s}
            position={i + 1}
            listName={listName}
            bestMatch={markBest && featured.includes(s.slug)}
            priority={i === 0}
            saved={saved.includes(s.slug)}
            onSave={() => setSaved((cur) => (cur.includes(s.slug) ? cur.filter((x) => x !== s.slug) : [...cur, s.slug]))}
          />
        ))}
      </div>
    </section>
  );
}

/** Compact stay links used inside the written guide, so readers further down can still jump to a stay. */
export function StayMiniCards({ stays, listName }: { stays: Property[]; listName: string }) {
  return (
    <div className="my-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {stays.map((s, i) => (
        <Link
          key={s.slug}
          href={`/stay/${s.slug}`}
          onClick={() => track("select_item", { item_id: s.slug, item_name: s.title, item_list_name: `${listName}_inline`, index: i + 1 })}
          className="group flex items-center gap-3 rounded-[16px] border border-[#E6DCCB] bg-white p-2.5 hover:border-pine"
        >
          <span className="relative size-[72px] shrink-0 overflow-hidden rounded-[12px]">
            <Photo src={photosOf(s)[0]} alt={`${s.title}, homestay in ${s.city}`} fill sizes="72px" className="object-cover" />
          </span>
          <span className="min-w-0">
            <span className="block font-display text-[17px] leading-tight text-ink">{s.title}</span>
            <span className="mt-0.5 block text-[12px] text-mist">★ {s.rating.toFixed(1)} · {s.guestsLabel}</span>
            <span className="mt-1 block text-[13px] font-semibold text-pine group-hover:underline">See availability ›</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Phone-only bar that appears once the stay list has scrolled away, bringing readers back to it. */
export function BackToStaysBar({ count, listName }: { count: number; listName: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = document.getElementById("stays");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div data-bottom-dock className={`fixed inset-x-0 bottom-0 z-40 border-t border-[#E6DCCB] bg-white/95 px-4 py-3 backdrop-blur transition-transform md:hidden ${show ? "translate-y-0" : "translate-y-full"}`} aria-hidden={!show}>
      <a
        href="#stays"
        tabIndex={show ? 0 : -1}
        onClick={() => track("back_to_stays", { item_list_name: listName })}
        className="flex items-center justify-between rounded-[12px] bg-pine px-4 py-3 text-white"
      >
        <span className="text-[14px] font-semibold">See the {count} {count === 1 ? "stay" : "stays"}</span>
        <span className="text-[13px]">Free cancellation · ★ Superhost</span>
      </a>
    </div>
  );
}
