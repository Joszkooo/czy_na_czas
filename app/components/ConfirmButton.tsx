"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function ConfirmButton({ confirmed }: { confirmed: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setError(null);
    try {
      const response = await fetch("/api/payday", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmed: !confirmed }),
      });
      if (!response.ok) throw new Error("Serwer odmówił.");
      startTransition(() => router.refresh());
    } catch {
      setError("Nie udało się zapisać. Spróbuj jeszcze raz.");
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        className={
          confirmed
            ? "rounded-full border border-white/15 px-6 py-2.5 text-sm font-medium text-white/60 transition hover:border-white/30 hover:text-white/90 disabled:opacity-50"
            : "rounded-full bg-emerald-400 px-7 py-2.5 text-sm font-semibold text-emerald-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300 disabled:opacity-50"
        }
      >
        {confirmed ? "Pomyłka — cofnij potwierdzenie" : "💸 Wpłynęła!"}
      </button>
      {error && <p className="text-xs text-rose-300">{error}</p>}
    </div>
  );
}
