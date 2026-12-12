"use client";

import { track } from "@/lib/analytics";
import { useEnquire } from "./EnquireOverlay";
import { Logo } from "./Logo";
import { Photo } from "./Photo";

// Every guide is linked here so each one is a click from any page.
// Plain list (not imported from lib/guides) to keep guide text out of the client bundle.
const columns = [
  {
    title: "Stay in Thane",
    items: [
      ["Homestay in Thane", "/homestay-in-thane"],
      ["Best homestays in Thane", "/best-homestays-in-thane"],
      ["Serviced apartments", "/guides/serviced-apartment-in-thane"],
      ["Stay near Mumbai", "/guides/stay-in-thane-for-mumbai-trip"],
      ["Group & family stays", "/guides/group-stay-in-thane"],
      ["Couple-friendly stay", "/guides/couple-friendly-stay-in-thane"],
      ["Pet-friendly stay", "/guides/pet-friendly-stay-in-thane"],
      ["Staycation in Thane", "/guides/staycation-in-thane"],
      ["Homestay vs hotel", "/guides/homestay-vs-hotel-in-thane"],
    ],
  },
  {
    title: "Thane & Mumbai guides",
    items: [
      ["Best areas to stay", "/guides/best-areas-to-stay-in-thane"],
      ["Stay near Thane Station", "/guides/stay-near-thane-station"],
      ["Stay near Lakeshore Mall", "/guides/stay-near-lakeshore-viviana-mall"],
      ["Things to do in Thane", "/guides/things-to-do-in-thane"],
      ["Mumbai sightseeing", "/guides/mumbai-sightseeing-from-thane"],
      ["Day trips from Thane", "/guides/day-trips-from-thane"],
      ["All guides", "/guides"],
    ],
  },
  {
    title: "Our Stays",
    items: [
      ["Central Located 3BHK", "/stay/central-located-3bhk"],
      ["Boho 2 BHK", "/stay/boho-2-bhk"],
      ["MovieMax 1BHK", "/stay/moviemax-1bhk-majiwada"],
    ],
  },
  {
    title: "Contact",
    items: [
      ["+91 7999913023", "tel:+917999913023"],
      ["info@aaryastays.com", "mailto:info@aaryastays.com"],
    ],
  },
];

export function Footer() {
  const { openEnquire } = useEnquire();

  return (
    <footer>
      <section className="relative flex aspect-[819.2/264] items-center justify-center overflow-hidden px-4 py-3 text-center text-white sm:px-6 sm:py-6">
        <Photo src="/images/cta-bench.webp" alt="" fill sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 z-[1] bg-black/20" />
        <div className="relative z-10 max-w-[640px]">
          <h2 className="font-display text-[15px] font-semibold leading-tight tracking-[0.2px] sm:text-[26px] md:text-[36px] md:tracking-[0.6px]">Your ideal stay is just one click away.</h2>
          <button
            type="button"
            onClick={() => openEnquire({ source: "footer_banner" })}
            className="mt-2 inline-flex h-9 w-[168px] items-center justify-center rounded-[10px] border border-white text-[12px] font-semibold sm:mt-4 sm:h-12 sm:w-[200px] sm:text-[14px] md:mt-6 md:h-[52px] md:w-[220px] md:text-[15px]"
          >
            Speak to Our Team
          </button>
        </div>
      </section>
      <div className="bg-footer px-6 py-12 text-white md:px-[100px]">
        <div className="mx-auto grid max-w-[1240px] gap-10 md:grid-cols-[225px_1fr]">
          <div>
            <Logo light />
            <p className="mt-7 max-w-[225px] text-[13px] font-light leading-[1.5] tracking-[0.26px]">
              India&apos;s most trusted female-friendly stay network. Curated properties. Verified hosts. Worry-free travel.
            </p>
            <span className="mt-6 inline-flex h-[34px] items-center rounded-[10px] bg-white/10 px-4 text-[11px] font-medium">
              Female-Friendly Verified
            </span>
          </div>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="font-barlow text-[16px] font-medium">{column.title}</p>
                <ul className="mt-6 space-y-3.5 text-[13px] text-white/70">
                  {column.items.map(([label, href]) => (
                    <li key={label}>
                      <a
                        href={href}
                        onClick={() => {
                          if (href.startsWith("tel:")) track("generate_lead", { method: "call", enquire_source: "footer_contact" });
                          else if (href.startsWith("mailto:")) track("generate_lead", { method: "email", enquire_source: "footer_contact" });
                        }}
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-[1240px] border-t border-white/30 pt-6 text-[12px]">
          © 2026 AARYA STAYS. ALL RIGHTS RESERVED.
        </div>
      </div>
    </footer>
  );
}
