"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { saveStayQuery } from "@/lib/stay-query";
import { Footer } from "./Footer";
import { Photo } from "./Photo";
import { Slides } from "./Slides";
import { Navbar } from "./Navbar";
import { useEnquire } from "./EnquireOverlay";
import { StaySearch } from "./StaySearch";
import type { Property } from "@/lib/types";
import { bookedLabel } from "@/lib/bookings";
import { track } from "@/lib/analytics";

const heroSlides = [
  {
    alt: "A reading nook with an olive sofa and warm light",
    landscape: "/images/hero/reading-landscape.webp",
    square: "/images/hero/reading-square.webp",
  },
  {
    alt: "Friends cooking together in a cozy kitchen",
    landscape: "/images/hero/cooking-landscape.webp",
    square: "/images/hero/cooking-square.webp",
  },
  {
    alt: "A family playing a board game together",
    landscape: "/images/hero/games-landscape.webp",
    square: "/images/hero/games-square.webp",
  },
];

function HeroSlideshow() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0">
      {heroSlides.map((slide, slideIndex) => {
        const active = slideIndex === index;
        return (
          <div key={slide.landscape} className={`absolute inset-0 transition-opacity ease-in-out ${active ? "opacity-100" : "opacity-0"}`} style={{ transitionDuration: "2500ms" }} aria-hidden={!active}>
            <Photo src={slide.square} alt={active ? slide.alt : ""} fill priority={slideIndex === 0} sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-center lg:hidden" />
            <Photo src={slide.landscape} alt={active ? slide.alt : ""} fill priority={slideIndex === 0} sizes="(min-width: 1024px) 58vw, 100vw" className="hidden object-cover object-center lg:block" />
          </div>
        );
      })}
    </div>
  );
}

const perks = [
  { title: "Free Cancellation", text: "up to 7 days before check-in", icon: "calendar" },
  { title: "Welcome Drinks", text: "on arrival", icon: "drink" },
  { title: "Festive OFF", text: "10% weekly & 20% on monthly stays", icon: "tag" },
] as const;

const facilities = [
  { title: "Safe & Secure", text: "CCTV and verified properties ensure a safe and peaceful stay.", icon: "/icons/facilities/cctv.svg" },
  { title: "Female-Friendly", text: "Thoughtfully selected homes for a comfortable stay.", icon: "/icons/facilities/female.svg" },
  { title: "Kitchen Space", text: "Cooking facilities make preparing meals simple and convenient.", icon: "/icons/facilities/kitchen.svg" },
  { title: "City-Centered", text: "Stay central, with everything just minutes away.", icon: "/icons/facilities/city.svg" },
];

const smallFacilities = [
  { title: "Parking", icon: "/icons/facilities/parking.svg" },
  { title: "Comfort Living", icon: "/icons/facilities/living.svg" },
  { title: "Wifi", icon: "/icons/facilities/wifi.svg" },
  { title: "TV", icon: "/icons/facilities/tv.svg" },
  { title: "AC", icon: "/icons/facilities/ac.svg" },
  { title: "Washing Machine", icon: "/icons/facilities/washing.svg" },
];

function FacilityIcon({ src, className }: { src: string; className: string }) {
  const mask = `url(${src}) center / contain no-repeat`;
  return <span aria-hidden className={`inline-block shrink-0 bg-[#5A5844] ${className}`} style={{ mask, WebkitMask: mask }} />;
}

// Places to see in Thane. No distances: they differ for each of our stays.
// Every card opens the full "Things to do in Thane" guide.
const places = [
  ["Masunda Lake (Talao Pali)", "Lake", "/images/near-lake.webp"],
  ["Upvan Lake", "Lake", "/images/places/upvan-lake.webp"],
  ["Yeoor Hills", "Hills & trails", "/images/places/yeoor-hills.webp"],
  ["Thane Creek Flamingos", "Birdwatching", "/images/places/flamingos.webp"],
  ["Kopineshwar Temple", "Temple", "/images/places/kopineshwar-temple.webp"],
  ["Lakeshore (Viviana) Mall", "Shopping", "/images/near-mall.webp"],
  ["Tikuji-ni-Wadi", "Water park", "/images/near-waterpark.webp"],
  ["Ram Maruti Road", "Street food & shopping", "/images/near-station.webp"],
  ["Ghodbunder Fort", "Fort", "/images/places/ghodbunder-fort.webp"],
];

