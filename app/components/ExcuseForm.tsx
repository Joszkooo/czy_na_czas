"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

const MAX_LENGTH = 280;

export function ExcuseForm({ placeholder }: { placeholder: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [author, setAuthor] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [sending, setSending] = useState(false);

  const remaining = MAX_LENGTH - text.length;
  const busy = sending || pending;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (text.trim().length === 0) {
      setError("Napisz coś — zarząd na pewno coś powiedział.");
      return;
    }

    setError(null);
    setSending(true);
    try {
      const response = await fetch("/api/excuses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, author }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Nie udało się zapisać.");
      }
      setText("");
      startTransition(() => router.refresh());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Nie udało się zapisać.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value.slice(0, MAX_LENGTH))}
        rows={3}
        placeholder={placeholder}
        className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-[15px] leading-relaxed text-white/90 outline-none transition placeholder:text-white/25 focus:border-white/25 focus:bg-white/[0.07]"
      />
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={author}
          onChange={(event) => setAuthor(event.target.value.slice(0, 40))}
          placeholder="Podpis (opcjonalnie)"
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white/90 outline-none transition placeholder:text-white/25 focus:border-white/25"
        />
        <span
          className={
            remaining < 30 ? "text-xs tabular-nums text-amber-300" : "text-xs tabular-nums text-white/30"
          }
        >
          {remaining}
        </span>
        <button
          type="submit"
          disabled={busy}
          className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-neutral-900 transition hover:bg-white/85 disabled:opacity-40"
        >
          {busy ? "Zapisuję…" : "Dodaj wymówkę"}
        </button>
      </div>
      {error && <p className="text-xs text-rose-300">{error}</p>}
    </form>
  );
}
