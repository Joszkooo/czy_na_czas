/**
 * Czysta logika kalendarzowa: kiedy realnie powinna wpaść wypłata
 * i jaki jest dzisiejszy werdykt. Żadnego I/O, żadnego stanu.
 *
 * Daty to stringi "YYYY-MM-DD". Wewnątrz liczymy na UTC, żeby strefa
 * czasowa serwera nigdy nie przesunęła nam dnia.
 */

export type Verdict =
  | { kind: "paid"; payday: string }
  | { kind: "due-today"; payday: string }
  | { kind: "late"; days: number; payday: string }
  | { kind: "upcoming"; days: number; payday: string };

export type Confirmations = Record<string, boolean>;

const DAY_MS = 86_400_000;

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Dzisiejsza data w strefie Europe/Warsaw, niezależnie od strefy serwera. */
export function todayInWarsaw(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Warsaw",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function parse(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function daysBetween(from: string, to: string): number {
  return Math.round((parse(to).getTime() - parse(from).getTime()) / DAY_MS);
}

/** Niedziela Wielkanocna dla danego roku (algorytm Meeusa/Jonesa/Butchera). */
function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

const FIXED_HOLIDAYS = [
  "01-01", // Nowy Rok
  "01-06", // Trzech Króli
  "05-01", // Święto Pracy
  "05-03", // Święto Konstytucji
  "08-15", // Wniebowzięcie NMP
  "11-01", // Wszystkich Świętych
  "11-11", // Święto Niepodległości
  "12-25",
  "12-26",
];

const holidayCache = new Map<number, Set<string>>();

/** Wszystkie dni ustawowo wolne od pracy w Polsce w danym roku. */
export function polishHolidays(year: number): Set<string> {
  const cached = holidayCache.get(year);
  if (cached) return cached;

  const days = new Set(FIXED_HOLIDAYS.map((md) => `${year}-${md}`));
  const easter = easterSunday(year);
  for (const offset of [0, 1, 49, 60]) {
    // Wielkanoc, Poniedziałek Wielkanocny, Zesłanie Ducha Św., Boże Ciało
    days.add(toISODate(new Date(easter.getTime() + offset * DAY_MS)));
  }

  holidayCache.set(year, days);
  return days;
}

export function isNonWorkingDay(iso: string): boolean {
  const date = parse(iso);
  const weekday = date.getUTCDay();
  if (weekday === 0 || weekday === 6) return true;
  return polishHolidays(date.getUTCFullYear()).has(iso);
}

/**
 * Dzień, w którym przelew realnie powinien być na koncie w miesiącu daty
 * `reference`: nominalny dzień wypłaty przycięty do długości miesiąca,
 * a następnie cofnięty do poprzedniego dnia roboczego, jeśli wypadł wolny.
 */
export function effectivePayday(reference: string, payDay: number): string {
  const ref = parse(reference);
  const year = ref.getUTCFullYear();
  const month = ref.getUTCMonth();
  const lastDayOfMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const nominal = Math.min(Math.max(payDay, 1), lastDayOfMonth);

  let candidate = new Date(Date.UTC(year, month, nominal));
  while (isNonWorkingDay(toISODate(candidate))) {
    candidate = new Date(candidate.getTime() - DAY_MS);
  }
  return toISODate(candidate);
}

export function getVerdict(
  today: string,
  payDay: number,
  confirmations: Confirmations,
): Verdict {
  const payday = effectivePayday(today, payDay);

  if (confirmations[today]) return { kind: "paid", payday };
  if (today === payday) return { kind: "due-today", payday };

  const diff = daysBetween(payday, today);
  return diff > 0
    ? { kind: "late", days: diff, payday }
    : { kind: "upcoming", days: -diff, payday };
}

/** "9 dni" / "1 dzień" / "22 dni" — polska odmiana. */
export function pluralizeDays(n: number): string {
  if (n === 1) return "1 dzień";
  return `${n} dni`;
}