// Real guest reviews, copied word for word from the Airbnb listings (December 2026).
const stories = [
  ["Diksha", "Central Located 3BHK · June 2026", "it was a beautiful place, really loved it. didn't even felt like bnb it felt like home. rohit is an amazing host, kept checking if i need anything at all. amazing experience, thanks rohit."],
  ["Bhushan", "MovieMax 1BHK · December 2026", "Very good Host. Rohit's places always been great for stay. Clear and crisp instructions, easy to get inside. And pure privacy. Thanks Rohit. Loved to stay here. Great projector and sitting. Movie lovers must come."],
  ["Sharvil", "Boho 2 BHK · June 2026", "Rohit went above and beyond to make us feel at home. Since we were traveling with children, he thoughtfully made all the necessary arrangements to ensure the apartment was baby-friendly."],
  ["Nikhil", "Central Located 3BHK · November 2026", "It was a wonderful stay. The host was very polite, welcoming, and always available whenever needed. Had a comfortable and pleasant experience. Highly recommended!"],
  ["Arunkumar", "Boho 2 BHK · May 2026", "Good place to stay right next to Thane station. For me the place was walkable close to all home needs."],
  ["Bhavesh", "Central Located 3BHK · September 2026", "Good place to stay with family"],
];

function PerkIcon({ name }: { name: (typeof perks)[number]["icon"] }) {
  const common = "h-6 w-6 md:h-8 md:w-8";
  if (name === "calendar") {
    return (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden className={common}>
        <rect x="5" y="7" width="22" height="20" rx="3" stroke="currentColor" strokeWidth="1.8" />
        <path d="M5 13h22M11 5v4M21 5v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M11 19.2h3.2M17.8 19.2H21M11 23h3.2M17.8 23H21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "drink") {
    return (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden className={common}>
        <path d="M11 13.5h11.2l-1 11.6a2.4 2.4 0 0 1-2.4 2.2h-4.4a2.4 2.4 0 0 1-2.4-2.2l-1-11.6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9.5 13.5h14.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M14.2 13.5c.3-2.2 1.4-3.4 3-3.4h.2c1.6 0 2.6 1 3 2.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M20.2 10V6.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M20.2 6.4c1.8.2 2.8 1 2.8 2.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden className={common}>
      <path d="M14.2 6.8h9.2A2.4 2.4 0 0 1 25.8 9.2v13.6a2.4 2.4 0 0 1-2.4 2.4h-9.2L6.8 16l7.4-9.2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="15.4" cy="16" r="1.45" fill="currentColor" />
    </svg>
  );
}

function badgeTone(badge: string) {
  const text = badge.toLowerCase();
  if (text.includes("favourite") || text.includes("favorite")) return "from-[#FF4E88] to-[#FF9B45]";
  if (text.includes("prime")) return "from-[#C48A52] to-[#E8C48A]";
  return "from-[#E25A78] to-[#F09A62]";
}

function locationLine(address: string) {
  if (/ram maruti/i.test(address) && /gokhale/i.test(address)) {
    return "Prime location near Ram Maruti Road and Gokhale Road shopping district";
  }
  return `Prime location near ${address.replace(/^near\s+/i, "")}`;
}

function bookedPillLabel(property: Property) {
  return bookedLabel(property.slug);
}

function PinIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0">
      <path d="M8 14s4.2-3.6 4.2-6.6A4.2 4.2 0 0 0 8 3.2a4.2 4.2 0 0 0-4.2 4.2C3.8 10.4 8 14 8 14Z" stroke="#4d4d4d" strokeWidth="1.3" />
      <circle cx="8" cy="7.3" r="1.2" fill="#4d4d4d" />
    </svg>
  );
}

function WalkIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0">
      <circle cx="10.2" cy="2.25" r="1.15" stroke="#4d4d4d" strokeWidth="1.25" />
      <path d="M9.6 3.55 7.35 8.35" stroke="#4d4d4d" strokeWidth="1.25" strokeLinecap="round" />
      <path d="M8.55 5.45 5.15 7.15M8.55 5.45 12.35 6.55" stroke="#4d4d4d" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.35 8.35 4.35 13.7M7.35 8.35 10.85 11.55 9.85 14.15" stroke="#4d4d4d" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MapIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0">
      <path d="M2.2 4.2 6 2.8l4 1.6 3.8-1.4v9.6L10 14.2l-4-1.6-3.8 1.4V4.2Z" stroke="#4d4d4d" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M6 2.8v9.8M10 4.4v9.8" stroke="#4d4d4d" strokeWidth="1.2" />
    </svg>
  );
}

function TrendIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0">
      <path d="M2.4 11.2 6 7.8l2.1 2L13.2 4.4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.6 4.4H13.2V8" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden className="mt-px shrink-0">
      <path d="M2.5 13.5h11M3.4 13.5V6.2L8 3.2l4.6 3V13.5" stroke="#14958A" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M6.4 13.5v-3.2h3.2v3.2M6.2 7.6h.1M9.7 7.6h.1M6.2 9.8h.1M9.7 9.8h.1" stroke="#14958A" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function HomePage({ initialProperties }: { initialProperties: Property[] }) {
  const properties = initialProperties;
  const [saved, setSaved] = useState<string[]>([]);
  const [photoIndex, setPhotoIndex] = useState<Record<string, number>>({});
  const [placeStart, setPlaceStart] = useState(0);

  const visiblePlaces = useMemo(() => {
    const list = [];
    for (let i = 0; i < places.length; i += 1) list.push(places[(placeStart + i) % places.length]);
    return list;
  }, [placeStart]);

  const { openEnquire } = useEnquire();

  function search(stay: { checkIn: string; checkOut: string; guests: number }) {
    saveStayQuery(stay);
    document.getElementById("stays")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="bg-cream text-ink">
      <Navbar search={<StaySearch onSearch={search} />} desktopSearch={<StaySearch appearance="dock" onSearch={search} />} />
      <section className="relative bg-[#F4F0E6]">
        <div className="md:grid md:min-h-[clamp(480px,52vw,680px)] md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:grid-cols-[minmax(420px,0.92fr)_minmax(0,1.08fr)]">
          <div className="flex flex-col justify-center px-5 py-8 md:py-12 md:pl-[clamp(24px,5vw,88px)] md:pr-[clamp(20px,3vw,48px)] lg:py-16">
            <p className="text-[13px] font-semibold tracking-[0.18em] text-pine">HOMESTAYS IN THANE</p>
            <h1 className="mt-5 font-display text-[36px] font-medium leading-[1.05] tracking-[-0.4px] text-[#1c1c1c] sm:text-[46px] md:text-[clamp(40px,5.2vw,68px)] lg:tracking-[-0.8px]">
              A Stay that
              <br />
              <span className="whitespace-nowrap">Feels <span className="italic text-pine">Home</span></span>
            </h1>
            <div className="mt-7 flex flex-wrap items-start gap-x-3 gap-y-4 sm:gap-x-4 lg:mt-10">
              <button
                type="button"
                onClick={() => openEnquire()}
                className="group inline-flex h-[52px] items-center gap-2.5 rounded-full bg-pine pl-2 pr-6 text-[15px] font-semibold text-white shadow-[0_10px_24px_rgba(46,106,95,0.35)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(46,106,95,0.45)] active:translate-y-0"
              >
                <span className="grid size-9 place-items-center rounded-full bg-white/15 transition group-hover:bg-white/25">
                  <img src="/icons/phone.svg" alt="" width={18} height={18} />
                </span>
                Talk to us
              </button>
              <div className="flex flex-col items-center">
                <a
                  href="/mehmaaan"
                  className="group inline-flex h-[52px] items-center gap-2 rounded-full border border-pine/25 bg-white px-6 text-[15px] font-semibold text-pine shadow-[0_6px_18px_rgba(28,28,28,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-pine hover:shadow-[0_10px_24px_rgba(28,28,28,0.12)] active:translate-y-0"
                >
                  Visit Mehmaaan
                  <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                </a>
                <span className="mt-2 rounded-full bg-[#E0E0C4] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#46433F]">for hosts</span>
              </div>
            </div>
          </div>
          <div className="relative aspect-square overflow-hidden md:aspect-auto md:h-full md:rounded-tl-[clamp(64px,9vw,120px)]">
            <HeroSlideshow />
          </div>
        </div>
      </section>

      <section id="stays" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 py-8 md:px-0 md:py-10">
        <div className="text-center">
          <h2 className="font-display text-[26px] font-medium tracking-[-0.4px] sm:text-[36px] md:text-[64px]">
            Stay <span className="italic text-pine">Your Way</span>
          </h2>
          <p className="mt-3 font-display text-[15px] italic leading-snug text-[#3c3c3c] sm:text-[20px] md:text-[28px]">
            “Let <span className="not-italic font-medium text-pine">Aarya Stays</span> turn your journey into<br />
            <span className="whitespace-nowrap">beautiful memories.”</span>
          </p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {properties.map((property) => {
            const photos = property.homePhotos?.length ? property.homePhotos : [...new Set([...(property.cardImages || []), ...(property.gallery || [])])];
            const index = photoIndex[property.slug] || 0;
            const liked = saved.includes(property.slug);
            return (
              <article key={property.slug} onClickCapture={(event) => { if ((event.target as HTMLElement).closest("a")) track("select_item", { item_id: property.slug, item_name: property.title, item_list_name: "homepage_stays" }); }} className="relative flex flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_10px_28px_rgba(28,28,28,0.08)]">
                <div className="relative p-2.5 pb-0">
                  <Link href={`/stay/${property.slug}`} className="relative block h-[214px] overflow-hidden rounded-[16px]">
                    <Slides photos={photos} index={index} alt={() => `${property.title} in ${property.city}`} sizes="(min-width: 768px) 400px, 100vw" className="object-cover" />
                    {photos.length > 1 && (
                      <span className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
                        {photos.slice(0, 4).map((_, dot) => (
                          <span key={dot} className={`size-[6px] rounded-full bg-white ${dot === index % photos.length ? "" : "opacity-50"}`} />
                        ))}
                      </span>
                    )}
                  </Link>
                  {property.badge && (
                    <span className={`absolute left-5 top-5 z-10 rounded-full bg-gradient-to-r ${badgeTone(property.badge)} px-3 py-1.5 text-[12px] font-medium text-white shadow-sm`}>
                      {property.badge}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label="Save stay"
                    aria-pressed={liked}
                    onClick={() => {
                      if (!liked) track("add_to_wishlist", { item_id: property.slug, item_name: property.title });
                      setSaved((current) =>
                        current.includes(property.slug) ? current.filter((slug) => slug !== property.slug) : [...current, property.slug],
                      );
                    }}
                    className="absolute right-5 top-5 z-20 grid size-9 place-items-center rounded-full bg-white/90 shadow-[0_2px_8px_rgba(0,0,0,0.12)]"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={liked ? "#2E6A5F" : "none"} aria-hidden>
                      <path
                        d="M12.1 19.3 5.4 12.8A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 6.6 5.6l-6.5 6.5Z"
                        stroke={liked ? "#2E6A5F" : "#3C3C3C"}
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  {photos.length > 1 && (
                    <>
                      <button type="button" className="absolute left-5 top-[118px] z-20 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white text-lg leading-none text-[#4a4a4a] shadow-[0_2px_8px_rgba(0,0,0,0.16)]" onClick={() => setPhotoIndex((map) => ({ ...map, [property.slug]: (index + photos.length - 1) % photos.length }))} aria-label="Previous photo">‹</button>
                      <button type="button" className="absolute right-5 top-[118px] z-20 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white text-lg leading-none text-[#4a4a4a] shadow-[0_2px_8px_rgba(0,0,0,0.16)]" onClick={() => setPhotoIndex((map) => ({ ...map, [property.slug]: (index + 1) % photos.length }))} aria-label="Next photo">›</button>
                    </>
                  )}
                </div>
                <div className="flex flex-1 flex-col px-4 pb-4 pt-3.5">
                  <Link href={`/stay/${property.slug}`} className="block text-inherit after:absolute after:inset-0 after:rounded-[22px] after:content-['']" aria-label={`View ${property.title}`}>
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-display text-[16px] font-medium leading-[1.15] tracking-[-0.2px] text-[#1c1c1c] sm:text-[22px]">{property.title}</h4>
                      <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FFF4C8] px-2 py-1 text-[12px] font-semibold text-[#1c1c1c]">
                        <span className="text-[#E2B100]">★</span>
                        {property.cardRating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-2 text-[13px] leading-snug text-[#6d6d6d]">{property.blurb}</p>
                  </Link>
                  <p className="mt-3 flex items-center gap-x-1 whitespace-nowrap text-[11px] leading-none text-[#4d4d4d]">
                    <PinIcon />
                    {property.city}
                    <span className="text-[#c8c8c8]">|</span>
                    <WalkIcon />
                    {property.walkNote}
                    <span className="text-[#c8c8c8]">|</span>
                    <MapIcon />
                    <Link href={`/stay/${property.slug}#location`} className="relative z-10 underline decoration-[#4d4d4d]/40 underline-offset-2">
                      Map
                    </Link>
                  </p>
                  <Link href={`/stay/${property.slug}`} className="mt-auto block pt-3 text-inherit">
                    <p className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#146B3A] to-[#2E9A62] px-3 py-1.5 text-[12px] font-medium text-white">
                      <TrendIcon />
                      <span suppressHydrationWarning>{bookedPillLabel(property)}</span>
                    </p>
                    <p className="mt-3 flex items-start gap-1.5 text-[12px] leading-snug text-[#14958A]">
                      <BuildingIcon />
                      <span>{locationLine(property.address)}</span>
                    </p>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-8 md:px-0 md:py-12">
        <div className="text-center">
          <p className="text-[13px] font-semibold tracking-[0.28px] text-pine">INCLUDED AT NO EXTRA COST</p>
          <h2 className="mt-2 font-display text-[26px] font-normal leading-[1.15] text-ink sm:text-[32px] md:text-[40px]">
            With every <span className="italic text-pine">stay.</span>
          </h2>
        </div>
        <div className="mt-6 grid gap-3 md:mt-8 md:grid-cols-3 md:gap-5">
          {perks.map((perk) => (
            <div key={perk.title} className="flex items-center gap-4 rounded-[18px] border border-[#E6DCCB] bg-[#FBF8F2] px-4 py-4 md:px-6 md:py-6">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E0E0C4] text-[#46433F] md:size-14">
                <PerkIcon name={perk.icon} />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[18px] leading-[1.2] text-ink md:text-[21px]">{perk.title}</p>
                <p className="mt-1 text-[13px] leading-[1.35] text-mist md:text-[14px]">{perk.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="facilities" className="mx-auto max-w-[1240px] px-1.5 py-8 sm:px-4 md:px-0 md:py-10">
        <div className="text-center">
          <h2 className="font-display text-[24px] font-normal leading-[1.15] tracking-[0.2px] text-ink sm:text-[32px] md:text-[40px] md:tracking-[0.8px]">
            Comfort that <span className="italic text-pine">matters.</span>
          </h2>
        </div>
        <div className="mt-8 flex gap-[clamp(6px,1.2vw,16px)]">
          {facilities.map((item) => (
            <article key={item.title} className="flex min-w-0 flex-1 flex-col items-center rounded-[clamp(12px,1.6vw,18px)] bg-[#F4F4EA] px-[clamp(4px,1vw,20px)] py-[clamp(10px,1.6vw,18px)] text-center md:aspect-[298/201] md:justify-center">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E0E0C4] md:size-14">
                <FacilityIcon src={item.icon} className="size-5 md:size-7" />
              </span>
              <h3 className="mt-[clamp(6px,1vw,24px)] w-full truncate text-center font-sans text-[8px] font-normal leading-none tracking-tight text-[#46433F] sm:text-[11px] md:text-[clamp(13px,1.5vw,20px)] md:leading-[1.15] md:tracking-normal">{item.title}</h3>
            </article>
          ))}
        </div>
        <div className="mt-4 flex items-start justify-between gap-0.5 rounded-[20px] bg-[#F4F4EA] px-0.5 py-[clamp(12px,2vw,28px)] sm:gap-[clamp(4px,1vw,12px)] sm:px-[clamp(8px,1.6vw,40px)] md:h-[clamp(118px,14vw,175px)] md:items-center md:py-0">
          {smallFacilities.map((item) => (
            <div key={item.title} className="flex min-w-0 flex-1 flex-col items-center text-center">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E0E0C4] md:size-14">
                <FacilityIcon src={item.icon} className="size-5 md:size-7" />
              </span>
              <h3 className="amenity-label mt-[clamp(6px,0.8vw,16px)] w-full whitespace-nowrap text-center font-sans text-[8px] font-normal leading-none text-[#46433F] sm:text-[10px] md:text-[clamp(12px,1.2vw,16px)] md:leading-[1.15]">{item.title}</h3>
            </div>
          ))}
        </div>
      </section>

      <section id="explore" className="bg-sand py-8 md:py-10">
        <div className="mx-auto max-w-[1240px] px-4 md:px-0">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[14px] font-semibold tracking-[0.28px] text-pine">THINGS TO DO IN THANE</p>
              <h2 className="mt-3 font-display text-[24px] font-semibold leading-[1.15] sm:text-[32px] md:text-[40px] md:leading-[1.2]">
                Lakes, hills and good food,
                <br />
                <span className="italic text-clay">all around your stay.</span>
              </h2>
            </div>
            <div className="hidden gap-4 md:flex">
              <button type="button" className="grid size-11 place-items-center rounded-full bg-white text-xl" onClick={() => setPlaceStart((value) => (value + places.length - 1) % places.length)} aria-label="Previous place">‹</button>
              <button type="button" className="grid size-11 place-items-center rounded-full bg-white text-xl" onClick={() => setPlaceStart((value) => (value + 1) % places.length)} aria-label="Next place">›</button>
            </div>
          </div>
          <div className="mt-8 flex gap-5 overflow-x-auto pb-2">
            {visiblePlaces.map(([name, tag, image]) => (
              <Link key={name} href="/guides/things-to-do-in-thane" className="relative block h-[220px] w-[260px] shrink-0 overflow-hidden rounded-[20px] md:w-[295px]">
                <Photo src={image} alt={name} fill sizes="295px" className="object-cover" />
                <div className="absolute inset-0 bg-black/25" />
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-white/85">{tag.toUpperCase()}</p>
                  <p className="mt-0.5 text-[15px] font-semibold">{name}</p>
                </div>
              </Link>
            ))}
          </div>
          <Link href="/guides/things-to-do-in-thane" className="mt-5 inline-block text-[15px] font-semibold text-pine underline-offset-4 hover:underline">
            See all things to do in Thane →
          </Link>
        </div>
      </section>

      <section id="stories" className="mx-auto max-w-[1240px] px-4 py-8 md:px-0 md:py-10">
        <div className="text-center">
          <h2 className="font-display text-[24px] font-semibold sm:text-[32px] md:text-[40px]">
            Hear From Our <span className="italic text-clay">Guests</span>
          </h2>
          <p className="mt-2 text-[14px] text-mist">Reviews from guests who booked our stays on Airbnb</p>
        </div>
        <div className="mt-8 overflow-hidden">
          <div className="review-marquee flex w-max gap-6">
            {[0, 1].flatMap((copy) =>
              stories.map(([name, trip, quote]) => (
              <article key={`${name}-${copy}`} aria-hidden={copy === 1 || undefined} className="w-[min(82vw,360px)] shrink-0 rounded-[15px] border border-mist/50 bg-white p-5 shadow-[0_1px_0.5px_rgba(0,0,0,0.1)]">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#E0E0C4] font-display text-[18px] text-[#46433F]" aria-hidden>{name[0]}</span>
                  <div>
                    <p className="font-semibold text-[#191d23]">{name}</p>
                    <p className="text-[14px] text-mist">{trip}</p>
                  </div>
                </div>
              <p className="mt-4 text-[16px] italic leading-[1.3] text-[#191d23]">“{quote}”</p>
            </article>
              )),
            )}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
