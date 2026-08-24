import { NextRequest, NextResponse } from "next/server";
import { createTicket } from "@/lib/store";
import type { CreateTicketInput } from "@/lib/types";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  if (!body || typeof body.eventName !== "string" || !body.eventName.trim()) {
    return NextResponse.json({ error: "eventName is required" }, { status: 400 });
  }
  if (typeof body.eventDate !== "string" || !body.eventDate.trim()) {
    return NextResponse.json({ error: "eventDate is required" }, { status: 400 });
  }
  if (typeof body.venue !== "string" || !body.venue.trim()) {
    return NextResponse.json({ error: "venue is required" }, { status: 400 });
  }

  const input: CreateTicketInput = {
    eventName: body.eventName.trim(),
    eventDate: body.eventDate,
    venue: body.venue.trim(),
    section: typeof body.section === "string" ? body.section.trim() || undefined : undefined,
    row: typeof body.row === "string" ? body.row.trim() || undefined : undefined,
    seat: typeof body.seat === "string" ? body.seat.trim() || undefined : undefined,
    holderName:
      typeof body.holderName === "string" ? body.holderName.trim() || undefined : undefined,
    sourceUrl: typeof body.sourceUrl === "string" ? body.sourceUrl.trim() || undefined : undefined,
  };

  const ticket = await createTicket(input);
  return NextResponse.json(ticket, { status: 201 });
}
