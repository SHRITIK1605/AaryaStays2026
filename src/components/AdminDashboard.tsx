"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { NearbyGroup, Property } from "@/lib/types";
import type { PlaceSuggestion } from "@/lib/places";
import { PhotoManager, type PhotoState } from "./admin/PhotoManager";
import { PlaceSearch } from "./admin/PlaceSearch";

const PinMap = dynamic(() => import("./admin/PinMap").then((m) => m.PinMap), {
  ssr: false,
  loading: () => <div className="h-[320px] w-full animate-pulse rounded-[20px] bg-sand" />,
});

const unique = (list: string[]) => [...new Set(list.filter(Boolean))];

/** One list of photos for the stay page, plus the homepage card's picks (cover first). */
function normalize(property: Property): Property {
  const cardImages = property.cardImages || [];
  const gallery = unique([...(property.gallery || []), ...cardImages]);
  // Before the admin picked card photos, the homepage card showed every photo, listing photo first.
  const homePhotos = unique(property.homePhotos?.length ? property.homePhotos : [...cardImages, ...(property.gallery || [])]).filter((src) => gallery.includes(src));
  return { ...property, gallery, homePhotos: homePhotos.length ? homePhotos : gallery.slice(0, 1) };
}

function forSaving(property: Property): Property {
  const homePhotos = property.homePhotos?.length ? property.homePhotos : property.gallery.slice(0, 1);
  return { ...property, homePhotos, cardImages: homePhotos };
}


function linesToNearby(value: string): NearbyGroup[] {
  const groups = new Map<string, NearbyGroup>();
  value.split("\n").forEach((line) => {
    const [category, name, distance] = line.split("|").map((part) => part.trim());
    if (!category || !name || !distance) return;
    const group = groups.get(category) || { category, places: [] };
    group.places.push({ name, distance });
    groups.set(category, group);
  });
  return [...groups.values()];
}

function nearbyToLines(groups: NearbyGroup[]) {
  return groups.flatMap((group) => group.places.map((place) => `${group.category} | ${place.name} | ${place.distance}`)).join("\n");
}

const input = "mt-1 w-full rounded-xl border border-line px-3 py-2";

