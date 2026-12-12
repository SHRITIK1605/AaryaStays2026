"use client";

import { useEffect, useRef, useState } from "react";
import type { PlaceSuggestion } from "@/lib/places";

/** Search box that suggests places as you type, like Google Maps. */
export function PlaceSearch({ onPick }: { onPick: (place: PlaceSuggestion) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) {
      setResults([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/places?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        const payload = (await response.json()) as { suggestions?: PlaceSuggestion[] };
        setResults(payload.suggestions || []);
        setActive(0);
        setSearched(q);
      } catch {
        // aborted or offline
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function pick(place: PlaceSuggestion) {
    onPick(place);
    setQuery("");
    setResults([]);
    setOpen(false);
  }

  const showList = open && query.trim().length >= 3;

  return (
    <div ref={box} className="relative">
      <div className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 focus-within:border-pine">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-mist">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (!results.length) return;
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActive((i) => (i + 1) % results.length);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActive((i) => (i - 1 + results.length) % results.length);
            } else if (event.key === "Enter") {
              event.preventDefault();
              pick(results[active]);
            } else if (event.key === "Escape") {
              setOpen(false);
            }
          }}
          role="combobox"
          aria-expanded={showList}
          aria-autocomplete="list"
          placeholder="Search a building, landmark or area, e.g. Lakeshore Mall Thane"
          className="w-full bg-transparent py-2.5 outline-none"
        />
        {loading && <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-pine" aria-label="Searching" />}
      </div>
      {showList && (
        <ul role="listbox" className="absolute z-[1000] mt-1 max-h-[320px] w-full overflow-y-auto rounded-xl border border-line bg-white py-1 shadow-[0_12px_32px_rgba(0,0,0,0.14)]">
          {results.map((place, index) => (
            <li key={place.id + index} role="option" aria-selected={index === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(index)}
                onClick={() => pick(place)}
                className={`flex w-full items-start gap-3 px-3 py-2.5 text-left ${index === active ? "bg-cream" : ""}`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" className="mt-0.5 shrink-0 text-clay" aria-hidden>
                  <path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
                </svg>
                <span>
                  <span className="block text-[14px] font-medium">{place.name}</span>
                  {place.detail && <span className="block text-[12px] text-mist">{place.detail}</span>}
                </span>
              </button>
            </li>
          ))}
          {!loading && !results.length && searched === query.trim() && (
            <li className="px-3 py-3 text-[13px] text-mist">No places found. Try a nearby landmark, then drag the pin on the map.</li>
          )}
          {loading && !results.length && <li className="px-3 py-3 text-[13px] text-mist">Searching…</li>}
        </ul>
      )}
    </div>
  );
}
