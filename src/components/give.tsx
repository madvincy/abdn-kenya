"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Loader2, Lock, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { tiers } from "@/lib/config";
import { maskPhone, normalizeKenyanPhone } from "@/lib/phone";
import { cn, formatKES } from "@/lib/utils";

type Phase =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "waiting"; id: string; masked: string; amount: number }
  | { kind: "success"; amount: number; name: string }
  | { kind: "failed"; message: string };

const MIN = 10;
const MAX = 150_000;
const POLL_EVERY_MS = 4000;
const MAX_POLLS = 25; // about 100 seconds, just over the time M-Pesa keeps a prompt alive

export function Give() {
  const [selected, setSelected] = useState<number | "custom">(tiers[1].amount);
  const [custom, setCustom] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const customRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();

  const amount = selected === "custom" ? Number.parseInt(custom, 10) || 0 : selected;
  const amountOk = Number.isInteger(amount) && amount >= MIN && amount <= MAX;

  // Poll payment status while waiting for the donor to enter their PIN.
  useEffect(() => {
    if (phase.kind !== "waiting") return;
    const { id, amount: paid } = phase;
    let polls = 0;
    let stopped = false;

    const timer = setInterval(async () => {
      polls += 1;
      try {
        const res = await fetch(`/api/give/status?id=${encodeURIComponent(id)}`, { cache: "no-store" });
        const data = (await res.json()) as { state?: string; message?: string };
        if (stopped) return;
        if (data.state === "success") {
          clearInterval(timer);
          setPhase({ kind: "success", amount: paid, name: name.trim() });
          return;
        }
        if (data.state === "failed") {
          clearInterval(timer);
          setPhase({ kind: "failed", message: data.message ?? "The payment didn't go through." });
          return;
        }
      } catch {
        /* network blip: keep waiting until the poll limit */
      }
      if (polls >= MAX_POLLS && !stopped) {
        clearInterval(timer);
        setPhase({
          kind: "failed",
          message:
            "We didn't get a confirmation in time. If M-Pesa charged you, call 0724 436 348 with your M-Pesa message. Otherwise, try again.",
        });
      }
    }, POLL_EVERY_MS);

    return () => {
      stopped = true;
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase.kind === "waiting" ? phase.id : null]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!amountOk) {
      setError(`Enter an amount between ${formatKES(MIN)} and ${formatKES(MAX)}.`);
      return;
    }
    const normalized = normalizeKenyanPhone(phone);
    if (!normalized) {
      setError("Enter a valid Safaricom number, like 0712 345 678.");
      return;
    }

    setPhase({ kind: "sending" });
    try {
      const res = await fetch("/api/give/prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, phone: normalized, name: name.trim() || undefined }),
      });
      const data = (await res.json()) as { checkoutRequestId?: string; error?: string };
      if (!res.ok || !data.checkoutRequestId) {
        setPhase({ kind: "idle" });
        setError(data.error ?? "We couldn't send the M-Pesa prompt. Please try again.");
        return;
      }
      setPhase({ kind: "waiting", id: data.checkoutRequestId, masked: maskPhone(normalized), amount });
    } catch {
      setPhase({ kind: "idle" });
      setError("No connection. Check your internet and try again.");
    }
  }

  const panelMotion = {
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    transition: { duration: 0.22 },
  };

  return (
    <section id="give" className="bg-secondary/60 py-24 md:py-32">
      <div className="container">
        <div className="max-w-[40rem]">
          <h2 className="text-4xl font-extrabold leading-[1.02] tracking-tight md:text-5xl">Give to ABDN–Kenya</h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Choose an amount or enter your own. You will get an M-Pesa prompt on your phone and finish with your PIN.
          </p>
        </div>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          {/* Price list */}
          <fieldset>
            <legend className="sr-only">Choose a donation amount</legend>
            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {tiers.map((t) => {
                const active = selected === t.amount;
                return (
                  <label
                    key={t.amount}
                    className="relative block cursor-pointer focus-within:z-10 focus-within:ring-2 focus-within:ring-inset focus-within:ring-ring"
                  >
                    <input
                      type="radio"
                      name="tier"
                      className="peer sr-only"
                      checked={active}
                      onChange={() => setSelected(t.amount)}
                    />
                    {active && (
                      <motion.span
                        layoutId="tier-active"
                        className="absolute inset-0 bg-plasma"
                        transition={{ type: "spring", stiffness: 420, damping: 38 }}
                      />
                    )}
                    {active && <span className="absolute inset-y-0 left-0 w-1 bg-blood" />}
                    <span className="relative grid gap-1 px-5 py-5 sm:grid-cols-[9.5rem_1fr] sm:items-center sm:gap-6 sm:px-7">
                      <span className="font-display text-2xl font-extrabold tracking-tight tabular-nums">
                        {formatKES(t.amount)}
                      </span>
                      <span>
                        <span className="block font-bold">{t.name}</span>
                        <span className="block text-sm text-muted-foreground">{t.body}</span>
                      </span>
                    </span>
                  </label>
                );
              })}

              <label className="relative block cursor-pointer focus-within:z-10 focus-within:ring-2 focus-within:ring-inset focus-within:ring-ring">
                <input
                  type="radio"
                  name="tier"
                  className="peer sr-only"
                  checked={selected === "custom"}
                  onChange={() => {
                    setSelected("custom");
                    customRef.current?.focus();
                  }}
                />
                {selected === "custom" && (
                  <motion.span
                    layoutId="tier-active"
                    className="absolute inset-0 bg-plasma"
                    transition={{ type: "spring", stiffness: 420, damping: 38 }}
                  />
                )}
                {selected === "custom" && <span className="absolute inset-y-0 left-0 w-1 bg-blood" />}
                <span className="relative grid gap-2 px-5 py-5 sm:grid-cols-[9.5rem_1fr] sm:items-center sm:gap-6 sm:px-7">
                  <span className="font-display text-2xl font-extrabold tracking-tight">Your amount</span>
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-muted-foreground">KES</span>
                    <Input
                      ref={customRef}
                      inputMode="numeric"
                      pattern="[0-9]*"
                      placeholder="e.g. 750"
                      aria-label="Custom amount in Kenyan shillings"
                      value={custom}
                      onFocus={() => setSelected("custom")}
                      onChange={(e) => {
                        setSelected("custom");
                        setCustom(e.target.value.replace(/\D/g, "").slice(0, 6));
                      }}
                      className="max-w-[10rem]"
                    />
                  </span>
                </span>
              </label>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Amounts from {formatKES(MIN)} to {formatKES(MAX)}, the M-Pesa limit for a single payment.
            </p>
          </fieldset>

          {/* Payment panel */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8 lg:sticky lg:top-24" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {(phase.kind === "idle" || phase.kind === "sending") && (
                <motion.form key="form" onSubmit={onSubmit} noValidate {...panelMotion} className="space-y-5">
                  <div className="flex items-baseline justify-between border-b border-border pb-4">
                    <span className="text-sm font-medium text-muted-foreground">Your gift</span>
                    <span className="font-display text-3xl font-extrabold tabular-nums">
                      {amountOk ? formatKES(amount) : "KES –"}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">M-Pesa phone number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="0712 345 678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      aria-invalid={error?.includes("number") || undefined}
                      aria-describedby={error ? "give-error" : undefined}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Your name <span className="font-normal text-muted-foreground">(optional)</span>
                    </Label>
                    <Input
                      id="name"
                      autoComplete="name"
                      placeholder="So we can thank you"
                      maxLength={60}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  {error && (
                    <p id="give-error" role="alert" className="flex items-start gap-2 text-sm font-medium text-destructive">
                      <AlertCircle className="mt-0.5 size-4 shrink-0" />
                      {error}
                    </p>
                  )}

                  <Button type="submit" variant="mpesa" size="lg" className="w-full" disabled={phase.kind === "sending"}>
                    {phase.kind === "sending" ? (
                      <>
                        <Loader2 className="animate-spin" /> Sending prompt
                      </>
                    ) : (
                      <>Send M-Pesa prompt{amountOk ? ` for ${formatKES(amount)}` : ""}</>
                    )}
                  </Button>

                  <p className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Lock className="mt-0.5 size-4 shrink-0" />
                    Paid through Safaricom M-Pesa. You approve with your own PIN, and this site never sees it.
                  </p>
                </motion.form>
              )}

              {phase.kind === "waiting" && (
                <motion.div key="waiting" {...panelMotion} className="py-4 text-center">
                  <div className="relative mx-auto mb-6 flex size-20 items-center justify-center">
                    {!reduce && (
                      <motion.span
                        className="absolute inset-0 rounded-full bg-mpesa/25"
                        animate={{ scale: [1, 1.5], opacity: [0.7, 0] }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                      />
                    )}
                    <span className="relative flex size-16 items-center justify-center rounded-full bg-mpesa text-white">
                      <Smartphone className="size-7" />
                    </span>
                  </div>
                  <h3 className="text-2xl font-extrabold tracking-tight">Check your phone</h3>
                  <p className="mx-auto mt-2 max-w-[22rem] text-muted-foreground">
                    We sent an M-Pesa prompt for <strong className="text-foreground">{formatKES(phase.amount)}</strong> to{" "}
                    {phase.masked}. Enter your M-Pesa PIN to finish.
                  </p>
                  <Button variant="ghost" className="mt-6" onClick={() => setPhase({ kind: "idle" })}>
                    Cancel and go back
                  </Button>
                </motion.div>
              )}

              {phase.kind === "success" && (
                <motion.div key="success" {...panelMotion} className="py-4 text-center">
                  <svg viewBox="0 0 64 64" className="mx-auto mb-6 size-20" aria-hidden="true">
                    <motion.circle
                      cx="32"
                      cy="32"
                      r="29"
                      fill="hsl(var(--mpesa))"
                      initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      style={{ transformOrigin: "32px 32px" }}
                    />
                    <motion.path
                      d="M19 33l9 9 17-19"
                      fill="none"
                      stroke="white"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={reduce ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 0.15, duration: 0.4, ease: "easeOut" }}
                    />
                  </svg>
                  <h3 className="text-2xl font-extrabold tracking-tight">
                    Thank you{phase.name ? `, ${phase.name.split(" ")[0]}` : ""}
                  </h3>
                  <p className="mx-auto mt-2 max-w-[22rem] text-muted-foreground">
                    We received your gift of <strong className="text-foreground">{formatKES(phase.amount)}</strong>.
                    M-Pesa will send you a confirmation SMS.
                  </p>
                  <Button variant="outline" className="mt-6" onClick={() => setPhase({ kind: "idle" })}>
                    Give again
                  </Button>
                </motion.div>
              )}

              {phase.kind === "failed" && (
                <motion.div key="failed" {...panelMotion} className="py-4 text-center">
                  <span className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-accent text-destructive">
                    <AlertCircle className="size-8" />
                  </span>
                  <h3 className="text-2xl font-extrabold tracking-tight">Payment not completed</h3>
                  <p role="alert" className="mx-auto mt-2 max-w-[24rem] text-muted-foreground">
                    {phase.message}
                  </p>
                  <Button variant="default" className="mt-6" onClick={() => setPhase({ kind: "idle" })}>
                    Try again
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
