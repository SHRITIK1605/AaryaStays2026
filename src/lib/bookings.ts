/**
 * "Booked X times last month" count shown on stay cards.
 * Always 25–30, or 25–28 when last month was February. The number is stable
 * for a given stay and month (seeded by slug + month), so it doesn't jump
 * between page loads, and changes each month.
 */
export function bookingsLastMonth(slug: string, now: Date = new Date()): number {
  // Work in India time so the month rolls over at midnight IST.
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth(); // 0-based, current month
  const last = month === 0 ? 11 : month - 1;
  const lastYear = month === 0 ? year - 1 : year;
  const max = last === 1 ? 28 : 30;
  const seed = `${slug}:${lastYear}-${last}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return 25 + ((hash >>> 0) % (max - 25 + 1));
}

export function bookedLabel(slug: string, now?: Date): string {
  return `Booked ${bookingsLastMonth(slug, now)} times last month`;
}
