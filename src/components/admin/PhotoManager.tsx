"use client";

import { useRef, useState } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export type PhotoState = {
  /** Every photo, in the order the stay page shows them. */
  gallery: string[];
  /** Photos on the homepage card; the first one is the cover (thumbnail). */
  homePhotos: string[];
};

type Upload = { id: string; name: string; preview: string; error?: string };

const MAX_SIDE = 2000;
const MAX_BYTES = 3_500_000; // keeps each upload under the hosting limit

/** Shrinks big phone photos (keeping their shape) so they upload fast and load fast. */
async function prepareImage(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't prepare the photo.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.86, 0.76, 0.64, 0.5]) {
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    if (dataUrl.length * 0.75 < MAX_BYTES) return dataUrl;
  }
  throw new Error("This photo is too large. Try a smaller one.");
}

async function uploadFile(file: File) {
  if (!file.type.startsWith("image/")) throw new Error(`${file.name} isn't a photo.`);
  const dataUrl = await prepareImage(file);
  const response = await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: file.name, dataUrl }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!payload.url) throw new Error(payload.error || "Upload failed. Please try again.");
  return payload.url as string;
}

function withCover(photos: PhotoState, cover: string | undefined, onCard: string[]) {
  const order = photos.gallery.filter((src) => onCard.includes(src) && src !== cover);
  return cover ? [cover, ...order] : order;
}

