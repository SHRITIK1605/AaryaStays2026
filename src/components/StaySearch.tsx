"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type StaySearchProps = {
  onSearch: (stay: { checkIn: string; checkOut: string; guests: number }) => void;
};

function iso(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function parseIso(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDay(value: string) {
  return parseIso(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function monthLabel(date: Date) {
  return date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

function addMonths(date: Date, count: number) {
  return new Date(date.getFullYear(), date.getMonth() + count, 1);
}

function Chevron({ open = false }: { open?: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden
      className={`shrink-0 text-[#2b2b2b] transition-transform ${open ? "rotate-180" : ""}`}
    >
      <path d="M4.5 7.25 10 12.75 15.5 7.25" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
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

export function StaySearch({ onSearch }: StaySearchProps) {
  const root = useRef<HTMLFormElement>(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [hover, setHover] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);
  const [guests, setGuests] = useState(2);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const nextMonth = useMemo(() => addMonths(month, 1), [month]);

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
      setCalendarOpen(false);
    }
  }

  const whenLabel = checkIn && checkOut ? `${formatDay(checkIn)} – ${formatDay(checkOut)}` : checkIn ? `${formatDay(checkIn)} –` : "mm/dd/yyyy";

  return (
    <form
      ref={root}
      onSubmit={(event) => {
        event.preventDefault();
        onSearch({ checkIn, checkOut, guests });
      }}
      className="absolute left-1/2 top-[236px] z-20 flex w-[min(888px,calc(100%-2rem))] -translate-x-1/2 flex-col items-end gap-3 rounded-[18px] border border-white/40 bg-white/25 px-4 py-4 backdrop-blur-md md:top-[300px] md:flex-row md:gap-5 md:px-6 md:py-4"
    >
      <div className="relative w-full flex-1 text-white">
        <span className="text-[13px] font-semibold tracking-[0.12px]">WHEN</span>
        <button
          type="button"
          onClick={() => {
            setCalendarOpen((open) => !open);
            setGuestOpen(false);
          }}
          className="mt-2 flex h-11 w-full items-center justify-between rounded-[12px] bg-[#FAF7F2]/95 px-4 text-left text-[14px]"
        >
          <span className={checkIn ? "font-medium text-ink" : "text-[#9a9a9a]"}>
            {whenLabel}
          </span>
          <Chevron open={calendarOpen} />
        </button>
        {calendarOpen && (
          <div className="absolute left-0 top-[calc(100%+12px)] z-30 rounded-[16px] bg-white p-4 text-ink shadow-[0_12px_40px_rgba(0,0,0,0.16)]" onMouseLeave={() => setHover("")}>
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
      </div>

      <div className="relative w-full flex-1 text-white">
        <span className="text-[13px] font-semibold tracking-[0.12px]">GUESTS</span>
        <button
          type="button"
          onClick={() => {
            setGuestOpen((open) => !open);
            setCalendarOpen(false);
          }}
          className="mt-2 flex h-11 w-full items-center justify-between rounded-[12px] bg-[#FAF7F2]/95 px-4 text-[14px] font-medium text-ink"
        >
          {guests === 1 ? "1 Guest" : `${guests} Guests`}
          <Chevron open={guestOpen} />
        </button>
        {guestOpen && (
          <div className="absolute left-0 top-[calc(100%+12px)] z-30 w-full overflow-hidden rounded-[14px] bg-white py-1 text-ink shadow-[0_12px_40px_rgba(0,0,0,0.16)]">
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
                {count} Guest{count > 1 ? "s" : ""}
              </button>
            ))}
          </div>
        )}
      </div>

      <button type="submit" className="grid size-[76px] shrink-0 place-items-center self-end rounded-full bg-pine text-white md:size-[84px]" aria-label="Search stays">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="10.5" cy="10.5" r="6.25" stroke="currentColor" strokeWidth="2.2" />
          <path d="M15.2 15.2 20.5 20.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </button>
    </form>
  );
}
