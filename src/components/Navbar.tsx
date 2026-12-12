"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useEnquire } from "./EnquireOverlay";
import { Logo } from "./Logo";

const links = [
  { href: "/#stays", label: "Our Stay" },
  { href: "/#explore", label: "Experiences" },
  { href: "/#stories", label: "Testimonials" },
  { href: "/homestay-in-thane", label: "About us" },
];

export function Navbar({
  search,
  desktopSearch,
  mobileTitle,
  mobileMeta,
  sticky = true,
}: {
  search?: ReactNode;
  desktopSearch?: ReactNode;
  mobileTitle?: string;
  mobileMeta?: string;
  sticky?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { openEnquire } = useEnquire();

  return (
    <header className={`${sticky ? "sticky top-0 z-40" : "relative"} overflow-visible bg-[#F4F0E6] lg:bg-white`}>
      <div className={`mx-auto hidden w-full max-w-[1440px] items-center gap-6 px-8 lg:grid xl:px-10 ${desktopSearch ? "h-[68px] lg:grid-cols-[1fr_minmax(0,520px)_1fr]" : "h-[64px] lg:grid-cols-[1fr_auto]"}`}>
        <Link href="/" aria-label="Aarya Stays home" className="shrink-0 justify-self-start">
          <Logo green />
        </Link>
        {desktopSearch && <div className="flex min-w-0 justify-center justify-self-center">{desktopSearch}</div>}
        <button
          type="button"
          onClick={() => openEnquire({ source: "header" })}
          className="inline-flex h-[42px] items-center justify-self-end gap-2 rounded-full bg-pine px-5 text-[15px] font-medium text-white"
        >
          <img src="/icons/phone.svg" alt="" width={18} height={18} />
          Enquire
        </button>
      </div>

      <div className="grid h-[64px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-3 lg:hidden">
        {mobileTitle ? (
          <Link href="/" className="grid size-10 shrink-0 place-items-center text-[22px]" aria-label="Back">
            ←
          </Link>
        ) : (
          <Link href="/" aria-label="Aarya Stays home" className="shrink-0">
            <Logo markOnly />
          </Link>
        )}
        {search ? (
          <div className="flex min-w-0 justify-center">{search}</div>
        ) : mobileTitle ? (
          <div className="min-w-0 text-center">
            <p className="truncate font-display text-[16px]">{mobileTitle}</p>
            {mobileMeta && <p className="truncate text-[12px] text-mist">{mobileMeta}</p>}
          </div>
        ) : (
          <span />
        )}
        <button className="grid size-10 shrink-0 place-items-center" aria-label="Menu" onClick={() => setOpen((value) => !value)}>
          <span className="flex w-[22px] flex-col gap-[5px]">
            <span className="h-[1.5px] bg-ink" />
            <span className="h-[1.5px] bg-ink" />
            <span className="h-[1.5px] bg-ink" />
          </span>
        </button>
      </div>
      {open && (
        <nav className="flex flex-col gap-4 border-t border-black/5 bg-[#F4F0E6] px-6 py-5 text-[16px] lg:hidden">
          {links.map((link) => (
            <Link key={link.label} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            className="h-11 rounded-full bg-pine text-[15px] font-medium text-white"
            onClick={() => {
              setOpen(false);
              openEnquire({ source: "mobile_menu" });
            }}
          >
            Enquire
          </button>
        </nav>
      )}
    </header>
  );
}
