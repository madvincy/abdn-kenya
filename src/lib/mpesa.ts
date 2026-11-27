import "server-only";

/**
 * Safaricom Daraja (M-Pesa Express / STK Push) client.
 * Server-only: credentials never reach the browser.
 */

export type PaymentState = "pending" | "success" | "failed";

export interface StkResult {
  checkoutRequestId: string;
}

export interface StatusResult {
  state: PaymentState;
  message: string;
}

const BASES = {
  sandbox: "https://sandbox.safaricom.co.ke",
  production: "https://api.safaricom.co.ke",
} as const;

const MOCK_DELAY_MS = 6000;

export function mpesaMode(): "mock" | "sandbox" | "production" {
  const env = process.env.MPESA_ENV;
  return env === "production" || env === "sandbox" ? env : "mock";
}

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}

function base() {
  const mode = mpesaMode();
  return BASES[mode === "production" ? "production" : "sandbox"];
}

// Access tokens last ~1 hour. Cache per instance and refresh a minute early.
let cachedToken: { value: string; expires: number } | null = null;

async function getToken(): Promise<string> {
  if (cachedToken && cachedToken.expires > Date.now()) return cachedToken.value;

  const auth = Buffer.from(
    `${requireEnv("MPESA_CONSUMER_KEY")}:${requireEnv("MPESA_CONSUMER_SECRET")}`,
  ).toString("base64");

  const res = await fetch(`${base()}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${auth}` },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Daraja auth failed (${res.status})`);

  const data = (await res.json()) as { access_token: string; expires_in: string };
  cachedToken = {
    value: data.access_token,
    expires: Date.now() + (Number(data.expires_in) - 60) * 1000,
  };
  return cachedToken.value;
}

/** Daraja wants YYYYMMDDHHmmss in East Africa Time. */
function timestamp(): string {
  const eat = new Date(Date.now() + 3 * 60 * 60 * 1000);
  return eat.toISOString().replace(/\D/g, "").slice(0, 14);
}

function password(ts: string): string {
  return Buffer.from(`${requireEnv("MPESA_SHORTCODE")}${requireEnv("MPESA_PASSKEY")}${ts}`).toString("base64");
}

export async function stkPush(params: { phone: string; amount: number }): Promise<StkResult> {
  if (mpesaMode() === "mock") {
    return { checkoutRequestId: `mock-${Date.now()}` };
  }

  const token = await getToken();
  const ts = timestamp();
  const shortcode = requireEnv("MPESA_SHORTCODE");
  const callbackBase = requireEnv("MPESA_CALLBACK_URL");
  const secret = requireEnv("MPESA_CALLBACK_SECRET");
  const callback = `${callbackBase}${callbackBase.includes("?") ? "&" : "?"}secret=${encodeURIComponent(secret)}`;

  const res = await fetch(`${base()}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password(ts),
      Timestamp: ts,
      TransactionType: process.env.MPESA_TRANSACTION_TYPE || "CustomerPayBillOnline",
      Amount: params.amount,
      PartyA: params.phone,
      PartyB: process.env.MPESA_PARTY_B || shortcode,
      PhoneNumber: params.phone,
      CallBackURL: callback,
      AccountReference: "ABDN-Donate",
      TransactionDesc: "Donation",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });

  const data = (await res.json().catch(() => ({}))) as {
    ResponseCode?: string;
    CheckoutRequestID?: string;
    errorMessage?: string;
  };

  if (!res.ok || data.ResponseCode !== "0" || !data.CheckoutRequestID) {
    // Log detail server-side only; the donor sees a generic message.
    console.error("[give] STK push rejected", res.status, data.errorMessage ?? data.ResponseCode);
    throw new Error("STK push rejected");
  }
  return { checkoutRequestId: data.CheckoutRequestID };
}

const RESULT_MESSAGES: Record<string, string> = {
  "1": "Your M-Pesa balance is too low for this amount.",
  "1001": "Another M-Pesa transaction is already in progress on this number. Wait a moment and try again.",
  "1019": "The M-Pesa request expired. Please try again.",
  "1025": "We couldn't reach your phone. Please try again.",
  "1032": "You cancelled the request on your phone.",
  "1037": "The request timed out before a PIN was entered.",
  "2001": "The M-Pesa PIN was wrong. Please try again.",
};

export async function queryStatus(checkoutRequestId: string): Promise<StatusResult> {
  if (mpesaMode() === "mock") {
    const started = Number(checkoutRequestId.replace("mock-", ""));
    return Date.now() - started < MOCK_DELAY_MS
      ? { state: "pending", message: "Waiting for PIN" }
      : { state: "success", message: "Payment received (mock)" };
  }

  const token = await getToken();
  const ts = timestamp();
  const res = await fetch(`${base()}/mpesa/stkpushquery/v1/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      BusinessShortCode: requireEnv("MPESA_SHORTCODE"),
      Password: password(ts),
      Timestamp: ts,
      CheckoutRequestID: checkoutRequestId,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  const data = (await res.json().catch(() => ({}))) as {
    ResultCode?: string | number;
    ResultDesc?: string;
    errorCode?: string;
  };

  // While the donor is still entering a PIN, Daraja answers with this error instead of a result.
  if (data.errorCode === "500.001.1001") return { state: "pending", message: "Waiting for PIN" };
  if (!res.ok || data.ResultCode === undefined) throw new Error(`Daraja query failed (${res.status})`);

  const code = String(data.ResultCode);
  if (code === "0") return { state: "success", message: "Payment received" };
  return {
    state: "failed",
    message: RESULT_MESSAGES[code] ?? "The payment didn't go through. You haven't been charged.",
  };
}
