"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { defaultStayQuery, formatStayDay, isoDate, parseIsoDate } from "@/lib/stay-query";

type StaySearchProps = {
  onSearch: (stay: { checkIn: string; checkOut: string; guests: number }) => void;
};

function iso(date: Date) {
  return isoDate(date);
}

function parseIso(value: string) {
  return parseIsoDate(value);
}

function formatDay(value: string) {
  return formatStayDay(value);
}

function monthLabel(date: Date) {
  return date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

function addMonths(date: Date, count: number) {
  return new Date(date.getFullYear(), date.getMonth() + count, 1);
}

function MonthGrid({
  month,
  checkIn,
  checkOut,
  hover,
  onPick,
  onHover,
}: {
  month: Date;
  checkIn: string;
  checkOut: string;
  hover: string;
  onPick: (value: string) => void;
  onHover: (value: string) => void;
}) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const total = new Date(year, monthIndex + 1, 0).getDate();
  const today = iso(new Date());
  const end = checkOut || hover;
  const rangeStart = checkIn && end && end < checkIn ? end : checkIn;
  const rangeEnd = checkIn && end && end < checkIn ? checkIn : end;

  return (
    <div className="w-[280px]">
      <p className="mb-2 text-center text-[15px] font-semibold">{monthLabel(month)}</p>
      <div className="grid grid-cols-7 text-center text-[12px] text-[#9a9a9a]">
        {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
          <span key={`${day}-${index}`} className="pb-2">{day}</span>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {Array.from({ length: firstWeekday }, (_, index) => (
          <span key={`blank-${index}`} />
        ))}
        {Array.from({ length: total }, (_, index) => {
          const value = iso(new Date(year, monthIndex, index + 1));
          const disabled = value < today;
          const selected = value === checkIn || value === checkOut;
          const inRange = Boolean(rangeStart && rangeEnd && value > rangeStart && value < rangeEnd);
          return (
            <button
              key={value}
              type="button"
              disabled={disabled}
              onMouseEnter={() => onHover(value)}
              onClick={() => onPick(value)}
              className="relative flex h-9 items-center justify-center text-[14px] disabled:text-[#d0d0d0]"
            >
              {(inRange || (rangeStart && rangeEnd && (value === rangeStart || value === rangeEnd) && rangeStart !== rangeEnd)) && (
                <span className={`absolute inset-y-1 bg-[#ebebeb] ${value === rangeStart ? "left-1/2 right-0" : value === rangeEnd ? "left-0 right-1/2" : "inset-x-0"}`} />
              )}
              <span className={`relative z-10 grid size-9 place-items-center rounded-full ${selected ? "bg-ink text-white" : "hover:bg-[#efefef]"}`}>
                {index + 1}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function StaySearch({ onSearch, appearance = "compact" }: StaySearchProps & { appearance?: "compact" | "dock" }) {
  const root = useRef<HTMLFormElement>(null);
  // Default dates ("tomorrow") depend on the visitor's clock, so they are filled in
  // after the page loads. Rendering them on the server made the pre-built HTML
  // differ from the browser, React then re-drew the whole page, and Google saw
  // the stay's structured data (and its rating) twice.
  const initialStay = useMemo(() => defaultStayQuery(), []);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [hover, setHover] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);
  const [guests, setGuests] = useState(initialStay.guests);
  const [month, setMonth] = useState(() => {
    const start = parseIsoDate(defaultStayQuery().checkIn);
    return new Date(start.getFullYear(), start.getMonth(), 1);
  });
  const nextMonth = useMemo(() => addMonths(month, 1), [month]);

  useEffect(() => {
    const stay = defaultStayQuery();
    setCheckIn((current) => current || stay.checkIn);
    setCheckOut((current) => current || stay.checkOut);
    const start = parseIsoDate(stay.checkIn);
    setMonth(new Date(start.getFullYear(), start.getMonth(), 1));
  }, []);

  useEffect(() => {
    function close(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) {
        setCalendarOpen(false);
        setGuestOpen(false);
      }
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function pick(value: string) {
    if (!checkIn || checkOut) {
      setCheckIn(value);
      setCheckOut("");
      return;
    }
    if (value < checkIn) {
      setCheckOut(checkIn);
      setCheckIn(value);
    } else if (value === checkIn) {
      setCheckOut("");
    } else {
      setCheckOut(value);
    }
  }

  const whenLabel = checkIn && checkOut ? `${formatDay(checkIn)} – ${formatDay(checkOut)}` : checkIn ? formatDay(checkIn) : "Add dates";
  const guestLabel = guests === 0 ? "Add guests" : guests === 1 ? "1 guest" : `${guests} guests`;
  const dock = appearance === "dock";

  return (
    <form
      ref={root}
      onSubmit={(event) => {
        event.preventDefault();
        const nights = checkIn && checkOut ? Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000) : 0;
        track("stay_search", { has_dates: Boolean(checkIn), nights, guests });
        onSearch({ checkIn, checkOut, guests });
      }}
      className={dock
        ? "relative flex h-[54px] w-max max-w-full items-center rounded-full bg-white pl-3 pr-1.5 shadow-[0_4px_16px_rgba(28,28,28,0.08)] ring-1 ring-black/[0.06]"
        : "relative flex h-11 w-auto min-w-0 max-w-[340px] items-center overflow-hidden rounded-full border border-black/10 bg-white pl-3.5 pr-1 max-[379px]:pl-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"}
    >
      <button
        type="button"
        onClick={() => {
          setCalendarOpen((open) => !open);
          setGuestOpen(false);
        }}
        className={`flex shrink-0 items-center whitespace-nowrap text-left ${dock ? "gap-3 px-3" : "gap-2 max-[379px]:gap-1.5"}`}
      >
        <CalendarIcon compact={!dock} />
        <span className="min-w-0">
          <span className={`block font-semibold leading-none text-ink ${dock ? "text-[14px]" : "text-[10px] max-[379px]:text-[9px]"}`}>When</span>
          <span className={`block leading-none ${dock ? "mt-1 truncate text-[12px]" : "mt-[3px] text-[11px] font-normal max-[379px]:text-[10px]"} ${checkIn ? (dock ? "text-ink" : "text-[#5f5f5f]") : "text-[#8d8d8d]"}`}>{whenLabel}</span>
        </span>
      </button>
      {dock ? (
        <span className="mx-2 h-7 w-px shrink-0 bg-[#e4e4e4]" />
      ) : (
        <span className="mx-2.5 max-[379px]:mx-2 h-6 w-px shrink-0 bg-[#e4e4e4]" aria-hidden />
      )}
      <button
        type="button"
        onClick={() => {
          setGuestOpen((open) => !open);
          setCalendarOpen(false);
        }}
        className={`flex shrink-0 items-center whitespace-nowrap text-left ${dock ? "gap-3 px-3" : "gap-2 max-[379px]:gap-1.5"}`}
      >
        <GuestsIcon compact={!dock} large={dock} />
        <span className="min-w-0">
          <span className={`block font-semibold leading-none text-ink ${dock ? "text-[14px]" : "text-[10px] max-[379px]:text-[9px]"}`}>Who</span>
          <span className={`block leading-none ${dock ? "mt-1 truncate text-[12px]" : "mt-[3px] text-[11px] font-normal max-[379px]:text-[10px]"} ${guests ? (dock ? "text-ink" : "text-[#5f5f5f]") : "text-[#8d8d8d]"}`}>{guestLabel}</span>
        </span>
      </button>
      <button type="submit" className={dock ? "inline-flex h-[42px] shrink-0 items-center gap-2 rounded-full bg-pine px-5 text-[15px] font-medium text-white" : "ml-3 max-[379px]:ml-2 grid size-9 shrink-0 place-items-center rounded-full bg-pine text-white"} aria-label="Find a stay">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="10.5" cy="10.5" r="6.25" stroke="currentColor" strokeWidth="2.2" />
          <path d="M15.2 15.2 20.5 20.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        {dock && "Find a Stay"}
      </button>
      {calendarOpen && (
        <div className="fixed inset-x-3 top-[78px] z-50 max-h-[calc(100vh-96px)] overflow-auto rounded-[16px] bg-white p-4 text-ink shadow-[0_12px_40px_rgba(0,0,0,0.16)] md:absolute md:inset-x-auto md:left-0 md:top-[calc(100%+10px)] md:max-h-none" onMouseLeave={() => setHover("")}>
          <div className="mb-2 flex items-center justify-between">
            <button type="button" className="grid size-9 place-items-center rounded-full hover:bg-[#f3f3f3]" aria-label="Previous month" onClick={() => setMonth((current) => addMonths(current, -1))}>
              ‹
            </button>
            <button type="button" className="grid size-9 place-items-center rounded-full hover:bg-[#f3f3f3] md:ml-auto" aria-label="Next month" onClick={() => setMonth((current) => addMonths(current, 1))}>
              ›
            </button>
          </div>
          <div className="flex flex-col gap-6 md:flex-row md:gap-10">
            <MonthGrid month={month} checkIn={checkIn} checkOut={checkOut} hover={checkIn && !checkOut ? hover : ""} onPick={pick} onHover={setHover} />
            <div className="hidden md:block">
              <MonthGrid month={nextMonth} checkIn={checkIn} checkOut={checkOut} hover={checkIn && !checkOut ? hover : ""} onPick={pick} onHover={setHover} />
            </div>
          </div>
        </div>
      )}

      {guestOpen && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-44 overflow-hidden rounded-[14px] bg-white py-1 text-ink shadow-[0_12px_40px_rgba(0,0,0,0.16)]">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((count) => (
            <button
              key={count}
              type="button"
              className="block w-full px-4 py-2.5 text-left text-[14px] hover:bg-sand"
              onClick={() => {
                setGuests(count);
                setGuestOpen(false);
              }}
            >
              {count} guest{count > 1 ? "s" : ""}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}

function CalendarIcon({ compact = false }: { compact?: boolean }) {
  const size = compact ? 17 : 18;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-pine">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function GuestsIcon({ large = false, compact = false }: { large?: boolean; compact?: boolean }) {
  const size = large ? 23 : compact ? 19 : 18;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-pine">
      <circle cx="9" cy="8" r="2.4" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="16" cy="9" r="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4.5 18.5c.6-2.4 2.4-3.7 4.5-3.7s3.9 1.3 4.5 3.7M14 14.9c1.3-.5 2.6-.4 3.8.4 1 .7 1.6 1.8 1.9 3.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
