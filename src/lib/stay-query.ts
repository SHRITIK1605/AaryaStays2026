export type StayQuery = {
  checkIn: string;
  checkOut: string;
  guests: number;
};

const KEY = "aarya-stay-query";
export const STAY_QUERY_EVENT = "aarya-stay-query";

export function isoDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseIsoDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatStayDay(value: string) {
  return parseIsoDate(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function defaultStayQuery(today = new Date()): StayQuery {
  const checkIn = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const checkOut = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2);
  return { checkIn: isoDate(checkIn), checkOut: isoDate(checkOut), guests: 2 };
}

export function saveStayQuery(stay: StayQuery) {
  sessionStorage.setItem(KEY, JSON.stringify(stay));
  window.dispatchEvent(new Event(STAY_QUERY_EVENT));
}

export function readStayQuery(): StayQuery {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return defaultStayQuery();
    const parsed = JSON.parse(raw) as Partial<StayQuery>;
    if (parsed.checkIn && parsed.checkOut && parsed.guests) {
      return { checkIn: parsed.checkIn, checkOut: parsed.checkOut, guests: parsed.guests };
    }
  } catch {
    /* use the default stay */
  }
  return defaultStayQuery();
}

export function stayMessage(stay: StayQuery, stayName?: string) {
  const guests = stay.guests === 1 ? "1 guest" : `${stay.guests} guests`;
  const where = stayName && stayName !== "general" ? `the ${stayName}` : "Aarya Stays";
  return `Hi Rohit, I'd like to stay at ${where} from ${formatStayDay(stay.checkIn)} to ${formatStayDay(stay.checkOut)} for ${guests}. Is it available?`;
}

export const PHONE_TEL = "+917999913023";
export const PHONE_DISPLAY = "+91 7999913023";

/** WhatsApp chat link with the visitor's dates, guests and (optionally) the stay filled in. */
export function whatsappHref(stayName?: string) {
  return `https://wa.me/${PHONE_TEL.replace("+", "")}?text=${encodeURIComponent(stayMessage(readStayQuery(), stayName))}`;
}
