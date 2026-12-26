# Om.ai Landing Page — Claude Code Instructions

## Project
Om.ai (Vedic astrology app) website, hosted via GitHub Pages on `omai.app` (custom domain). Two surfaces in one repo: (1) the static landing/SEO/marketing + legal pages, and (2) the **consumer web MVP** `ask.html` — an interactive single-file web app (chat + charts) that shares the app's Firebase account and backend. See the "Web Consumer MVP" section below.

## Workspace Context
This is part of a multi-project VS Code workspace (7 folders as of 2026-08-31 — the 5 below plus `om-ai-brand` (was om-ai-veo) and `email-sender`):
- **om-ai-landing-page** (this project) — Landing page website + consumer web MVP (`ask.html` on `omai.app`) → `/Users/kartikgrover/Documents/Projects/om-ai-landing-page`
- **om/om1** — React Native frontend (Expo) → `/Users/kartikgrover/Documents/Projects/om/om1`
- **om.ai-backend** — Node.js API server, Heroku-deployed → `/Users/kartikgrover/Documents/Projects/om.ai-backend`
- **om-ai-ops** — Firebase config, Firestore rules/indexes, Cloud Functions → `/Users/kartikgrover/Documents/Projects/om-ai-ops`
- **om-ai-pro** — Astrologer Pro console (B2B), static single-file site on Firebase Hosting → `pro.omai.app` → `/Users/kartikgrover/Documents/Projects/om-ai-pro`

## Skills & plugins to use
- **Building/reshaping any page UI** (index.html, the `ask.html` MVP, SEO/landing pages): use the **frontend-design** skill.
- **Any JS library / Razorpay web / Firebase web SDK**: pull current docs via **context7** (`mcp__plugin_context7_context7__*`).

## CRITICAL: Deployment Safety

**Push = deploy.** GitHub Pages serves directly from the repo, so any `git push` to the default branch goes live immediately — there is no staging step and no Action gate. This means **`git commit` + `git push` is a production deploy** and needs explicit user permission every time. Local edits and `git commit` (without push) are fine.

This site is live and serves:
- App Store / Play Store listing links
- Privacy policy, terms of service
- Delete account page
- SEO landing pages (horoscope, panchang, etc.)

## Key Pages
- `index.html` — Main landing page
- `ask.html` — **Consumer web MVP** (the interactive app on the web — see section below)
- `privacy-policy.html` — Privacy policy (linked from app stores)
- `delete-account.html` — Account deletion (required by app stores)
- `horoscope.html`, `panchang.html`, etc. — SEO content pages
- `blog/` — Blog posts
- `CNAME` — Custom domain config

## Web Consumer MVP (`ask.html`)
This repo also serves **the consumer web app** at `omai.app/ask.html` — a single-file interactive app (inline `<script type="module">`, no build) mirroring the mobile app's *paid* half.

- **Scope = chat + charts ONLY** (the astro-hub "Today" dashboard was built then removed 2026-06-23 — the SEO pages already cover the informational layer). Flow: onboarding → personal chat ↔ compatibility chat → Birth Chart (D1/D9 + dasha) → history → paywall.
- **Shares the app's account.** Same Firebase project (`omai-1ea53`) → same UID per provider; an app user signs in on web (Google/Apple/email-pass, plus India phone OTP over MSG91 since `4ad1108`, 2026-10-05) and inherits their chart/history/subscription. Firestore under `users/{uid}/`: `astroData/chart`+`d9_chart`, `metadata/dob` (read `coordinates || birthCoordinates`; write both + `birthTimezone`), `premium/subscription`, `questions/purchased.remaining`, `astro_sessions`+`astro_chats`. Birth time REQUIRED.
- **Backend = live Heroku server** over WebSocket. Types: `astro`, `compatibility` and `compatibilityQuestion` (each needs `threadId` or `conversationId`), and `generateChart` (needs only `dateOfBirth` + `coordinates` since backend v607). Web entitlement gate + Razorpay billing shipped to backend `main` in **v425**.
- **Billing = Razorpay:** ₹199/mo (`plan_T57Fhoh2RRjnX9`), ₹1,499/yr (`plan_T57FirTng7tqWC`), LIVE; backend `routes/web-payments.js`; enforces only when backend `ENTITLEMENT_GATE=enforce`.
- **Chart UI** ported from `../om-ai-pro/index.html` (canonical app-parity renderer) — copy from there when mirroring app UI.
- **Sanity-check JS:** extract the `<script type="module">` body, strip `import` lines, `node --check`.
- **Sibling B2B surface:** `../om-ai-pro` = astrologer Pro console (`pro.omai.app`), same backend, `audience:'pro'` brief. Don't confuse the two.

## Notes
- Static HTML/CSS/JS — no build system
- Hosted on GitHub Pages, which runs Jekyll over the repo (no `.nojekyll` since 2026-09-17). Pages have no front matter, so they're copied as-is; repo-only files must be listed under `exclude:` in `_config.yml` or they're published.
- **Bootstrap CSS is a purged subset**, `styles/bootstrap-subset.min.css`, loaded render-blocking (the async CDN copy caused 0.3–0.9 CLS as of 2026-09-17). A page that uses a Bootstrap class no other page uses needs a rebuild, then a `?v=` bump on its link: `curl -sL https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css -o /tmp/bootstrap-subset.min.css && npx purgecss@6 --config tools/purgecss.config.cjs --css /tmp/bootstrap-subset.min.css --output styles/`. Bootstrap JS is not loaded: `assets/js/nav.js` handles `data-bs-toggle="collapse"`/`"dropdown"` only, so any other Bootstrap JS component needs its own code.
- **Icons are Font Awesome Free 6.4.0 class names without Font Awesome.** Keep writing `<i class="fas fa-name">`, then run `node tools/build-icons.mjs`: it regenerates `styles/icons.min.css` (shapes as CSS masks, loaded async) and the sizing block between the `icons:start`/`icons:end` markers in both stylesheets, then bump both `?v=`. Class names built in JS must be added to its `FROM_JS` list. Pro-only icons render blank.
- **Font stacks carry metric-matched fallbacks** (`@font-face` at the top of `styles/styles.css`): write `'DM Serif Display', 'DM Serif Fallback', 'DM Serif Fallback Android', serif` and `'Source Sans 3', 'Source Sans Fallback', 'Source Sans Fallback Android', …` in new pages so the font swap doesn't reflow text.
- `styles/styles.min.css` is hand-synced with `styles/styles.css`; edit both.
- Do not modify `CNAME`, `app-ads.txt`, or `docs/` without permission

