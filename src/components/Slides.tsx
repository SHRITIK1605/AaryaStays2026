"use client";

import { useEffect, useState } from "react";
import { Photo } from "./Photo";

/**
 * Stacks the slideshow photos and only toggles which one is visible, so moving
 * between photos is instant. The current photo and its neighbours are kept
 * loaded ahead of time; any photo in `warm` (e.g. a hovered thumbnail) too.
 */
export function Slides({
  photos,
  index,
  alt,
  sizes,
  className,
  priority,
  warm,
}: {
  photos: string[];
  index: number;
  alt: (i: number) => string;
  sizes: string;
  className: string;
  priority?: boolean;
  warm?: number | null;
}) {
  const n = photos.length;
  const current = ((index % n) + n) % n;
  const [mounted, setMounted] = useState<Set<number>>(() => new Set([current]));

  useEffect(() => {
    setMounted((prev) => {
      const want = [current, (current + 1) % n, (current + n - 1) % n, (current + 2) % n];
      if (warm != null && warm >= 0 && warm < n) want.push(warm);
      if (want.every((i) => prev.has(i))) return prev;
      const next = new Set(prev);
      want.forEach((i) => next.add(i));
      return next;
    });
  }, [current, n, warm]);

  return (
    <>
      {[...mounted].sort((a, b) => a - b).map((i) => (
        <div key={photos[i] + i} className={`absolute inset-0 ${i === current ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={i !== current}>
          <Photo src={photos[i]} alt={i === current ? alt(i) : ""} fill priority={priority && i === current} sizes={sizes} className={className} />
        </div>
      ))}
    </>
  );
}
