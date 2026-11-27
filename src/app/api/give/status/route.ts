import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { queryStatus } from "@/lib/mpesa";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ID_PATTERN = /^(ws_CO_[A-Za-z0-9_]{10,60}|mock-\d{10,15})$/;

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!ID_PATTERN.test(id)) {
    return NextResponse.json({ error: "Invalid payment reference." }, { status: 400 });
  }
  if (!rateLimit(`status:${clientIp(req)}`, 40, 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  try {
    return NextResponse.json(await queryStatus(id));
  } catch (err) {
    console.error("[give] status query failed", err instanceof Error ? err.message : err);
    // Treat transient lookup failures as "still waiting"; the client stops polling after its own timeout.
    return NextResponse.json({ state: "pending", message: "Checking payment" });
  }
}
