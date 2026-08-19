"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

export function DeleteExcuseButton({ id, text }: { id: string; text: string }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [pending, startTransition] = useTransition();

  const busy = deleting || pending;

  // Natywny <dialog> daje Escape, focus trap i backdrop za darmo —
  // wystarczy trzymać jego stan w zgodzie z Reactem.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function ask() {
    setError(null);
    setOpen(true);
  }

  async function confirm() {
    setError(null);
    setDeleting(true);
    try {
      const response = await fetch(`/api/excuses/${id}`, { method: "DELETE" });
      if (!response.ok && response.status !== 404) {
        throw new Error("Serwer odmówił.");
      }
      setOpen(false);
      startTransition(() => router.refresh());
    } catch {
      setError("Nie udało się usunąć. Spróbuj jeszcze raz.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={ask}
        aria-label="Usuń tę wymówkę"
        title="Usuń"
        className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-lg text-white/30 opacity-100 transition hover:bg-white/10 hover:text-rose-300 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-white/10 bg-[#111318] p-0 text-white/90 backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <div className="flex flex-col gap-4 p-6">
          <h2 className="text-base font-semibold">Usunąć tę wymówkę?</h2>

          <p className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm italic leading-relaxed text-white/60">
            &bdquo;{text}&rdquo;
          </p>

          <p className="text-xs text-white/40">Tego nie da się cofnąć.</p>

          {error && <p className="text-xs text-rose-300">{error}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              disabled={busy}
              className="rounded-xl border border-white/15 px-4 py-2 text-sm text-white/70 transition hover:border-white/30 hover:text-white disabled:opacity-40"
            >
              Anuluj
            </button>
            <button
              type="button"
              onClick={confirm}
              disabled={busy}
              autoFocus
              className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:opacity-40"
            >
              {busy ? "Usuwam…" : "Usuń"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
