/**
 * Turns the ways Kenyans type a Safaricom number into the 2547XXXXXXXX / 2541XXXXXXXX
 * format Daraja expects. Returns null when the input isn't a valid mobile number.
 */
export function normalizeKenyanPhone(input: string): string | null {
  const cleaned = input.replace(/[\s\-().]/g, "").replace(/^\+/, "");
  const match = /^(?:254|0)?([17]\d{8})$/.exec(cleaned);
  return match ? `254${match[1]}` : null;
}

/** 254712345678 -> 0712 *** 678, for showing back to the donor without exposing the full number. */
export function maskPhone(normalized: string): string {
  const local = `0${normalized.slice(3)}`;
  return `${local.slice(0, 4)} *** ${local.slice(-3)}`;
}
