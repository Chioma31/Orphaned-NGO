const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const integer = new Intl.NumberFormat("en-NG");

/** "May 2014 – Feb 2017", or "May 2014 – Present" when there is no end date. */
export function formatMonthRange(start: string, end?: string | null, presentLabel = "Present"): string {
  const from = monthYear.format(new Date(start));
  const to = end ? monthYear.format(new Date(end)) : presentLabel;
  return `${from} – ${to}`;
}

/** "15 Oct 2026" */
export function formatDate(value: string): string {
  return fullDate.format(new Date(value));
}

/** "12,500" */
export function formatNumber(value: number): string {
  return integer.format(value);
}

/** Read a positive integer page number from a query-string value. */
export function parsePage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number.parseInt(raw ?? "", 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

/** First value of a query-string parameter. */
export function firstParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() || undefined;
}

/** WhatsApp chat link for a display phone number ("+1 360 207 4793" → "https://wa.me/13602074793"). */
export function whatsappHref(phone: string | null | undefined): string {
  return `https://wa.me/${(phone ?? "").replace(/\D/g, "")}`;
}

/** tel: link for a display phone number ("+234 800 000 0000" → "tel:+2348000000000"). */
export function telHref(phone: string | null | undefined): string {
  return `tel:${(phone ?? "").replace(/[^\d+]/g, "")}`;
}
