import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface CallbackItem {
  Name: string;
  Value?: string | number;
}

interface StkCallback {
  Body?: {
    stkCallback?: {
      MerchantRequestID?: string;
      CheckoutRequestID?: string;
      ResultCode?: number;
      ResultDesc?: string;
      CallbackMetadata?: { Item?: CallbackItem[] };
    };
  };
}

function secretMatches(provided: string | null): boolean {
  const expected = process.env.MPESA_CALLBACK_SECRET;
  if (!expected || !provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Safaricom posts the final result here. The URL carries a secret so random callers can't forge results.
 * The donor-facing UI polls /api/give/status (Daraja's query API), so this endpoint is the place to
 * record donations for your own books: write to a database, Google Sheet, or email the treasurer.
 */
export async function POST(req: Request) {
  if (!secretMatches(new URL(req.url).searchParams.get("secret"))) {
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Rejected" }, { status: 401 });
  }

  const payload = (await req.json().catch(() => null)) as StkCallback | null;
  const cb = payload?.Body?.stkCallback;
  if (!cb) return NextResponse.json({ ResultCode: 1, ResultDesc: "Malformed" }, { status: 400 });

  const items = cb.CallbackMetadata?.Item ?? [];
  const pick = (name: string) => items.find((i) => i.Name === name)?.Value;

  if (cb.ResultCode === 0) {
    // Receipt and amount only. The donor's phone number is deliberately not logged.
    console.info("[give] donation received", {
      checkoutRequestId: cb.CheckoutRequestID,
      receipt: pick("MpesaReceiptNumber"),
      amount: pick("Amount"),
      at: pick("TransactionDate"),
    });
    // TODO: persist here (database / sheet / email) if you want a donation ledger.
  } else {
    console.info("[give] donation not completed", {
      checkoutRequestId: cb.CheckoutRequestID,
      code: cb.ResultCode,
    });
  }

  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
