import { NextRequest, NextResponse } from "next/server";
import { parseTicketmasterUrl } from "@/lib/slugParser";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const url = body?.url;

  if (typeof url !== "string" || !url.trim()) {
    return NextResponse.json({ error: "url is required" }, { status: 400 });
  }

  try {
    new URL(url);
  } catch {
    return NextResponse.json({ error: "url must be a valid URL" }, { status: 400 });
  }

  const draft = parseTicketmasterUrl(url);
  return NextResponse.json(draft);
}
