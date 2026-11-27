# ABDN–Kenya website

One-page Next.js site for the Afyatrial Blood Disorders Network – Kenya, with a donation price list and M-Pesa STK Push.

**Stack:** Next.js (App Router) · React · TypeScript · Tailwind CSS 3 · shadcn/ui (Radix) · Framer Motion · Zod · Safaricom Daraja

## Run it

```bash
npm install
cp .env.example .env.local     # leave MPESA_ENV=mock to preview the whole flow without Safaricom
npm run dev                    # http://localhost:3000
```

In `mock` mode the "Send M-Pesa prompt" button simulates a prompt and reports success after about 6 seconds.

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. In Vercel choose **Add New > Project**, import the repo, and keep the defaults (Framework: Next.js).
3. Add the variables from `.env.example` under **Settings > Environment Variables**.
4. Deploy. Then add the domain under **Settings > Domains** and update `NEXT_PUBLIC_SITE_URL` and `MPESA_CALLBACK_URL`.

## Going live with real M-Pesa

1. Create an app at developer.safaricom.co.ke and test with `MPESA_ENV=sandbox` (shortcode 174379, the public sandbox passkey).
2. Safaricom's go-live process needs the organisation's own Paybill or Till number. Once approved you get a production passkey.
3. Set `MPESA_ENV=production`, your shortcode, passkey, consumer key/secret, and `MPESA_TRANSACTION_TYPE` (`CustomerPayBillOnline` for a Paybill, `CustomerBuyGoodsOnline` for a Till, plus `MPESA_PARTY_B` for a Till).
4. Set `MPESA_CALLBACK_URL` to `https://<your-domain>/api/give/callback` and `MPESA_CALLBACK_SECRET` to a long random string (`openssl rand -hex 32`).

## How the payment flow works

1. The browser posts amount and phone to `/api/give/prompt`. The server validates, normalises the number, and calls Daraja's STK Push.
2. The donor's phone shows the M-Pesa PIN prompt. The page polls `/api/give/status`, which asks Daraja's query API for the result.
3. Safaricom also posts the final result to `/api/give/callback` (secret-protected). It currently logs receipt and amount only. Add a database write or an email to the treasurer there if you want a donation ledger.

**Security built in:** credentials stay server-side; inputs validated with Zod (KES 10 to 150,000); same-origin check on the POST; rate limiting; callback secret with constant-time compare; no phone numbers logged; security headers; API responses never cached. The in-memory rate limiter is per serverless instance, so add Upstash Ratelimit or Vercel WAF rules for stronger protection.

## Edit the content

Everything editable (copy, prices, counties, committee, FAQs, contacts) is in `src/lib/config.ts`.

Before launch, please confirm:
- The donation amounts and the one-line descriptions of what each tier supports. They are placeholders.
- The Facebook and Instagram links (copied from the PDF profile).
- That committee members are happy to be listed by name. Their personal phone numbers are deliberately not shown.

## Add more shadcn components

`components.json` is configured, so `npx shadcn@latest add dialog` (or any other component) works.
