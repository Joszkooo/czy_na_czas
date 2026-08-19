import { NextResponse } from "next/server";
import { setConfirmation } from "@/lib/db";
import { todayInWarsaw } from "@/lib/payday";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Nieprawidłowy JSON." }, { status: 400 });
  }

  const { confirmed } = (body ?? {}) as { confirmed?: unknown };
  if (typeof confirmed !== "boolean") {
    return NextResponse.json({ error: "Pole `confirmed` musi być boolem." }, { status: 400 });
  }

  const day = todayInWarsaw();
  await setConfirmation(day, confirmed);
  return NextResponse.json({ day, confirmed });
}
