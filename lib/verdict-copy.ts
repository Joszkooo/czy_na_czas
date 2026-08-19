import { pluralizeDays, type Verdict } from "./payday";

export type VerdictCopy = {
  emoji: string;
  headline: string;
  subline: string;
  /** Klasa gradientu dla wielkiego napisu. */
  accent: string;
  glow: string;
};

export function verdictCopy(verdict: Verdict): VerdictCopy {
  switch (verdict.kind) {
    case "paid":
      return {
        emoji: "🎉",
        headline: "TAK",
        subline: "Wypłata wpłynęła. Możecie przestać odświeżać bank.",
        accent: "from-emerald-300 to-lime-400",
        glow: "bg-emerald-500/20",
      };
    case "due-today":
      return {
        emoji: "⏳",
        headline: "DZIŚ POWINNA",
        subline: "Termin jest dzisiaj. Jeszcze nikt nie potwierdził przelewu.",
        accent: "from-amber-200 to-orange-400",
        glow: "bg-amber-500/20",
      };
    case "late":
      return {
        emoji: "💀",
        headline: "NIE",
        subline: `Spóźnienie: ${pluralizeDays(verdict.days)}. Termin minął ${formatDay(verdict.payday)}.`,
        accent: "from-rose-300 to-red-500",
        glow: "bg-rose-600/20",
      };
    case "upcoming":
      return {
        emoji: "😴",
        headline: "JESZCZE NIE",
        subline: `Zostało ${pluralizeDays(verdict.days)} — termin ${formatDay(verdict.payday)}.`,
        accent: "from-sky-200 to-indigo-400",
        glow: "bg-indigo-500/20",
      };
  }
}

const DAY_FORMAT = new Intl.DateTimeFormat("pl-PL", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const FULL_DAY_FORMAT = new Intl.DateTimeFormat("pl-PL", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDay(iso: string): string {
  return DAY_FORMAT.format(new Date(`${iso}T00:00:00Z`));
}

export function formatFullDay(iso: string): string {
  return FULL_DAY_FORMAT.format(new Date(`${iso}T00:00:00Z`));
}

const PLACEHOLDERS = [
  "Księgowa jest na zwolnieniu, wróci w przyszłym tygodniu.",
  "Bank robi migrację systemu, to nie zależy od nas.",
  "Faktura od klienta jeszcze nie wpłynęła, ale lada moment.",
  "Zarząd jest na wyjeździe integracyjnym, nie ma kto podpisać.",
  "To kwestia techniczna, dział IT już się tym zajmuje.",
  "Przelew poszedł, po prostu banki długo księgują.",
  "Robimy audyt, wszystko jest wstrzymane do jutra.",
  "Nowy system kadrowy trochę się jeszcze uczy.",
];

/** Deterministycznie po dniu — inaczej SSR i klient wylosowałyby co innego. */
export function placeholderForDay(day: string): string {
  let hash = 0;
  for (const char of day) hash = (hash * 31 + char.charCodeAt(0)) % 100_000;
  return PLACEHOLDERS[hash % PLACEHOLDERS.length];
}