export function AdminDashboard({ initialProperties, writesReady }: { initialProperties: Property[]; writesReady: boolean }) {
  const [properties, setProperties] = useState(() => initialProperties.map(normalize));
  const [savedVersions, setSavedVersions] = useState(() => Object.fromEntries(initialProperties.map((item) => [item.slug, JSON.stringify(normalize(item))])));
  const [slug, setSlug] = useState(initialProperties[0]?.slug || "");
  const [notice, setNotice] = useState<{ text: string; tone: "info" | "error"; undo?: () => void } | null>(
    writesReady ? null : { text: "The stays database isn't connected yet, so Save won't work.", tone: "error" },
  );
  const [saving, setSaving] = useState(false);
  const [pickedPlace, setPickedPlace] = useState<PlaceSuggestion | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const property = properties.find((item) => item.slug === slug) || properties[0];

  const nearbyText = useMemo(() => (property ? nearbyToLines(property.nearby) : ""), [property?.slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const dirtySlugs = properties.filter((item) => JSON.stringify(item) !== savedVersions[item.slug]).map((item) => item.slug);
  const dirty = property ? dirtySlugs.includes(property.slug) : false;

  useEffect(() => {
    if (!dirtySlugs.length) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirtySlugs.length]);

  function say(text: string, options: { tone?: "info" | "error"; undo?: () => void; sticky?: boolean } = {}) {
    clearTimeout(noticeTimer.current);
    setNotice({ text, tone: options.tone || "info", undo: options.undo });
    if (!options.sticky) noticeTimer.current = setTimeout(() => setNotice(null), options.undo ? 8000 : 5000);
  }

  function update(patch: Partial<Property>) {
    const target = property.slug;
    setProperties((current) => current.map((item) => (item.slug === target ? { ...item, ...patch } : item)));
  }

  function pickPlace(place: PlaceSuggestion) {
    update({ lat: Number(place.lat.toFixed(6)), lng: Number(place.lng.toFixed(6)) });
    setPickedPlace(place);
    say(`Pin moved to ${place.name}. Drag the pin if it needs fine-tuning.`);
  }

  function discard() {
    const original = JSON.parse(savedVersions[property.slug]) as Property;
    setProperties((current) => current.map((item) => (item.slug === property.slug ? original : item)));
    setPickedPlace(null);
    say("Changes discarded.");
  }

  async function save() {
    if (!property) return;
    setSaving(true);
    const payloadProperty = forSaving(property);
    const response = await fetch("/api/properties", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payloadProperty),
    }).catch(() => null);
    const payload = response ? await response.json().catch(() => ({ ok: false })) : { ok: false, error: "No internet connection. Please try again." };
    if (payload.ok) {
      const kept = normalize(payloadProperty);
      setProperties((current) => current.map((item) => (item.slug === kept.slug ? kept : item)));
      setSavedVersions((current) => ({ ...current, [kept.slug]: JSON.stringify(kept) }));
      say("Saved. The live website now shows this version.");
    } else {
      say(payload.error || "Save failed. Please try again.", { tone: "error", sticky: true });
    }
    setSaving(false);
  }

  if (!property) return null;
  const photos: PhotoState = { gallery: property.gallery, homePhotos: property.homePhotos || [] };

  return (
    <div className="min-h-screen bg-[#F6F1E8] pb-28 text-ink">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-footer px-4 py-4 text-white md:px-6">
        <div>
          <p className="font-display text-[24px]">Aarya Stays</p>
          <p className="text-[13px] text-white/70">Property desk</p>
        </div>
        <div className="flex flex-wrap gap-2 text-[13px] md:text-[14px]">
          <a href={`/stay/${property.slug}`} target="_blank" rel="noreferrer" className="rounded-full bg-white/10 px-3 py-2 md:px-4">View stay page</a>
          <a href="/" target="_blank" rel="noreferrer" className="rounded-full bg-white/10 px-3 py-2 md:px-4">View website</a>
          <button type="button" onClick={async () => { await fetch("/api/webcheckin/session", { method: "DELETE" }); window.location.reload(); }} className="rounded-full bg-white/10 px-3 py-2 md:px-4">Log out</button>
        </div>
      </header>
      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-6 lg:grid-cols-[260px_1fr]">
        <aside className="h-fit rounded-[20px] bg-white p-4 lg:sticky lg:top-4">
          <p className="text-[12px] font-semibold tracking-[0.4px] text-pine">STAYS</p>
          <div className="mt-3 space-y-2">
            {properties.map((item) => (
              <button key={item.slug} type="button" onClick={() => { setSlug(item.slug); setPickedPlace(null); }} className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left ${item.slug === property.slug ? "bg-sand" : "hover:bg-cream"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.homePhotos?.[0] || item.gallery[0]} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
                <span className="min-w-0">
                  <span className="block truncate font-display text-[17px]">{item.title}</span>
                  <span className="text-[12px] text-mist">{item.city}</span>
                  {dirtySlugs.includes(item.slug) && <span className="ml-2 text-[11px] font-medium text-clay">● unsaved</span>}
                </span>
              </button>
            ))}
          </div>
          <nav className="mt-4 border-t border-line pt-3 text-[13px]">
            {[["Details", "details"], ["Photos", "photos"], ["Location", "location"]].map(([label, id]) => (
              <a key={id} href={`#${id}`} className="block rounded-lg px-2 py-1.5 text-mist hover:bg-cream hover:text-ink">{label}</a>
            ))}
          </nav>
        </aside>
        <div className="min-w-0 space-y-6">
          <div id="photos" className="scroll-mt-4">
            <PhotoManager
              key={property.slug}
              value={photos}
              onChange={(next) => update(next)}
              onNotice={(text, undo) => say(text, { undo })}
            />
          </div>

          <section id="location" className="scroll-mt-4 rounded-[20px] bg-white p-5">
            <h2 className="font-display text-[28px]">Location</h2>
            <p className="text-[13px] text-mist">Search for the building or a landmark and pick it from the suggestions. Then drag the pin, or tap the map, to put it exactly on the door.</p>
            <div className="mt-3">
              <PlaceSearch onPick={pickPlace} />
            </div>
            {pickedPlace && (
              <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-cream px-3 py-2 text-[13px]">
                <span>Picked <b>{pickedPlace.name}</b>{pickedPlace.detail ? `, ${pickedPlace.detail}` : ""}</span>
                <button type="button" onClick={() => { update({ address: [pickedPlace.name, pickedPlace.detail].filter(Boolean).join(", ") }); setPickedPlace(null); }} className="rounded-lg bg-white px-2 py-1 text-pine ring-1 ring-line">
                  Use as the address on the site
                </button>
              </div>
            )}
            <div className="mt-4">
              <PinMap key={property.slug} lat={property.lat} lng={property.lng} onMove={(lat, lng) => update({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) })} />
            </div>
            <label className="mt-4 block text-[13px] font-medium">Address shown on the site
              <input value={property.address} onChange={(event) => update({ address: event.target.value })} className={input} />
            </label>
            <label className="mt-3 block text-[13px] font-medium">Walking note (e.g. 3 min walk to Lakeshore Mall)
              <input value={property.walkNote} onChange={(event) => update({ walkNote: event.target.value })} className={input} />
            </label>
            <details className="mt-3 text-[13px]">
              <summary className="cursor-pointer text-mist">Exact coordinates</summary>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <label className="font-medium">Latitude
                  <input type="number" step="0.000001" value={property.lat} onChange={(event) => update({ lat: Number(event.target.value) })} className={input} />
                </label>
                <label className="font-medium">Longitude
                  <input type="number" step="0.000001" value={property.lng} onChange={(event) => update({ lng: Number(event.target.value) })} className={input} />
                </label>
              </div>
            </details>
          </section>

          <section id="details" className="grid scroll-mt-4 gap-4 rounded-[20px] bg-white p-5 md:grid-cols-2">
            <h2 className="font-display text-[28px] md:col-span-2">Details</h2>
            <label className="block text-[13px] font-medium">Title
              <input value={property.title} onChange={(event) => update({ title: event.target.value })} className={input} />
            </label>
            <label className="block text-[13px] font-medium">City
              <input value={property.city} onChange={(event) => update({ city: event.target.value })} className={input} />
            </label>
            <label className="block text-[13px] font-medium md:col-span-2">Short line on the card
              <input value={property.blurb} onChange={(event) => update({ blurb: event.target.value })} className={input} />
            </label>
            <label className="block text-[13px] font-medium md:col-span-2">Description
              <textarea value={property.description} onChange={(event) => update({ description: event.target.value })} className={`${input} h-28`} />
            </label>
            <label className="block text-[13px] font-medium">Card rating
              <input type="number" step="0.1" value={property.cardRating} onChange={(event) => update({ cardRating: Number(event.target.value) })} className={input} />
            </label>
            <label className="block text-[13px] font-medium">Detail rating
              <input type="number" step="0.1" value={property.rating} onChange={(event) => update({ rating: Number(event.target.value) })} className={input} />
            </label>
            <label className="block text-[13px] font-medium">Guests
              <input value={property.guestsLabel} onChange={(event) => update({ guestsLabel: event.target.value })} className={input} />
            </label>
            <label className="block text-[13px] font-medium">Bedrooms
              <input value={property.bedroomsLabel} onChange={(event) => update({ bedroomsLabel: event.target.value })} className={input} />
            </label>
            <label className="block text-[13px] font-medium md:col-span-2">Amenities, separated by commas
              <input value={property.amenities.join(", ")} onChange={(event) => update({ amenities: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) })} className={input} />
            </label>
            <label className="block text-[13px] font-medium md:col-span-2">Nearby places, one per line: Category | Name | Distance
              <textarea defaultValue={nearbyText} key={property.slug} onChange={(event) => update({ nearby: linesToNearby(event.target.value) })} className={`${input} h-32 font-mono text-[12px]`} />
            </label>
          </section>
        </div>
      </div>

      {notice && (
        <div className={`fixed left-1/2 top-4 z-[1100] flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-2xl px-4 py-3 text-[14px] shadow-lg ${notice.tone === "error" ? "bg-clay text-white" : "bg-ink text-white"}`} role="status">
          <span>{notice.text}</span>
          {notice.undo && (
            <button type="button" onClick={() => { notice.undo?.(); setNotice(null); }} className="font-semibold underline">Undo</button>
          )}
          <button type="button" aria-label="Close" onClick={() => setNotice(null)} className="text-white/70">✕</button>
        </div>
      )}

      <div className={`fixed inset-x-0 bottom-0 z-[1050] border-t border-line bg-white/95 backdrop-blur transition ${dirty ? "translate-y-0" : "translate-y-full"}`}>
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-3">
          <p className="min-w-0 text-[13px] md:text-[14px]"><span className="text-clay">●</span> Unsaved changes<span className="hidden md:inline"> to <b>{property.title}</b></span></p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={discard} disabled={saving} className="rounded-xl px-4 py-2.5 text-[14px] text-mist ring-1 ring-line">Discard</button>
            <button type="button" disabled={saving} onClick={save} className="whitespace-nowrap rounded-xl bg-clay px-5 py-2.5 text-[14px] font-medium text-white disabled:opacity-60">
              {saving ? "Saving…" : "Save & publish"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
