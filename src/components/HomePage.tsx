"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { StaySearch } from "./StaySearch";
import type { Property } from "@/lib/types";

const perks = [
  { title: "Free Cancellation", text: "Cancel 24 hours before check-in" },
  { title: "Welcome Drinks", text: "Get welcome drinks on arrival" },
  { title: "upto 20% OFF", text: "10% off on weekly & 20% on monthly stays" },
];

const facilities = [
  { title: "Safe & Secure", text: "CCTV and verified properties ensure a safe and peaceful stay.", image: "/images/facility-cctv.png", tone: "bg-sage/30", icon: "bg-sage" },
  { title: "Female-Friendly", text: "Thoughtfully selected homes for a comfortable stay.", image: "/images/facility-female.png", tone: "bg-blush/30", icon: "bg-blush" },
  { title: "Kitchen Space", text: "Cooking facilities make preparing meals simple and convenient.", image: "/images/facility-kitchen.png", tone: "bg-sage/30", icon: "bg-sage" },
  { title: "City-Centered", text: "Stay central, with everything just minutes away.", image: "/images/facility-city.png", tone: "bg-blush/30", icon: "bg-blush" },
];

const smallFacilities = [
  "Private Parking",
  "Comfortable Living",
  "Wi-Fi",
  "TV",
  "Air Conditioning",
  "Washing Machine",
];

const places = [
  ["Thane Railway Station", "1.2 km", "/images/near-station.png"],
  ["LakeShore Mall", "1.1 km", "/images/near-mall.png"],
  ["Tikuji Ni Wadi Waterpark", "2.7 km", "/images/near-waterpark.png"],
  ["Jupiter Hospital", "1.0 km", "/images/near-hospital.png"],
  ["Talao Pali", "1.5 km", "/images/near-lake.png"],
];

const stories = [
  ["Priya Sharma", "Mumbai - Thane, Mumbai", "/images/guest-priya.png", "As a solo female traveler, Aarya Stays gave me the confidence to explore completely worry-free. The host was incredibly warm and the property was exactly as described. My go to for every trip now."],
  ["Ananya Krishnan", "Bangalore - Thane, Mumbai", "/images/guest-ananya.png", "Traveled with three girlfriends to Coorg and the Forest Canopy Home was magical. Coffee estate views, home-cooked Kodava food, and the most welcoming female host truly a trip to remember."],
  ["Meera Patel", "Delhi - Thane, Mumbai", "/images/guest-meera.png", "I was nervous about my first solo trip to Kerala. Aarya Stays made it seamless and safe. The backwater cottage was a dream. Their 24/7 support answered every question. I felt genuinely cared for."],
];

function Stars() {
  return <span className="tracking-[2px] text-[#F5BE2E]">★★★★★</span>;
}

