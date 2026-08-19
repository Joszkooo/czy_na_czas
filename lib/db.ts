import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import {
  removeById,
  MAX_AUTHOR_LENGTH,
  MAX_EXCUSE_LENGTH,
  type Excuse,
} from "./excuses";

export type { Excuse };

export type Db = {
  /** Nominalny dzień miesiąca, w którym ma wpaść przelew. */
  payDay: number;
  /** "YYYY-MM-DD" -> ktoś potwierdził, że tego dnia wypłata wpłynęła. */
  confirmations: Record<string, boolean>;
  excuses: Excuse[];
};

const DB_PATH = path.join(process.cwd(), "data", "db.json");

const EMPTY_DB: Db = { payDay: 10, confirmations: {}, excuses: [] };

/**
 * Zapisy idą przez jedną kolejkę — dwa równoległe requesty nie mogą
 * nadpisać się nawzajem odczytem sprzed cudzego zapisu.
 */
let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const result = queue.then(job, job);
  queue = result.catch(() => {});
  return result;
}

export async function readDb(): Promise<Db> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<Db>;
    return {
      payDay: typeof parsed.payDay === "number" ? parsed.payDay : EMPTY_DB.payDay,
      confirmations: parsed.confirmations ?? {},
      excuses: Array.isArray(parsed.excuses) ? parsed.excuses : [],
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { ...EMPTY_DB };
    throw error;
  }
}

async function writeDb(db: Db): Promise<void> {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_PATH);
}

/** Odczyt → mutacja → zapis, atomowo względem innych wywołań update(). */
export function update<T>(mutate: (db: Db) => T): Promise<T> {
  return enqueue(async () => {
    const db = await readDb();
    const result = mutate(db);
    await writeDb(db);
    return result;
  });
}

export function addExcuse(text: string, author: string, day: string): Promise<Excuse> {
  const excuse: Excuse = {
    id: randomUUID(),
    text: text.trim().slice(0, MAX_EXCUSE_LENGTH),
    author: author.trim().slice(0, MAX_AUTHOR_LENGTH) || "Anonim",
    day,
    createdAt: new Date().toISOString(),
  };
  return update((db) => {
    db.excuses.push(excuse);
    return excuse;
  });
}

/** Zwraca false, jeśli takiego wpisu już nie było. */
export function deleteExcuse(id: string): Promise<boolean> {
  return update((db) => {
    const { excuses, removed } = removeById(db.excuses, id);
    db.excuses = excuses;
    return removed;
  });
}

export function setConfirmation(day: string, confirmed: boolean): Promise<boolean> {
  return update((db) => {
    if (confirmed) db.confirmations[day] = true;
    else delete db.confirmations[day];
    return confirmed;
  });
}
