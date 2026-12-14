"use client";

import { saveStayQuery } from "@/lib/stay-query";
import { Navbar } from "./Navbar";
import { StaySearch } from "./StaySearch";

/** Navbar with the date/guest search, which on a guide page scrolls to its stay list. */
export function GuideNavbar() {
  function search(stay: { checkIn: string; checkOut: string; guests: number }) {
    saveStayQuery(stay);
    document.getElementById("stays")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  return <Navbar search={<StaySearch onSearch={search} />} desktopSearch={<StaySearch appearance="dock" onSearch={search} />} />;
}
