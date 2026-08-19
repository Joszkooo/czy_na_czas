/** Kształt wymówki i czyste operacje na liście — bez I/O, więc łatwo testowalne. */

export type Excuse = {
  id: string;
  text: string;
  author: string;
  /** Dzień, którego wymówka dotyczy, "YYYY-MM-DD". */
  day: string;
  createdAt: string;
};

export const MAX_EXCUSE_LENGTH = 280;
export const MAX_AUTHOR_LENGTH = 40;

/** Zwraca nową listę bez wpisu o danym id oraz informację, czy cokolwiek usunięto. */
export function removeById(
  excuses: readonly Excuse[],
  id: string,
): { excuses: Excuse[]; removed: boolean } {
  const kept = excuses.filter((excuse) => excuse.id !== id);
  return { excuses: kept, removed: kept.length !== excuses.length };
}

/** Wymówki od najnowszej, pogrupowane po dniach (dni też od najnowszego). */
export function groupByDay(
  excuses: readonly Excuse[],
): Array<{ day: string; items: Excuse[] }> {
  const byDay = new Map<string, Excuse[]>();
  for (const excuse of excuses) {
    const bucket = byDay.get(excuse.day);
    if (bucket) bucket.push(excuse);
    else byDay.set(excuse.day, [excuse]);
  }
  return [...byDay.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([day, items]) => ({
      day,
      items: items.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    }));
}
