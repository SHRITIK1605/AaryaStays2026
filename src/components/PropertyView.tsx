"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { saveStayQuery } from "@/lib/stay-query";
import { useEnquire } from "./EnquireOverlay";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { Photo } from "./Photo";
import { Slides } from "./Slides";
import { StaySearch } from "./StaySearch";
import type { Property } from "@/lib/types";

function stayDisplayTitle(title: string) {
  return title;
}

function stayArea(address: string, city: string) {
  const skip = new Set([city, "Maharashtra", "India"].map((part) => part.trim().toLowerCase()).filter(Boolean));
  return address
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part && !skip.has(part.toLowerCase()))
    .join(" / ");
}

function HostCard({ stay, onContact }: { stay: Property; onContact: () => void }) {
  return (
    <div className="flex items-center gap-2 rounded-[10px] border border-[#E1DCD4] bg-white px-2.5 py-2">
      <Photo src={stay.hostImage} alt="" width={36} height={36} sizes="36px" className="size-9 shrink-0 rounded-full object-cover" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 whitespace-nowrap text-[12px] leading-none sm:text-[14px]">
          <span className="font-semibold">{stay.hostName}</span>
        </p>
        <p className="mt-1 text-[11px] leading-none text-[#64748b] sm:text-[13px]">{stay.hostNote}</p>
      </div>
      <button type="button" onClick={onContact} className="contact-cta flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[12px] px-4 py-2.5 text-[14px] font-semibold leading-none text-white transition-transform active:scale-[0.97] sm:text-[15px]">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H9l-5 4V5.5Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        </svg>
        Contact host
      </button>
    </div>
  );
}

