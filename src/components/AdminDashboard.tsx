"use client";

import { useMemo, useState } from "react";
import { CARD_RATIO, GALLERY_RATIO, type NearbyGroup, type Property } from "@/lib/types";

const LOCAL_KEY = "aarya-stays-local";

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

async function cropImage(file: File, width: number, height: number) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Preview failed");
  const scale = Math.max(width / bitmap.width, height / bitmap.height);
  const drawWidth = bitmap.width * scale;
  const drawHeight = bitmap.height * scale;
  context.drawImage(bitmap, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
  return canvas.toDataURL("image/jpeg", 0.82);
}

export function AdminDashboard({ initialProperties, setupRequired }: { initialProperties: Property[]; setupRequired: boolean }) {
  const [properties, setProperties] = useState(initialProperties);
  const [slug, setSlug] = useState(initialProperties[0]?.slug || "");
  const [status, setStatus] = useState(setupRequired ? "Supabase table is not ready yet. Saves stay in this browser until the SQL below is run." : "");
  const [saving, setSaving] = useState(false);
  const [lookup, setLookup] = useState("");
  const property = properties.find((item) => item.slug === slug) || properties[0];

  const nearbyText = useMemo(() => (property ? nearbyToLines(property.nearby) : ""), [property]);

  function update(patch: Partial<Property>) {
    setProperties((current) => current.map((item) => (item.slug === property.slug ? { ...item, ...patch } : item)));
  }

  async function addImages(files: FileList | null, field: "cardImages" | "gallery", width: number, height: number) {
    if (!files?.length || !property) return;
    const next = [...property[field]];
    for (const file of Array.from(files)) {
      const dataUrl = await cropImage(file, width, height);
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      const payload = await response.json();
      next.push(payload.url || dataUrl);
    }
    update({ [field]: next });
  }

  async function locate() {
    const query = (lookup || property.address).trim();
    const response = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
    const payload = await response.json();
    if (!response.ok) {
      setStatus(payload.error || "Could not place that address.");
      return;
    }
    update({ lat: payload.lat, lng: payload.lng, address: property.address || payload.label });
    setStatus(`Pin moved to ${payload.label}`);
  }

  async function save() {
    if (!property) return;
    setSaving(true);
    const response = await fetch("/api/properties", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(property),
    });
    const payload = await response.json();
    if (!payload.ok) {
      const stored = properties.map((item) => (item.slug === property.slug ? property : item));
      localStorage.setItem(LOCAL_KEY, JSON.stringify(stored));
      setStatus("Saved on this browser. Run the SQL in Supabase so every visitor sees the change.");
    } else {
      localStorage.removeItem(LOCAL_KEY);
      setStatus("Saved. The public site is using this version.");
    }
    setSaving(false);
  }

  if (!property) return null;
  const cardPhoto = property.cardImages[0] || property.gallery[0];
  const heroPhoto = property.gallery[0] || property.cardImages[0];

  return (
    <div className="min-h-screen bg-[#F6F1E8] text-ink">
      <header className="flex items-center justify-between bg-footer px-6 py-4 text-white">
        <div>
          <p className="font-display text-[24px]">Aarya Stays</p>
          <p className="text-[13px] text-white/70">Property desk · no login</p>
        </div>
        <a href="/" className="rounded-full bg-white/10 px-4 py-2 text-[14px]">View website</a>
      </header>
      <div className="mx-auto grid max-w-[1280px] gap-6 px-4 py-6 lg:grid-cols-[280px_1fr]">
        <aside className="rounded-[20px] bg-white p-4">
          <p className="text-[12px] font-semibold tracking-[0.4px] text-pine">STAYS</p>
          <div className="mt-3 space-y-2">
            {properties.map((item) => (
              <button key={item.slug} type="button" onClick={() => setSlug(item.slug)} className={`block w-full rounded-xl px-3 py-3 text-left ${item.slug === property.slug ? "bg-sand" : "hover:bg-cream"}`}>
                <span className="block font-display text-[18px]">{item.title}</span>
                <span className="text-[12px] text-mist">{item.city}</span>
              </button>
            ))}
          </div>
        </aside>
        <div className="space-y-6">
          {status && <p className="rounded-2xl bg-white px-4 py-3 text-[14px] text-pine">{status}</p>}
          <section className="grid gap-4 rounded-[20px] bg-white p-5 md:grid-cols-2">
            <label className="block text-[13px] font-medium">Title
              <input value={property.title} onChange={(event) => update({ title: event.target.value })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
            </label>
            <label className="block text-[13px] font-medium">City
              <input value={property.city} onChange={(event) => update({ city: event.target.value })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
            </label>
            <label className="block text-[13px] font-medium md:col-span-2">Short line on the card
              <input value={property.blurb} onChange={(event) => update({ blurb: event.target.value })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
            </label>
            <label className="block text-[13px] font-medium md:col-span-2">Description
              <textarea value={property.description} onChange={(event) => update({ description: event.target.value })} className="mt-1 h-28 w-full rounded-xl border border-line px-3 py-2" />
            </label>
            <label className="block text-[13px] font-medium">Card rating
              <input type="number" step="0.1" value={property.cardRating} onChange={(event) => update({ cardRating: Number(event.target.value) })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
            </label>
            <label className="block text-[13px] font-medium">Detail rating
              <input type="number" step="0.1" value={property.rating} onChange={(event) => update({ rating: Number(event.target.value) })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
            </label>
            <label className="block text-[13px] font-medium">Guests
              <input value={property.guestsLabel} onChange={(event) => update({ guestsLabel: event.target.value })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
            </label>
            <label className="block text-[13px] font-medium">Bedrooms
              <input value={property.bedroomsLabel} onChange={(event) => update({ bedroomsLabel: event.target.value })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
            </label>
            <label className="block text-[13px] font-medium md:col-span-2">Amenities, separated by commas
              <input value={property.amenities.join(", ")} onChange={(event) => update({ amenities: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
            </label>
            <label className="block text-[13px] font-medium md:col-span-2">Nearby places, one per line: Category | Name | Distance
              <textarea defaultValue={nearbyText} key={property.slug} onChange={(event) => update({ nearby: linesToNearby(event.target.value) })} className="mt-1 h-32 w-full rounded-xl border border-line px-3 py-2 font-mono text-[12px]" />
            </label>
          </section>

          <section className="rounded-[20px] bg-white p-5">
            <h2 className="font-display text-[28px]">Location</h2>
            <p className="text-[13px] text-mist">The public page map uses this pin. Search an address to move it.</p>
            <div className="mt-3 flex flex-col gap-3 md:flex-row">
              <input value={lookup} onChange={(event) => setLookup(event.target.value)} placeholder={property.address} className="flex-1 rounded-xl border border-line px-3 py-2" />
              <button type="button" onClick={locate} className="rounded-xl bg-pine px-4 py-2 text-white">Update pin</button>
            </div>
            <label className="mt-3 block text-[13px] font-medium">Address shown on the site
              <input value={property.address} onChange={(event) => update({ address: event.target.value })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
            </label>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="text-[13px] font-medium">Latitude
                <input type="number" step="0.0001" value={property.lat} onChange={(event) => update({ lat: Number(event.target.value) })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
              </label>
              <label className="text-[13px] font-medium">Longitude
                <input type="number" step="0.0001" value={property.lng} onChange={(event) => update({ lng: Number(event.target.value) })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
              </label>
            </div>
            <iframe title="Location preview" className="mt-4 h-[280px] w-full rounded-[20px] border-0" src={`https://maps.google.com/maps?q=${property.lat},${property.lng}&z=15&output=embed`} />
          </section>

          <section className="grid gap-5 rounded-[20px] bg-white p-5 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-[28px]">Listing photos</h2>
              <p className="text-[13px] text-mist">Suggested {CARD_RATIO.width} × {CARD_RATIO.height} px · ratio {CARD_RATIO.label}. Uploads are cropped to this frame before they go live.</p>
              <label className="mt-3 inline-flex cursor-pointer rounded-xl bg-clay px-4 py-2 text-[14px] text-white">
                Add listing photo
                <input type="file" accept="image/*" multiple className="hidden" onChange={(event) => addImages(event.target.files, "cardImages", CARD_RATIO.width, CARD_RATIO.height)} />
              </label>
              <div className="mt-4 aspect-[400/220] overflow-hidden rounded-[20px] bg-sand">
                {cardPhoto && <img src={cardPhoto} alt="Listing preview" className="h-full w-full object-cover" />}
              </div>
              <div className="mt-3 flex gap-2 overflow-x-auto">
                {property.cardImages.map((src, index) => (
                  <button key={src.slice(0, 32) + index} type="button" onClick={() => update({ cardImages: property.cardImages.filter((_, item) => item !== index) })} className="relative h-16 w-24 shrink-0">
                    <img src={src} alt="" className="h-full w-full rounded-lg object-cover" />
                    <span className="absolute right-1 top-1 rounded bg-white px-1 text-[11px]">remove</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-display text-[28px]">Gallery</h2>
              <p className="text-[13px] text-mist">Suggested {GALLERY_RATIO.width} × {GALLERY_RATIO.height} px. The first image is the large photo on the property page.</p>
              <label className="mt-3 inline-flex cursor-pointer rounded-xl bg-pine px-4 py-2 text-[14px] text-white">
                Add gallery photo
                <input type="file" accept="image/*" multiple className="hidden" onChange={(event) => addImages(event.target.files, "gallery", GALLERY_RATIO.width, GALLERY_RATIO.height)} />
              </label>
              <div className="mt-4 aspect-[1240/539] overflow-hidden rounded-[20px] bg-sand">
                {heroPhoto && <img src={heroPhoto} alt="Gallery preview" className="h-full w-full object-cover" />}
              </div>
              <div className="mt-3 flex gap-2 overflow-x-auto">
                {property.gallery.map((src, index) => (
                  <button key={src.slice(0, 32) + index} type="button" onClick={() => update({ gallery: property.gallery.filter((_, item) => item !== index) })} className="relative h-16 w-24 shrink-0">
                    <img src={src} alt="" className="h-full w-full rounded-lg object-cover" />
                    <span className="absolute right-1 top-1 rounded bg-white px-1 text-[11px]">remove</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <button type="button" disabled={saving} onClick={save} className="rounded-2xl bg-clay px-6 py-3 text-white disabled:opacity-60">
            {saving ? "Saving…" : "Save property"}
          </button>

          <details className="rounded-[20px] bg-white p-5 text-[13px] text-mist">
            <summary className="cursor-pointer font-medium text-ink">One-time Supabase setup</summary>
            <p className="mt-3">Open the SQL editor in the Supabase project and run the script in <code>supabase/schema.sql</code>. That creates the properties table and the public image bucket. Until then, Save keeps the edit in this browser only.</p>
          </details>
        </div>
      </div>
    </div>
  );
}
