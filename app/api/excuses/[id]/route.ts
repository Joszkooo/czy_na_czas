import { NextResponse } from "next/server";
import { deleteExcuse } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const removed = await deleteExcuse(id);

  if (!removed) {
    return NextResponse.json({ error: "Nie ma takiej wymówki." }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
