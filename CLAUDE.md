# Rollover: working instructions

Rollover (formerly StuFin / Studult Finance) is a calm weekly money tool for
students and young earners. Read [docs/PRD.md](docs/PRD.md) before any product
work; the Confluence page it was imported from is the source of truth, and new
design decisions go in its decision log.

**Tagline:** "Time for your money, once a week. Then get on with your week."

## Product principles (apply to every change)

1. **The weekly ritual is primary.** One weekly check-in of balances (pre-filled,
   $0 income is valid) is the core loop: check in, recap, insight of the week,
   net worth vs cash you can use. Monthly is a layer on top (Month in review,
   collectible appraisals). Never add daily logging, transaction entry or bank sync.
2. **Calm and non-invasive.** Few, gentle nudges. No guilt, no confronting copy,
   no preaching about automation. A missed week cools the streak flame; it never
   wipes progress. Nothing earned is ever taken away.
3. **Web first, then iPhone.** Build the web app (sidebar layout) first. Don't
   market or label anything as a mobile app yet, but keep layouts working at
   phone width so the iPhone app can follow.
4. **Engagement psychology, collectible progression.** Every screen considers why
   people come back: endowed progress (a real Spark card on day one), a visible
   next step (XP bar), identity and collecting (avatar card, frames, backgrounds),
   reward within a second of saving a check-in. Always calm, never compulsive:
   no loot boxes, no paid cosmetics. The market restock countdown is the one
   agreed timer (see the PRD decision log).
5. **Show value, not maths.** Users see insights, never formulas.
6. **General information, not advice** (ASIC RG 244). No "you should", no product
   or fund picks; every lesson carries "General information, not personal advice".
7. **Not too Australia-specific.** AU admin (TFN, super, HECS) is an optional notes pack.

## Vocabulary

| Use | Not |
| --- | --- |
| Rollover | StuFin, Studult Finance |
| Payroll (the nominated account casual pay lands in) | Pay Pot |
| your steady pay (the weekly amount Payroll pays you) | allowance, salary (until they graduate) |
| gold coins, shown as a number + the coin icon (`/brand/rollover-coin.png`), never the word "coins" in UI | tokens, points |
| question tickets (Ask Rollover; 1 ticket = 1 question, 280 chars) | AI tokens, credits |
| your future, your forecast | future you, future-you fund |
| check-in (weekly) | split, ritual (as a feature name) |
| Rewards / the Rollover Market | shop, store |

Note: the backend still has `ai_tokens`; it is shown to users as coins/tickets.

## Brand and design system

- Tokens and brand book: [docs/design/system/](docs/design/system/) (exported from the
  [Rollover design system](https://claude.ai/artifact/VwLJrmZyCSSg92H2TSsmxx)).
- Colours: lime `#d4f36b`, lavender `#b8b0f4`, coral `#ff6467`, amber on ink `#161616`,
  night `#1c1c1c` and canvas `#ebebe7`. Lime is a fill only, never text on white.
- Fonts: Space Grotesk (display, numbers), Inter (body), Space Mono (exact figures).
- Shapes: pills for every control, 28px card radius, flat cards (no shadows).
- Own flat geometric art only: avatars, streak flames and the 12-icon set plus the
  gold coin. **No emoji in the product.**
- Logo files: `frontend/public/brand/` (`rollover-logo.svg`, `rollover-logo-reverse.svg`,
  `rollover-icon.svg`/`.png`, `rollover-coin.png`). The favicon is `frontend/app/icon.png`.
- Visual references (icons, coin, avatar cards, market): [docs/design/references/](docs/design/references/).
- Screens: [page designs canvas](https://claude.ai/artifact/SGSR8Ca5syoND59JgEJKrL) and the
  [Figma key journeys](https://www.figma.com/design/PVl5glleaPiPiJRBhrvsAX).

## Codebase

- `frontend/`: Next.js on Vercel. `backend/`: FastAPI + SQLModel on DigitalOcean
  App Platform. See [README.md](README.md) for local setup and migrations.
- Schema changes need a `backend/migrations/*.sql` file (`IF NOT EXISTS`); `create_all` never alters tables.
- Keep `IncomeEvent` and `NetWorthSnapshot` while moving to weekly `AccountBalance`
  history; derive monthly snapshots from weekly balances.
- Format money with the `money()` helper; never hand-build currency strings.
- The weekly check-in lives in `backend/app/routers/checkins.py`; its pure logic (week
  window, streak, inferred spend, insight of the week) is in `backend/app/checkin_logic.py`
  with tests in `backend/tests/`. Spend is never entered, only inferred from balances.
- Backlog: [docs/jira/rollover-backlog.csv](docs/jira/rollover-backlog.csv).

## Known leftovers from the StuFin era

- Production domain `stufin.starkandco.site`, CORS origins, `APP_URL` defaults and the
  `stufinsupport@gmail.com` support address are still live infrastructure; change them
  only when the new domain and inbox exist.
- Terms and Privacy now say Rollover, but the legal wording needs Dylan's review.
- The UI still uses the old StuFin look (emerald, zinc, Poppins/Geist); phase 1 rebuilds
  it on the Rollover design system.
