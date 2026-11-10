"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "./Logo";

const links = [
  { href: "/#stays", label: "Our Stay" },
  { href: "/#explore", label: "Experiences" },
  { href: "/#stories", label: "Testimonials" },
  { href: "/#about", label: "About us" },
];

export function Navbar({
  overlay = false,
  mobileTitle,
  mobileMeta,
}: {
  overlay?: boolean;
  mobileTitle?: string;
  mobileMeta?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className={`sticky top-0 z-40 bg-cream shadow-nav ${overlay ? "" : ""}`}>
      <div className="mx-auto hidden h-20 w-full max-w-[1440px] items-center justify-between px-[100px] lg:flex">
        <Link href="/" aria-label="Aarya Stays home">
          <Logo />
        </Link>
        <nav className="flex w-[428px] items-center justify-between text-[15px] font-medium text-[#151515]">
          {links.map((link) => (
            <Link key={link.label} href={link.href} className="hover:text-clay">
              {link.label}
            </Link>
          ))}
        </nav>
        <a
          href="tel:+917999913023"
          className="inline-flex h-[50px] w-[130px] items-center justify-center gap-2 rounded-xl bg-clay/90 text-[16px] font-medium text-white shadow-enquire"
        >
          <img src="/icons/phone.svg" alt="" width={20} height={20} />
          Enquire
        </a>
      </div>

      <div className="flex h-[66px] items-center px-4 lg:hidden">
        {mobileTitle ? (
          <Link href="/" className="grid size-11 place-items-center text-[22px]" aria-label="Back">
            ←
          </Link>
        ) : (
          <span className="w-11" />
        )}
        {mobileTitle ? (
          <div className="min-w-0 flex-1 text-center">
            <p className="truncate font-display text-[16px]">{mobileTitle}</p>
            {mobileMeta && <p className="truncate text-[12px] text-mist">{mobileMeta}</p>}
          </div>
        ) : (
          <Link href="/" className="flex flex-1 justify-center" aria-label="Aarya Stays home">
            <Logo compact />
          </Link>
        )}
        <div className="flex items-center">
          <a href="tel:+917999913023" className="grid size-11 place-items-center text-clay" aria-label="Call">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path d="M17.6 14.6c-.6-.6-2.1-1.5-2.8-1.9-.9-.5-1-.5-1.8.1-.5.3-.8.7-1.4.5-.6-.1-1.8-.8-2.9-1.9S7 8.4 6.8 7.8c-.1-.6.2-.9.6-1.4.5-.7.4-.8 0-1.8-.3-.7-1.3-2.2-1.9-2.8-.7-.7-.7-.5-1.1-.4-.4.1-.7.3-1 .5-.6.4-1 .8-1.2 1.3-.3.5-.4 1.7.9 4 1.2 2.3 2.1 3.4 4 5.2s3.2 2.8 5.3 4c2.5 1.4 3.5 1.1 4 .9.5-.2.9-.6 1.3-1.2.2-.3.4-.7.5-1 .2-.4.3-.4-.4-1.1Z" stroke="currentColor" strokeWidth="1" />
            </svg>
          </a>
          <button className="grid size-11 place-items-center" aria-label="Menu" onClick={() => setOpen((value) => !value)}>
            <span className="flex w-[21px] flex-col gap-[4px]">
              <span className="h-[1.5px] bg-ink" />
              <span className="h-[1.5px] bg-ink" />
              <span className="h-[1.5px] bg-ink" />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav className="flex flex-col gap-4 border-t border-line bg-cream px-6 py-5 text-[16px] lg:hidden">
          {links.map((link) => (
            <Link key={link.label} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
