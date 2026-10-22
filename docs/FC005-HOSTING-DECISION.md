# FC-005 hosting decision — October 22, 2026

**Preferred host: Netlify standard Free plan, for the employer-validation funnel only.** No account or live deployment was created as part of this decision. Confirm the current plan and applicable agreement when signing up.

## Decision evidence (provider sources)

| Option | Advertised starting cost | Commercial-use and engineering assessment | Decision |
| --- | ---: | --- | --- |
| Vercel Hobby | $0/mo | Explicitly **personal/noncommercial only** under §4 of Vercel's terms. FirstCert is a business lead funnel. | Reject |
| Vercel Pro | $20/mo platform fee, one deploying seat, $20 included usage credit; excess usage may be billed | Commercially permitted, native Next.js. | Safe fallback |
| Netlify Free | $0/mo, **300 credits/month hard limit** | Netlify support explicitly confirms standard Free supports commercial projects as long as hosting itself is not resold. Netlify's maintained OpenNext adapter fully supports Next.js App Router and server-side route handlers automatically. | **Preferred pilot** |
| Netlify Personal | $9/mo, 1,000 credits/month | Same framework support, greater credit headroom. | Upgrade if needed |
| Cloudflare Workers Free | $0/mo subject to limits | Cloudflare now recommends **vinext** for full-stack Next.js; vinext is beta and requires compatibility work. Cloudflare **Pages** is chiefly the static-export path for Next.js. | Fallback only after compatibility test |

### Source receipts

- [Vercel Terms of Service, §4 Hobby Plan](https://vercel.com/legal/terms): prohibits commercial Hobby use and reserves discretion to disable deployments.
- [Vercel Pro plan](https://vercel.com/docs/plans/pro-plan): $20/month platform fee and monthly usage credit; extra usage billed after included usage.
- [Netlify's support answer on commercial Free use](https://answers.netlify.com/t/can-we-use-netlify-free-plan-for-commercial-purposes/41545): confirmed by staff in 2021, 2023, 2024 and May 2025. Recheck plan/account terms at signup.
- [Netlify pricing](https://www.netlify.com/pricing/): standard Free $0/300 credits; Personal $9/1,000 credits.
- [Netlify Next.js framework guide](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/): automatic OpenNext adapter with full App Router and route-handler support.
- [Netlify Self-Serve Subscription Agreement](https://www.netlify.com/legal/self-serve-subscription-agreement/): Free is **not** an uptime guarantee and Netlify reserves discretionary suspension/removal; no false claims of zero operational risk.
- [Cloudflare Workers Next.js guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/): recommends vinext (beta) for full-stack Next.js.
- [Cloudflare Pages Next.js guide](https://developers.cloudflare.com/pages/framework-guides/nextjs/): directs server-rendered Next.js to Workers, Pages static-export use case.

## Why Netlify is the lowest-cost *compliant, low-rework* choice

The existing repo `Razzleberrytt/firstcert` uses **Next.js App Router**, a Node.js `POST /api/employer-interest` route handler, and server-side Airtable environment variables. Netlify says these features are supported **automatically via OpenNext**; there is no reason to migrate to vinext or split the backend into a separate service in advance.

Adapter support is a provider claim, **not verified FirstCert deployment evidence**. The one actual deployed build and Airtable write test will decide. If compatibility blocks the deployment, cap troubleshooting to a small, focused pass; do not turn hosting into another feature project. If it cannot be solved cheaply, use commercial Vercel Pro or reassess Netlify Personal, based on actual blocker and development hours.

Netlify's Free credits are a *hard limit*: the site can pause after exceeding 300 credits/month. This is an **availability risk**, even though there is no unplanned overage bill on the Free plan. Watch usage, and move to Personal ($9/month) if it approaches the limit.

## Owner action and deployment validation

1. Create a standard [Netlify](https://app.netlify.com/signup) account on its current Free plan. Connect GitHub and authorize the **private** `Razzleberrytt/firstcert` repository (prefer narrowly scoped repository permissions).
2. Import the existing Git repository and allow Netlify to detect Next.js. Use Node.js 22+ as required by the repo, and **do not** configure a static export. Record the generated `*.netlify.app` URL.
3. Build/deploy with `FIRSTCERT_FORM_ENABLED=false`, then check `/employers/`, `/employers/loi/`, `/privacy/`; ensure the research form is visibly disabled.
4. Supply server-only `AIRTABLE_PERSONAL_ACCESS_TOKEN` (scoped to this base with only `data.records:write`), `AIRTABLE_BASE_ID`, `AIRTABLE_TABLE_ID`, verified `FIRSTCERT_PRIVACY_CONTACT_EMAIL`. **Never** prefix secrets with `NEXT_PUBLIC_` or commit credentials.
5. Test `FIRSTCERT_FORM_ENABLED=true` only in a protected preview. Submit a **synthetic** form with 5 seats and two selected premium reasons. Confirm HTTP 201, a real saved Airtable record with matching fields, and an honest error on a failed write.
6. Remove the synthetic record. Check anti-abuse/rate-limiting, privacy notice and mobile UX; only then open the real employer form to the public.
7. Record tested URL, response/storage receipts, usage budget and production-go decision in the engineering ledger.

**Until step 6 succeeds:** no publicly functioning form, no verified end-to-end lead capture, and no real employer purchase or signed LOI is implied by this decision.

The 3 PM Central cutoff remains a **proposal**, not a guaranteed feature pending TABC written guidance and testing.