export function PhotoManager({
  value,
  onChange,
  onNotice,
}: {
  value: PhotoState;
  onChange: (next: PhotoState) => void;
  onNotice: (message: string, undo?: () => void) => void;
}) {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(0);
  const [replacing, setReplacing] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const latest = useRef(value);
  latest.current = value;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const cover = value.homePhotos[0];
  const cardPhotos = value.homePhotos;

  function setCover(src: string) {
    onChange({ ...value, homePhotos: withCover(value, src, [...value.homePhotos, src]) });
    setPreview(0);
    onNotice("Cover photo set. It's the first photo guests see on the homepage card.");
  }

  function toggleCard(src: string) {
    const on = value.homePhotos.includes(src);
    if (on && value.homePhotos.length === 1) {
      onNotice("The homepage card needs at least one photo.");
      return;
    }
    const next = on ? value.homePhotos.filter((item) => item !== src) : [...value.homePhotos, src];
    const nextCover = on && src === cover ? next[0] : cover;
    onChange({ ...value, homePhotos: withCover(value, nextCover, next) });
    setPreview(0);
  }

  function remove(src: string) {
    const before = value;
    const gallery = value.gallery.filter((item) => item !== src);
    let homePhotos = value.homePhotos.filter((item) => item !== src);
    if (!homePhotos.length && gallery.length) homePhotos = [gallery[0]];
    onChange({ gallery, homePhotos });
    setPreview(0);
    onNotice("Photo removed.", () => onChange(before));
  }

  function move(src: string, step: number) {
    const from = value.gallery.indexOf(src);
    const to = Math.min(value.gallery.length - 1, Math.max(0, from + step));
    if (from === to) return;
    reorder(from, to);
  }

  function reorder(from: number, to: number) {
    const gallery = arrayMove(value.gallery, from, to);
    onChange({ gallery, homePhotos: withCover({ ...value, gallery }, cover, value.homePhotos) });
  }

  function onDragEnd(event: DragEndEvent) {
    if (!event.over || event.active.id === event.over.id) return;
    reorder(value.gallery.indexOf(String(event.active.id)), value.gallery.indexOf(String(event.over.id)));
  }

  async function addFiles(list: FileList | File[] | null) {
    const files = Array.from(list || []).filter((file) => file.type.startsWith("image/"));
    if (!files.length) return;
    const pending = files.map((file) => ({ id: `${Date.now()}-${Math.random()}`, name: file.name, preview: URL.createObjectURL(file) }));
    setUploads((current) => [...current, ...pending]);
    let added = 0;
    await Promise.all(
      files.map(async (file, index) => {
        const job = pending[index];
        try {
          const url = await uploadFile(file);
          const now = latest.current;
          const gallery = [...now.gallery, url];
          const next = { gallery, homePhotos: withCover({ ...now, gallery }, now.homePhotos[0] || url, [...now.homePhotos, url]) };
          latest.current = next;
          onChange(next);
          added += 1;
          setUploads((current) => current.filter((item) => item.id !== job.id));
          URL.revokeObjectURL(job.preview);
        } catch (error) {
          setUploads((current) => current.map((item) => (item.id === job.id ? { ...item, error: (error as Error).message } : item)));
        }
      }),
    );
    if (added) onNotice(`${added} photo${added > 1 ? "s" : ""} added. They also show on the homepage card; untick any you don't want there.`);
  }

  async function replaceWith(file: File | undefined) {
    const old = replacing;
    setReplacing(null);
    if (!file || !old) return;
    onNotice("Uploading the new photo…");
    try {
      const url = await uploadFile(file);
      const now = latest.current;
      onChange({
        gallery: now.gallery.map((item) => (item === old ? url : item)),
        homePhotos: now.homePhotos.map((item) => (item === old ? url : item)),
      });
      onNotice("Photo replaced.", () => onChange(now));
    } catch (error) {
      onNotice((error as Error).message);
    }
  }

  const shown = cardPhotos[preview % Math.max(cardPhotos.length, 1)];

  return (
    <section className="rounded-[20px] bg-white p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px]">Photos</h2>
          <p className="max-w-[640px] text-[13px] text-mist">
            Drag photos to change their order on the stay page. Tap <b>★ Cover</b> to pick the thumbnail, and tick <b>Homepage</b> on the
            photos you want in the homepage card. Photos keep their full shape; nothing is cropped.
          </p>
        </div>
        <button type="button" onClick={() => fileInput.current?.click()} className="rounded-xl bg-clay px-4 py-2.5 text-[14px] font-medium text-white">
          + Add photos
        </button>
        <input ref={fileInput} type="file" accept="image/*" multiple className="hidden" onChange={(event) => { addFiles(event.target.files); event.target.value = ""; }} />
        <input ref={replaceInput} type="file" accept="image/*" className="hidden" onChange={(event) => { replaceWith(event.target.files?.[0]); event.target.value = ""; }} />
      </div>

      <div className="mt-5 grid gap-6 xl:grid-cols-[1fr_340px]">
        <div
          onDragOver={(event) => {
            if (event.dataTransfer.types.includes("Files")) {
              event.preventDefault();
              setDragOver(true);
            }
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            if (!event.dataTransfer.files.length) return;
            event.preventDefault();
            setDragOver(false);
            addFiles(event.dataTransfer.files);
          }}
          className={`-mx-1 rounded-2xl border-2 border-dashed p-0.5 transition sm:mx-0 sm:p-3 ${dragOver ? "border-pine bg-pine/5" : "border-transparent"}`}
        >
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={value.gallery} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {value.gallery.map((src, index) => (
                  <Tile
                    key={src}
                    src={src}
                    index={index}
                    total={value.gallery.length}
                    isCover={src === cover}
                    onCard={cardPhotos.includes(src)}
                    onSetCover={() => setCover(src)}
                    onToggleCard={() => toggleCard(src)}
                    onRemove={() => remove(src)}
                    onReplace={() => { setReplacing(src); replaceInput.current?.click(); }}
                    onMove={(step) => move(src, step)}
                  />
                ))}
                {uploads.map((job) => (
                  <div key={job.id} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-sand">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={job.preview} alt="" className="h-full w-full object-cover opacity-50" />
                    <div className="absolute inset-0 grid place-items-center p-2 text-center text-[12px]">
                      {job.error ? (
                        <span className="rounded-lg bg-white px-2 py-1 text-clay">
                          {job.error}{" "}
                          <button type="button" className="underline" onClick={() => setUploads((c) => c.filter((u) => u.id !== job.id))}>Dismiss</button>
                        </span>
                      ) : (
                        <span className="flex items-center gap-2 rounded-full bg-white px-3 py-1">
                          <span className="size-3 animate-spin rounded-full border-2 border-line border-t-pine" /> Uploading
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="grid aspect-[4/3] place-items-center rounded-xl border-2 border-dashed border-line text-center text-[13px] text-mist hover:border-pine hover:text-pine"
                >
                  <span><span className="block text-[26px] leading-none">+</span>Add or drop photos here</span>
                </button>
              </div>
            </SortableContext>
          </DndContext>
        </div>

        <div>
          <p className="text-[12px] font-semibold tracking-[0.4px] text-pine">HOMEPAGE CARD PREVIEW</p>
          <div className="mt-2 rounded-[22px] bg-white p-2.5 shadow-[0_10px_28px_rgba(28,28,28,0.12)]">
            <div className="relative h-[190px] overflow-hidden rounded-[16px] bg-sand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {shown && <img src={shown} alt="Homepage card preview" className="h-full w-full object-cover" />}
              {cardPhotos.length > 1 && (
                <>
                  <button type="button" aria-label="Previous" onClick={() => setPreview((i) => (i + cardPhotos.length - 1) % cardPhotos.length)} className="absolute left-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white text-lg shadow">‹</button>
                  <button type="button" aria-label="Next" onClick={() => setPreview((i) => (i + 1) % cardPhotos.length)} className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white text-lg shadow">›</button>
                </>
              )}
              <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] text-white">
                {(preview % Math.max(cardPhotos.length, 1)) + 1} / {cardPhotos.length}{preview % Math.max(cardPhotos.length, 1) === 0 ? " · cover" : ""}
              </span>
            </div>
            <p className="px-1 pb-1 pt-2 text-[12px] text-mist">{cardPhotos.length} photo{cardPhotos.length === 1 ? "" : "s"} on the homepage card</p>
          </div>
          <p className="mt-4 text-[12px] font-semibold tracking-[0.4px] text-pine">STAY PAGE BIG PHOTO</p>
          <div className="mt-2 aspect-[1240/539] overflow-hidden rounded-[16px] bg-sand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {value.gallery[0] && <img src={value.gallery[0]} alt="Stay page preview" className="h-full w-full object-cover" />}
          </div>
          <p className="mt-1 text-[12px] text-mist">The first photo in the grid. Drag another photo to the front to change it.</p>
        </div>
      </div>
    </section>
  );
}

function Tile({
  src,
  index,
  total,
  isCover,
  onCard,
  onSetCover,
  onToggleCard,
  onRemove,
  onReplace,
  onMove,
}: {
  src: string;
  index: number;
  total: number;
  isCover: boolean;
  onCard: boolean;
  onSetCover: () => void;
  onToggleCard: () => void;
  onRemove: () => void;
  onReplace: () => void;
  onMove: (step: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: src });
  const [menu, setMenu] = useState(false);
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`group relative rounded-xl bg-white ring-1 ${isCover ? "ring-2 ring-clay" : "ring-line"} ${isDragging ? "z-20 opacity-80 shadow-xl" : ""}`}
    >
      <div {...attributes} {...listeners} className="relative aspect-[4/3] cursor-grab touch-none overflow-hidden rounded-t-xl active:cursor-grabbing" title="Drag to reorder">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" draggable={false} className="h-full w-full object-cover" />
        <span className="absolute left-1.5 top-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[11px] text-white">{index + 1}</span>
        {isCover && <span className="absolute right-1.5 top-1.5 rounded-full bg-clay px-2 py-0.5 text-[11px] font-medium text-white">★ Cover</span>}
        {index === 0 && !isCover && <span className="absolute right-1.5 top-1.5 rounded-full bg-pine px-2 py-0.5 text-[11px] text-white">Stay page</span>}
      </div>
      <div className="flex items-center gap-0.5 p-1 text-[12px]">
        <label className={`flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-lg px-1 py-1 ${onCard ? "text-pine" : "text-mist"}`}>
          <input type="checkbox" checked={onCard} onChange={onToggleCard} className="shrink-0 accent-[#2E6A5F]" />
          <span className="truncate">Homepage</span>
        </label>
        {!isCover && (
          <button type="button" onClick={onSetCover} className="whitespace-nowrap rounded-lg px-1.5 py-1 text-clay hover:bg-cream" title="Use as cover photo" aria-label="Use as cover photo">★<span className="hidden sm:inline"> Cover</span></button>
        )}
        <div className="relative">
          <button type="button" onClick={() => setMenu((m) => !m)} aria-label="More actions" className="rounded-lg px-1.5 py-1 text-[16px] leading-none hover:bg-cream">⋯</button>
          {menu && (
            <div className="absolute bottom-full right-0 z-30 mb-1 w-[150px] overflow-hidden rounded-xl border border-line bg-white text-[13px] shadow-lg" onMouseLeave={() => setMenu(false)}>
              <button type="button" disabled={index === 0} onClick={() => { setMenu(false); onMove(-index); }} className="block w-full px-3 py-2 text-left hover:bg-cream disabled:opacity-40">Move to front</button>
              <button type="button" disabled={index === 0} onClick={() => { setMenu(false); onMove(-1); }} className="block w-full px-3 py-2 text-left hover:bg-cream disabled:opacity-40">Move left</button>
              <button type="button" disabled={index === total - 1} onClick={() => { setMenu(false); onMove(1); }} className="block w-full px-3 py-2 text-left hover:bg-cream disabled:opacity-40">Move right</button>
              <button type="button" onClick={() => { setMenu(false); onReplace(); }} className="block w-full px-3 py-2 text-left hover:bg-cream">Replace photo</button>
              <a href={src} target="_blank" rel="noreferrer" className="block px-3 py-2 hover:bg-cream">Open full size</a>
              <button type="button" onClick={() => { setMenu(false); onRemove(); }} className="block w-full px-3 py-2 text-left text-clay hover:bg-cream">Remove</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