export function HomePage({
  initialProperties,
  setupRequired,
}: {
  initialProperties: Property[];
  setupRequired: boolean;
}) {
  const router = useRouter();
  const [properties, setProperties] = useState(initialProperties);
  const [saved, setSaved] = useState<string[]>([]);
  const [photoIndex, setPhotoIndex] = useState<Record<string, number>>({});
  const [placeStart, setPlaceStart] = useState(0);

  useEffect(() => {
    if (!setupRequired) return;
    const raw = localStorage.getItem("aarya-stays-local");
    if (!raw) return;
    try {
      const local = JSON.parse(raw) as Property[];
      if (Array.isArray(local) && local.length) setProperties(local);
    } catch {
      /* keep server data */
    }
  }, [setupRequired]);

  const visiblePlaces = useMemo(() => {
    const list = [];
    for (let i = 0; i < 4; i += 1) list.push(places[(placeStart + i) % places.length]);
    return list;
  }, [placeStart]);

  function search(stay: { checkIn: string; checkOut: string; guests: number }) {
    const params = new URLSearchParams();
    if (stay.checkIn) params.set("checkin", stay.checkIn);
    if (stay.checkOut) params.set("checkout", stay.checkOut);
    params.set("guests", String(stay.guests));
    router.push(`/stay/${properties[0]?.slug || "central-located-3bhk"}?${params.toString()}`);
  }

  return (
    <div className="bg-cream text-ink">
      <Navbar />
      <section className="relative h-[620px] md:h-[760px]">
        <img src="/images/hero.png" alt="Family arriving at a warmly lit home" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-x-0 top-[18%] text-center text-white">
          <h1 className="font-display text-[36px] leading-[1.2] tracking-[0.8px] md:text-[64px] md:tracking-[1.28px]">
            A Stay That Feels Like Home
          </h1>
          <p className="mt-3 text-[16px] tracking-[0.4px] md:text-[20px]">Comfortable stays, made to feel like home.</p>
        </div>
        <StaySearch onSearch={search} />
      </section>

      <section className="mx-auto flex max-w-[1240px] flex-col gap-8 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-0 md:py-16">
        {perks.map((perk, index) => (
          <div key={perk.title} className="flex items-center gap-4 md:contents">
            {index > 0 && <span className="hidden h-9 w-px bg-[#d9d3c8] md:block" />}
            <div className="flex items-center gap-4">
              <span className="grid size-[70px] place-items-center rounded-[20px] bg-[#F8E8DC] text-[26px] text-clay">
                {index === 0 ? "▦" : index === 1 ? "🥤" : "🏷"}
              </span>
              <div>
                <p className="font-display text-[24px]">{perk.title}</p>
                <p className="text-[14px] leading-[1.5] text-mist">{perk.text}</p>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section id="stays" className="mx-auto max-w-[1240px] px-4 pb-16 md:px-0">
        <div className="text-center">
          <h2 className="font-display text-[42px] md:text-[56px]">
            Stay <span className="text-pine">Your Way</span>
          </h2>
          <p className="mt-3 font-display text-[22px] italic md:text-[28px]">
            “Let <span className="not-italic text-clay">Aarya Stays</span> turn your journey into beautiful memories.”
          </p>
        </div>
        <p className="mt-10 text-[13px] font-semibold tracking-[0.4px] text-pine">HANDPICKED FOR YOU</p>
        <h3 className="font-display text-[36px] md:text-[48px]">Featured Stays</h3>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {properties.map((property) => {
            const photos = property.cardImages.length ? property.cardImages : property.gallery;
            const index = photoIndex[property.slug] || 0;
            const photo = photos[index % photos.length];
            const liked = saved.includes(property.slug);
            return (
              <article key={property.slug} className="overflow-hidden rounded-[20px] border border-mist/50 bg-white">
                <div className="relative h-[220px]">
                  <img src={photo} alt={property.title} className="h-full w-full object-cover" />
                  {property.badge && (
                    <span className="absolute left-5 top-5 rounded-[5px] bg-[#9d2862] px-2 py-1 text-[11px] text-white">{property.badge}</span>
                  )}
                  <button
                    type="button"
                    aria-label="Save stay"
                    onClick={() =>
                      setSaved((current) =>
                        current.includes(property.slug) ? current.filter((slug) => slug !== property.slug) : [...current, property.slug],
                      )
                    }
                    className={`absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white text-[22px] ${liked ? "text-clay" : "text-[#c5c5c5]"}`}
                  >
                    ♥
                  </button>
                  {photos.length > 1 && (
                    <>
                      <button type="button" className="absolute left-4 top-1/2 -translate-y-1/2 text-white" onClick={() => setPhotoIndex((map) => ({ ...map, [property.slug]: (index + photos.length - 1) % photos.length }))}>‹</button>
                      <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-white" onClick={() => setPhotoIndex((map) => ({ ...map, [property.slug]: (index + 1) % photos.length }))}>›</button>
                    </>
                  )}
                  <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
                    {photos.slice(0, 4).map((_, dot) => (
                      <span key={dot} className={`size-[8px] rounded-full bg-white ${dot === index % photos.length ? "" : "opacity-40"}`} />
                    ))}
                  </div>
                </div>
                <div className="px-5 pb-5 pt-4">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="font-display text-[24px] leading-[25px]">{property.title}</h4>
                    <span className="inline-flex h-[25px] items-center gap-1 rounded-[5px] bg-[#FEF9E1] px-2 text-[12px] font-semibold">
                      ★ {property.cardRating.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-[#767676]">{property.blurb}</p>
                  <p className="mt-2 text-[10px] text-[#767676]">
                    {property.city} · {property.walkNote} ·{" "}
                    <a href={`/stay/${property.slug}#location`} className="underline">See on Map</a>
                  </p>
                  <p className="mt-4 inline-flex rounded-[5px] bg-gradient-to-r from-[#00483b] to-pine px-2 py-1 text-[10px] text-white">
                    {property.bookedLabel}
                  </p>
                  <p className="mt-3 text-[9px] text-[#767676]">{property.address}</p>
                  <div className="mt-5 flex gap-3">
                    <Link href={`/stay/${property.slug}`} className="grid h-[55px] flex-1 place-items-center rounded-[15px] border border-pine text-[15px] font-medium text-pine">
                      View Details
                    </Link>
                    <a href="tel:+917999913023" className="grid h-[55px] flex-1 place-items-center rounded-[15px] bg-clay/90 text-[15px] font-medium text-white">
                      Enquire
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="facilities" className="mx-auto max-w-[1240px] px-4 pb-16 md:px-0">
        <div className="text-center">
          <p className="text-[14px] font-semibold tracking-[0.28px] text-pine">AARYA STAYS FACILITIES</p>
          <h2 className="mt-2 font-display text-[36px] md:text-[40px]">
            Comfort that <span className="italic text-clay">matters.</span>
          </h2>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {facilities.map((item) => (
            <article key={item.title} className={`rounded-[20px] border border-line p-4 text-center ${item.tone}`}>
              <span className={`mx-auto mt-2 grid size-[70px] place-items-center rounded-full text-[22px] ${item.icon}`}>⌂</span>
              <h3 className="mt-4 font-display text-[20px] font-semibold text-[#46433f]">{item.title}</h3>
              <p className="mt-1 text-[13px] leading-[1.2] text-[#a89c9c]">{item.text}</p>
              <img src={item.image} alt="" className="mt-4 h-[115px] w-full rounded-[11px] object-cover" />
            </article>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {smallFacilities.map((title) => (
            <article key={title} className="rounded-[20px] border border-line bg-[#FCFAF4] px-3 py-6 text-center">
              <span className="mx-auto grid size-[60px] place-items-center rounded-full bg-sage text-[18px]">•</span>
              <h3 className="mt-4 font-display text-[16px] font-semibold text-[#46433f]">{title}</h3>
            </article>
          ))}
        </div>
      </section>

      <section id="explore" className="bg-sand py-14">
        <div className="mx-auto max-w-[1240px] px-4 md:px-0">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[14px] font-semibold tracking-[0.28px] text-pine">EXPLORE AROUND AARYA</p>
              <h2 className="mt-2 font-display text-[34px] font-semibold leading-[1.2] md:text-[40px]">
                Everything you need,
                <br />
                <span className="italic text-clay">just a minutes away.</span>
              </h2>
            </div>
            <div className="hidden gap-4 md:flex">
              <button type="button" className="grid size-11 place-items-center rounded-full bg-white text-xl" onClick={() => setPlaceStart((value) => (value + places.length - 1) % places.length)} aria-label="Previous place">‹</button>
              <button type="button" className="grid size-11 place-items-center rounded-full bg-white text-xl" onClick={() => setPlaceStart((value) => (value + 1) % places.length)} aria-label="Next place">›</button>
            </div>
          </div>
          <div className="mt-8 flex gap-5 overflow-x-auto pb-2">
            {visiblePlaces.map(([name, distance, image]) => (
              <article key={name} className="relative h-[220px] w-[260px] shrink-0 overflow-hidden rounded-[20px] md:w-[295px]">
                <img src={image} alt={name} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-black/25" />
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between text-white">
                  <p className="text-[15px] font-semibold">{name}</p>
                  <p className="text-[13px]">⌖ {distance}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto grid max-w-[1240px] items-center gap-10 px-4 py-16 md:grid-cols-[520px_1fr] md:px-0">
        <div className="relative h-[520px]">
          <img src="/images/why-1.png" alt="Guest arriving in a bedroom" className="absolute left-0 top-0 h-[375px] w-[375px] max-w-[78%] rounded-[30px] object-cover" />
          <img src="/images/why-2.png" alt="Guests in a kitchen" className="absolute bottom-0 right-0 h-[320px] w-[320px] max-w-[70%] rounded-[30px] object-cover shadow-xl" />
        </div>
        <div>
          <p className="text-[14px] font-semibold tracking-[0.28px] text-pine">WHY AARYA STAYS</p>
          <h2 className="mt-2 font-display text-[36px] font-semibold leading-[1.2] md:text-[40px]">
            Built for comfort.
            <br />
            <span className="italic text-clay">Made for every journey</span>.
          </h2>
          <p className="mt-5 max-w-[486px] text-[15px] font-medium leading-[1.9] text-mist">
            Aarya Stays was founded with a single belief every people deserves to travel with joy, not anxiety. We handpick properties that meet our strict safety, comfort, and hospitality standards so you can focus on the experience.
          </p>
          <ul className="mt-6 space-y-4">
            {[
              ["Safe & Secure", "Verified spaces designed to give you a comfortable and worry-free stay."],
              ["Female-Friendly", "Welcoming stays where women can feel confident, comfortable, and at ease."],
              ["Comforts That Matter", "Enjoy practical amenities like Wi-Fi, AC, kitchen facilities, parking, and more."],
              ["24/7 Guest Support", "Our support team is always available whenever you need assistance."],
            ].map(([title, text]) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-[60px] shrink-0 place-items-center rounded-[20px] bg-[#EDF6F4] text-pine">✓</span>
                <span>
                  <p className="text-[17px] font-semibold">{title}</p>
                  <p className="text-[14px] leading-[1.5] text-mist">{text}</p>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="stories" className="mx-auto max-w-[1240px] px-4 pb-20 md:px-0">
        <div className="text-center">
          <p className="text-[14px] font-semibold tracking-[0.28px] text-pine">REAL STORY</p>
          <h2 className="mt-2 font-display text-[36px] font-semibold md:text-[40px]">
            Hear From Our <span className="italic text-clay">Guest</span>
          </h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {stories.map(([name, trip, photo, quote]) => (
            <article key={name} className="rounded-[15px] border border-mist/50 bg-white p-5 shadow-[0_1px_0.5px_rgba(0,0,0,0.1)]">
              <div className="flex items-center gap-3">
                <img src={photo} alt="" className="size-11 rounded-full object-cover" />
                <div>
                  <p className="font-semibold text-[#191d23]">{name}</p>
                  <p className="text-[14px] text-mist">{trip}</p>
                </div>
              </div>
              <div className="mt-5"><Stars /></div>
              <p className="mt-4 text-[16px] italic leading-[1.3] text-[#191d23]">“{quote}”</p>
            </article>
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
}
