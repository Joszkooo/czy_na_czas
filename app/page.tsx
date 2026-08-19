import { readDb } from "@/lib/db";
import { groupByDay } from "@/lib/excuses";
import { getVerdict, todayInWarsaw } from "@/lib/payday";
import { formatDay, formatFullDay, placeholderForDay, verdictCopy } from "@/lib/verdict-copy";
import { ConfirmButton } from "./components/ConfirmButton";
import { ExcuseForm } from "./components/ExcuseForm";
import { DeleteExcuseButton } from "./components/DeleteExcuseButton";

export const dynamic = "force-dynamic";

export default async function Home() {
  const db = await readDb();
  const today = todayInWarsaw();
  const verdict = getVerdict(today, db.payDay, db.confirmations);
  const copy = verdictCopy(verdict);
  const days = groupByDay(db.excuses);
  const todaysCount = days.find((group) => group.day === today)?.items.length ?? 0;

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-16 px-5 py-14 sm:py-20">
      <section className="relative flex flex-col items-center text-center">
        <div
          className={`pointer-events-none absolute -top-24 h-64 w-64 rounded-full blur-3xl ${copy.glow}`}
          aria-hidden
        />
        <p className="relative text-xs uppercase tracking-[0.35em] text-white/35">
          Czy dziś przyszła wypłata?
        </p>

        <h1
          className={`relative mt-6 bg-gradient-to-br bg-clip-text text-6xl font-black leading-[0.95] tracking-tight text-transparent sm:text-8xl ${copy.accent}`}
        >
          {copy.headline}
        </h1>

        <p className="relative mt-5 text-4xl" aria-hidden>
          {copy.emoji}
        </p>

        <p className="relative mt-5 max-w-sm text-balance text-[15px] leading-relaxed text-white/55">
          {copy.subline}
        </p>

        <div className="relative mt-8">
          <ConfirmButton confirmed={verdict.kind === "paid"} />
        </div>

        <dl className="relative mt-10 grid w-full grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 text-center">
          <Stat label="Dziś" value={formatDay(today)} />
          <Stat label="Termin" value={formatDay(verdict.payday)} />
          <Stat label="Wymówek dziś" value={String(todaysCount)} />
        </dl>
      </section>

      <section className="flex flex-col gap-4">
        <header>
          <h2 className="text-lg font-semibold text-white/90">Dzisiejsza wymówka zarządu</h2>
          <p className="mt-1 text-sm text-white/40">
            Co usłyszałeś na korytarzu? Zapisz, zanim wersja się zmieni.
          </p>
        </header>
        <ExcuseForm placeholder={placeholderForDay(today)} />
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-lg font-semibold text-white/90">
          Archiwum wymówek{" "}
          <span className="font-normal text-white/30">({db.excuses.length})</span>
        </h2>

        {days.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/10 px-5 py-10 text-center text-sm text-white/35">
            Pusto. Albo zarząd milczy, albo nikt jeszcze nie zapytał.
          </p>
        ) : (
          days.map((group) => (
            <div key={group.day} className="flex flex-col gap-3">
              <h3 className="text-xs uppercase tracking-[0.2em] text-white/30">
                {group.day === today ? "Dzisiaj" : formatFullDay(group.day)}
              </h3>
              <ul className="flex flex-col gap-2.5">
                {group.items.map((excuse) => (
                  <li
                    key={excuse.id}
                    className="group relative rounded-2xl border border-white/10 bg-white/[0.04] py-4 pl-5 pr-12"
                  >
                    <p className="text-[15px] leading-relaxed text-white/85">
                      &bdquo;{excuse.text}&rdquo;
                    </p>
                    <p className="mt-2 text-xs text-white/35">— {excuse.author}</p>
                    <DeleteExcuseButton id={excuse.id} text={excuse.text} />
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      <footer className="border-t border-white/5 pt-6 text-center text-xs text-white/25">
        Dzień wypłaty: {db.payDay}. każdego miesiąca (weekendy i święta przesuwają termin
        wstecz). Zmienisz go w <code className="text-white/40">data/db.json</code>.
      </footer>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#0b0c10] px-3 py-4">
      <dt className="text-[10px] uppercase tracking-[0.18em] text-white/30">{label}</dt>
      <dd className="mt-1.5 text-sm font-medium text-white/85">{value}</dd>
    </div>
  );
}
