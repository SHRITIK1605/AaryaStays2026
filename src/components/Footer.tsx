"use client";

import { useEnquire } from "./EnquireOverlay";
import { Logo } from "./Logo";
import { Photo } from "./Photo";

const columns = [
  {
    title: "Stay in Thane",
    items: [
      ["Homestay in Thane", "/homestay-in-thane"],
      ["Best areas to stay", "/guides/best-areas-to-stay-in-thane"],
      ["Homestay vs hotel", "/guides/homestay-vs-hotel-in-thane"],
      ["Thane guides", "/guides"],
    ],
  },
  {
    title: "Support",
    items: [
      ["Terms and Conditions", "/#about"],
      ["Customers", "/#stories"],
      ["Privacy Statements", "/#about"],
    ],
  },
  {
    title: "Contact",
    items: [
      ["+91 7999913023", "tel:+917999913023"],
      ["info@aaryastays.com", "mailto:info@aaryastays.com"],
    ],
  },
  {
    title: "Social",
    items: [
      ["Twitter / X", "https://x.com"],
      ["Instagram", "https://instagram.com"],
      ["Facebook", "https://facebook.com"],
    ],
  },
];

export function Footer() {
  const { openEnquire } = useEnquire();

  return (
    <footer>
      <section className="relative flex aspect-[819.2/352] items-center justify-center overflow-hidden px-4 py-3 text-center text-white sm:px-6 sm:py-6">
        <Photo src="/images/cta-bench.webp" alt="" fill sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 z-[1] bg-black/20" />
        <div className="relative z-10 max-w-[640px]">
          <h2 className="font-display text-[15px] font-semibold leading-tight tracking-[0.2px] sm:text-[26px] md:text-[36px] md:tracking-[0.6px]">Your ideal stay is just one click away.</h2>
          <button
            type="button"
            onClick={() => openEnquire()}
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
                <ul className="mt-6 space-y-5 text-[13px] text-white/70">
                  {column.items.map(([label, href]) => (
                    <li key={label}>
                      <a href={href}>{label}</a>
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