export function PropertyView({
  property,
}: {
  property: Property;
  checkIn?: string;
  checkOut?: string;
  guests?: string;
}) {
  const live = property;
  const photos = live.gallery.length ? live.gallery : live.cardImages;
  const [index, setIndex] = useState(0);
  const [more, setMore] = useState(false);
  const [warm, setWarm] = useState<number | null>(null);
  const { openEnquire } = useEnquire();
  const hostRef = useRef<HTMLDivElement>(null);
  const contactHost = (source: string) => () => openEnquire({ stay: stay.title, source });
  const photoBrowsed = useRef(false);
  function showPhoto(next: number | ((value: number) => number)) {
    if (!photoBrowsed.current) {
      photoBrowsed.current = true;
      track("photo_browse", { item_id: property.slug, item_name: property.title });
    }
    setIndex(next);
  }
  useEffect(() => {
    track("view_item", { item_id: property.slug, item_name: property.title, item_category: property.bedroomsLabel });
  }, [property.slug, property.title, property.bedroomsLabel]);
  const router = useRouter();
  const stay = live;
  const title = stayDisplayTitle(stay.title);
  const area = stayArea(stay.address, stay.city);

  function search(query: { checkIn: string; checkOut: string; guests: number }) {
    saveStayQuery(query);
    router.push("/#stays");
  }

  return (
    <div className="bg-cream text-ink" data-stay-name={stay.title}>
      <Navbar search={<StaySearch onSearch={search} />} desktopSearch={<StaySearch appearance="dock" onSearch={search} />} />
      <main className="mx-auto max-w-[1240px] px-4 pt-3 md:px-0">
        <div className="flex flex-col gap-3">
          <div className="relative flex h-[calc((100svh-218px)*0.75)] items-center justify-center overflow-hidden rounded-[25px] bg-[#E6E6E6] lg:h-[calc((100svh-216px)*0.75)]">
            <Slides photos={photos} index={index} warm={warm} alt={(i) => `${stay.title} in ${stay.city}, photo ${i + 1}`} priority sizes="(max-width: 1280px) 100vw, 1240px" className="object-contain" />
            <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between md:inset-x-6">
              <button type="button" className="grid size-8 place-items-center rounded-full bg-white/85 text-[16px] leading-none" onClick={() => showPhoto((value) => (value + photos.length - 1) % photos.length)} aria-label="Previous photo">‹</button>
              <button type="button" className="grid size-8 place-items-center rounded-full bg-white/85 text-[16px] leading-none" onClick={() => showPhoto((value) => (value + 1) % photos.length)} aria-label="Next photo">›</button>
            </div>
            <span className="absolute bottom-3 right-3 rounded-md bg-black/50 px-1.5 py-0.5 text-[11px] font-medium text-white">
              {index + 1}/{photos.length}
            </span>
          </div>
          <div className="flex shrink-0 gap-3 overflow-x-auto">
            {photos.map((src, photoIndex) => (
              <button key={src + photoIndex} type="button" aria-label={`Show photo ${photoIndex + 1} of ${photos.length}`} onPointerEnter={() => setWarm(photoIndex)} onPointerDown={() => setWarm(photoIndex)} onFocus={() => setWarm(photoIndex)} onClick={() => showPhoto(photoIndex)} className={`relative h-[88px] w-[112px] shrink-0 overflow-hidden rounded-[12px] lg:h-[102px] lg:w-[144px] `}>
                <Photo src={src} alt="" fill sizes="144px" className="object-cover" />
                {photoIndex === index && <span className="pointer-events-none absolute inset-0 rounded-[12px] border-[3px] border-pine" aria-hidden />}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-8 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1>
              <span className="block whitespace-nowrap font-display text-[20px] leading-none tracking-[-0.2px] sm:text-[28px] md:text-[36px]">{title}</span>
              <span className="mt-1 block truncate text-[12px] font-normal leading-tight text-pine sm:text-[14px]">{area}</span>
            </h1>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-display text-[20px] font-semibold leading-none sm:text-[28px] md:text-[36px]">★ {stay.rating.toFixed(1)}</p>
            <p className="mt-1 text-[12px] leading-tight text-[#687281] sm:text-[14px]">({stay.reviewCount} {stay.reviewCount === 1 ? "review" : "reviews"})</p>
          </div>
        </div>
        <div ref={hostRef} className="mt-4 lg:hidden">
          <HostCard stay={stay} onContact={contactHost("host_card_top")} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {(stay.highlights?.length ? stay.highlights : [stay.guestsLabel, stay.bedroomsLabel, "Wi-Fi", "Kitchen"]).map((chip) => (
            <span key={chip} className="rounded-[7px] bg-sage/30 px-3 py-2 text-[13px] font-medium text-[#474732]">{chip}</span>
          ))}
        </div>

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,720px)_420px]">
          <div>
            <p className="text-[14px] italic text-pine">About the stay</p>
            <h2 className="font-display text-[32px]">Why You’ll Love This Stay</h2>
            <p className="mt-3 text-[15px] font-semibold leading-[1.9]">{stay.tagline || `A comfortable home in ${stay.city}, made for easy stays.`}</p>
            {/* Full text is always in the page (Google reads it); it is only visually clamped until "Read More". */}
            <p className={`text-[15px] leading-[1.9] text-mist ${more ? "" : "line-clamp-2"}`}>{stay.description}</p>
            <p>
              {stay.description.length > 140 && (
                <button type="button" className="text-[15px] font-bold text-clay underline" onClick={() => setMore((value) => !value)}>
                  {more ? "Show less" : "Read More →"}
                </button>
              )}
            </p>

            <p className="mt-10 text-[14px] italic text-pine">What&apos;s included</p>
            <h2 className="font-display text-[32px]">Facilities</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
              {stay.amenities.map((amenity) => (
                <div key={amenity} className="rounded-2xl border border-line bg-white px-3 py-3 text-[14px]">{amenity}</div>
              ))}
            </div>

            <p className="mt-10 text-[14px] italic text-pine">What&apos;s nearby</p>
            <h2 className="font-display text-[32px]">Explore</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {stay.nearby.map((group) => (
                <div key={group.category} className="rounded-2xl border border-line bg-white p-4">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.4px] text-pine">{group.category}</p>
                  {group.places.map((place) => (
                    <div key={place.name} className="mt-3 flex items-center justify-between text-[14px]">
                      <span>{place.name}</span>
                      <span className="rounded-full border border-clay/40 px-2 py-1 text-[11px] text-clay">{place.distance}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <p className="mt-10 text-[14px] italic text-pine">Before you book</p>
            <h2 className="font-display text-[32px]">House Rule & Policies</h2>
            <div className="mt-4 grid gap-x-12 md:grid-cols-2">
              {[
                ["Check-in", stay.checkIn],
                ["Check-out", stay.checkOut],
                ["Cancellation", stay.cancellation],
                ["Max Guests", stay.maxGuests],
                ["Pets", stay.pets],
                ["Smoking", stay.smoking],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between border-b border-line py-3 text-[14px]">
                  <span className="text-[#64748b]">{label}</span>
                  <span className="font-medium text-clay/90">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <aside id="location" className="lg:sticky lg:top-[88px]">
            <div className="mb-6 hidden lg:block">
              <HostCard stay={stay} onContact={contactHost("host_card_sidebar")} />
            </div>
            <h2 className="font-display text-[24px]">Location</h2>
            <iframe
              title={`Map of ${stay.title}`}
              className="mt-4 h-[320px] w-full rounded-[20px] border-0 md:h-[464px]"
              src={`https://maps.google.com/maps?q=${stay.lat},${stay.lng}&z=14&output=embed`}
            />
            <p className="mt-3 text-[13px] text-mist">{stay.address}</p>
          </aside>
        </div>
      </main>
      <Footer />
      <div className="h-[76px] lg:hidden" aria-hidden />
      <div
        data-bottom-dock
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E1DCD4] bg-white/95 px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-6px_20px_rgba(0,0,0,0.08)] backdrop-blur lg:hidden"
      >
        <HostCard stay={stay} onContact={contactHost("host_card_sticky_bar")} />
      </div>
    </div>
  );
}