## Analytics & Ad Data Access
Canonical access details (GA4/BigQuery incl. `collected_traffic_source` gclid, Meta Ads, P&L) are in the backend's **`data-sources` skill** — read `../om.ai-backend/.claude/skills/data-sources/SKILL.md`; don't duplicate. Landing-page-only traffic: filter GA4 by `event_dimensions.hostname` or `traffic_source.source = 'website'` / `medium = 'landing'`.

## IMPORTANT: No Mention of Internal Tools/Vendors
- **NEVER mention Swiss Ephemeris** on any public-facing page (no license yet)
- **NEVER mention OpenAI** or any AI vendor/model names on public-facing pages
- Use generic terms like "AI-powered", "advanced calculations", "classical algorithms" instead
- This applies to landing pages, blog posts, meta tags, structured data, and any user-visible content

## FAQ Schema Sync
`index.html` has a JSON-LD `FAQPage` block at the top AND a visible FAQ section near the bottom. They must stay in sync — updating one without the other creates a mismatch Google Search Console flags. When adding / editing a Q&A, update both.

## SEO Context (Apr 2026 GSC snapshot)
Use these numbers to anchor SEO decisions rather than guessing:
- **Clicks: 11.7K (+43% YoY). Impressions: 333K (+59%).**
- Top pages: `/` (home) → `marriage-prediction.html` → `kundli.html` (+8,400% growth) → `ai-vedic-astrology.html` → `career-astrology.html`.
- Query clusters: `ai astrology` (5.2K), `ai kundali` (937), `free astrology chat` (915, **+445%** — fastest grower, "24/7" / "unlimited" phrasings), branded `om ai` (638), `ai astrology app` (150).
- Geo: 90% India, 2% US. 92% non-branded.
- Hindi queries appearing (`ऐ ज्योतिष`, `एआई कुंडली निःशुल्क`) — `/hi/` pages exist with `hreflang`.
- Topic landing pages that started at 0 clicks and are now top-5 (marriage-prediction, career-astrology) suggest the pattern works — worth building more (health-astrology, love-astrology, wealth-astrology). **Retracted 2026-10-26.**
- **2026-10-26 prune:** Google cut sitewide search ~85% from 10-19 (Bing flat, no manual action); generic content lost 95-99%, the kab tools about 60%. All of `blog/` and `zodiac/` plus 6 generic topic pages (business/career/health/love/wealth astrology, Lal Kitab) are now `noindex, follow`. Add tools, not generic articles. The scheduled publisher still ships indexable posts (2 drafts due 2027); decide before then.
- **2026-10-26 Batch 1 (890608a):** noindex on birth-chart, navamsa-chart, ai-vedic-astrology, rashifal-2026, hi/marriage-prediction, hi/career-astrology and ask.html. Store-rating JSON-LD removed (Google forbids aggregating store ratings); the visible 4.8 copy stays. Nav and footer point at the kab tools.
- **Tool pages (backend v772 routes):** free-kundli-online (en/hi) on `/api/public/kundli`; kundli-matching and hi/kundli-milan on `/api/public/kundli-milan`; sade-sati (en/hi), with a static 12-rashi table plus the kundli route. Varna rows show points only, never caste labels. A page whose tool needs a new backend route ships only after that route is live.
- **2026-10-28 round 3:** home and hi/ carry the free-kundli form (`assets/js/kundli-tool.js`, styles in `styles/kundli-tool.css`, `data-src` sets utm_content). The result's question box hands birth details and the question to ask.html through sessionStorage `omai-handoff`, never the URL; ask.html prefills and never auto-sends. Premium wording is "unlimited" everywhere (owner 2026-12-26): never write the 500-a-month soft cap in any user-facing copy. It read "up to 500 a month" from 10-28 (ask.html from 12-10) until then. The privacy policy's Aggregate Insights clause backs `what-people-ask-astrology-2026.html`.

## Doc Conventions (when creating a new doc)
- **Living reference** (updated over time): `docs/<kebab-name>.md`, following `docs/system-architecture.md`. `docs/archive/` and `docs/internal/` are gitignored, so they stay local.
- **Point-in-time snapshot** (frozen at write): `YYYY-MM-DD_TOPIC.md`. Don't edit after the date — write a new dated doc instead.
- **Stale docs**: `git mv` to an `archive/` folder (create if needed) with a one-liner explaining why. Don't delete.
- **Pricing decisions**: canonical in `om-ai-ops/docs/pricing/PRICING_TIMELINE.md` — reference, don't duplicate.

## Existing Analysis Docs
- `docs/system-architecture.md` — site and web-app architecture (living).
- `docs/internal/AUDIT_FINDINGS.md` — prior site audit; moved out of the public repo root and gitignored 2026-05-04 (`95729aa`), so it is local-only.


