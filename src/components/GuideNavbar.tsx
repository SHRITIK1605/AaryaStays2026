"use client";

import { saveStayQuery } from "@/lib/stay-query";
import { Navbar } from "./Navbar";
import { StaySearch } from "./StaySearch";

/** Navbar with the date/guest search, which on a guide page scrolls to its stay list. */
export function GuideNavbar({ hideSearch = false }: { hideSearch?: boolean }) {
  function search(stay: { checkIn: string; checkOut: string; guests: number }) {
    saveStayQuery(stay);
    document.getElementById("stays")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  // Tourist guides (things to do, day trips) skip the When/Who stay search: those readers are planning a day out, not a booking.
  if (hideSearch) return <Navbar />;
  return <Navbar search={<StaySearch onSearch={search} />} desktopSearch={<StaySearch appearance="dock" onSearch={search} />} />;
}
