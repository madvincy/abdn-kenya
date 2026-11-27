import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeKenyanPhone } from "@/lib/phone";
import { clientIp, isSameOrigin, rateLimit } from "@/lib/rate-limit";
import { stkPush } from "@/lib/mpesa";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_AMOUNT = 10;
const MAX_AMOUNT = 150_000; // M-Pesa single-transaction ceiling

const schema = z.object({
  amount: z.number().int().min(MIN_AMOUNT, `The smallest gift is KES ${MIN_AMOUNT}.`).max(MAX_AMOUNT, `The largest single M-Pesa gift is KES ${MAX_AMOUNT.toLocaleString("en-KE")}.`),
  phone: z.string().min(1).max(20),
  name: z.string().trim().max(60).optional(),
});

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  }
  if (!rateLimit(`prompt:${clientIp(req)}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a few minutes and try again." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check the amount and try again." }, { status: 400 });
  }

  const phone = normalizeKenyanPhone(parsed.data.phone);
  if (!phone) {
    return NextResponse.json({ error: "Enter a valid Safaricom number, like 0712 345 678." }, { status: 400 });
  }

  try {
    const { checkoutRequestId } = await stkPush({ phone, amount: parsed.data.amount });
    return NextResponse.json({ checkoutRequestId });
  } catch {
    return NextResponse.json(
      { error: "We couldn't send the M-Pesa prompt. Please try again in a moment." },
      { status: 502 },
    );
  }
}
