import { NextResponse } from "next/server";
import { addExcuse, readDb } from "@/lib/db";
import { MAX_EXCUSE_LENGTH, MAX_AUTHOR_LENGTH } from "@/lib/excuses";
import { todayInWarsaw } from "@/lib/payday";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  const excuses = [...db.excuses].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ excuses });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Nieprawidłowy JSON." }, { status: 400 });
  }

  const { text, author } = (body ?? {}) as { text?: unknown; author?: unknown };

  if (typeof text !== "string" || text.trim().length === 0) {
    return NextResponse.json({ error: "Wymówka nie może być pusta." }, { status: 400 });
  }
  if (text.trim().length > MAX_EXCUSE_LENGTH) {
    return NextResponse.json(
      { error: `Wymówka może mieć najwyżej ${MAX_EXCUSE_LENGTH} znaków.` },
      { status: 400 },
    );
  }
  if (author !== undefined && typeof author !== "string") {
    return NextResponse.json({ error: "Autor musi być tekstem." }, { status: 400 });
  }
  if (typeof author === "string" && author.trim().length > MAX_AUTHOR_LENGTH) {
    return NextResponse.json(
      { error: `Podpis może mieć najwyżej ${MAX_AUTHOR_LENGTH} znaków.` },
      { status: 400 },
    );
  }

  const excuse = await addExcuse(text, typeof author === "string" ? author : "", todayInWarsaw());
  return NextResponse.json({ excuse }, { status: 201 });
}
