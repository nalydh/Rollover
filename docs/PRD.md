# Rollover PRD: The Weekly Money Tool

> Imported from Confluence on 14 Dec 2026 (latest draft of
> https://starkandco.atlassian.net/wiki/spaces/SD/pages/491521). Confluence stays
> the source of truth; refresh this copy when the page changes. Dates in the
> decision log did not survive the export, so rows are newest first without dates.

**Owner:** Dylan · **Status:** DRAFT · Formerly the StuFin PRD ("The Weekly Money Ritual")

This page is the source of truth for what Rollover is and why. Design work happens on the Rollover canvas and in Figma; every decision made there is logged here (see the Decision log at the bottom).

## TL;DR

Rollover is a calm weekly money tool for students and young earners. Once a week you set aside a few minutes, type in your balances, and see three things: what changed, one insight worth reading, and your **net worth next to the cash you can actually use**. The point is to sleep better at night about money, then get on with your week.

**Tagline:** "Time for your money, once a week. Then get on with your week."

Three bets:

1. **One weekly check-in, balances only.** Every account's balance is saved each week, pre-filled from last time. Weeks with no pay still count. No bank connections and no transaction logging.
2. **Insight without effort.** Spending is worked out quietly from balance changes, so the user gets spend, savings rate, runway and cash you can use without extra typing. Users see the insight, never the formula.
3. **Grow with the user.** Casual pay flows into a Payroll account that pays a steady weekly amount; goals carry a forecast date; Resources teach good habits (pay yourself first, buffer, compounding, investing) as general information. When a real salary arrives, the same setup carries over.

**Platform:** web app first (sidebar layout). An iPhone app comes later; nothing is marketed as a mobile app yet.

## Product principles

| Principle | What it means in practice |
| --- | --- |
| Calm, never invasive | Dedicate a little time to your finances, then leave. No confronting copy, no preaching about automation, no guilt. Nudges are few and gentle. |
| Core loop first | Check in, interact with the insight, see net worth vs cash you can use. Everything else (lessons, collection, buddies) is a layer on top. |
| "Your future", never "future you" | Say "your future", "invested in your future", "your forecast". |
| Show value, not maths | Landing and in-app screens show example insights, lessons and goal forecasts. Equations stay internal. |
| General information, not advice | Education is factual and general (ASIC RG 244). No "you should", no product or fund picks, risks and costs beside benefits, sourced and dated figures, past-performance warnings. |
| Controlled look | Our own flat, geometric art: avatars, 12-icon set and streak flames. Limited choices so everything looks consistent across devices. |
| Not too Australia-specific | Habits and concepts are universal. AU admin (TFN, super, HECS) is an optional local notes pack. |
| Designed to bring people back | Every screen considers the psychology of returning: endowed progress, a visible next step, identity and collecting, rewards right after the check-in. Always calm, never compulsive: no countdowns, loot boxes or guilt, and nothing earned is taken away. *(The market restock countdown in the decision log is the one agreed exception.)* |

## Problem

The original StuFin app collected the wrong data at the wrong cadence, so its statistics described plans, not reality. What the code does today:

| Area | What happens now | Why it falls short |
| --- | --- | --- |
| Weekly split | You enter one income amount; it is split into needs, wants and savings and saved as an `IncomeEvent`. | It records what you planned to do with money, never what happened. |
| Weekly streak | Only rises when a split is logged, one per week. | A casual worker with no shift that week loses their streak for not getting paid. |
| Monthly check-in | Four steps update each account, then save a `NetWorthSnapshot`. | Only four totals survive; no per-account trend. |
| Cash accounts | `Account.balance` is overwritten in place. | No history, so no "where did my money go". |
| Investments | `InvestmentContribution` keeps dated balance and contribution. | The one place history exists; the pattern for every account. |
| Assets | Name, category, purchase price, market value, sold. | No quantity, condition, price history or fees. |
| Reminders | One weekly email. | Nothing at the moment people are most likely to act. |
| Brand and copy | StuFin name, mixed palettes and five fonts, weekly vs monthly wording inconsistent. | Being rebuilt as Rollover on one design system. |

The core tension: richer insight seems to need transaction data, but daily logging would break the low-effort weekly habit that is the product's whole point.

## Users and jobs to be done

One person moving through stages, plus a hobby alongside. Example personas used in designs: Sam (19, casual earner, main persona), Priya (22, graduating), Leo (20, collector).

| Who | Situation | Job to be done |
| --- | --- | --- |
| Casual earner | Student or part-timer; pay varies, some weeks zero; 2 to 4 bank apps. | "Tell me if I'm okay this week and how much I can spend, without tracking every coffee." |
| Graduating earner | First salaried job arriving or just started. | "Turn my scrappy habits into a real plan with bills, goals and investing, without starting over." |
| Salaried builder | Regular pay, growing investments. | "Show me my net worth climbing and keep me honest about lifestyle creep." |
| Collector (any stage) | Holds sealed product, cards or graded items. | "Know what my collection is worth, what I paid, and what I'd clear after fees." |

## Goals, non-goals and success metrics

### Goals

- A weekly check-in under 3 minutes for someone with 4 accounts.
- Real insight from balances alone: spend, savings rate, runway, cash you can use.
- Every week counts, paid or not, and a missed week never wipes progress.
- Setup to first check-in in under 5 minutes.
- A smooth path from casual income to a salary.
- Help users keep good habits (pay yourself first, buffer, investing) through general-information lessons.

### Non-goals

- Bank sync or open-banking aggregation. Typing balances is a short, deliberate moment for your money.
- Transaction categorisation or receipt scanning.
- Personal financial advice, product recommendations or fund picks.
- A native mobile app in the first release.

### Success metrics

| Metric | Definition | Target |
| --- | --- | --- |
| Weekly check-in rate | Share of active users who check in in a given week | 60% |
| Check-in time | Median time from opening to saving | Under 3 min |
| Time to first check-in | Median time from sign-up to first saved check-in | Under 5 min |
| 8-week retention | New users still checking in during week 8 | 35% |
| Insight reach | Users who interact with an insight within 14 days | 80% |
| Return after a miss | Users who miss a week and check in within the next 2 weeks | To baseline |
| Buffer health | Casual earners whose Payroll covers 4+ weeks of spend | Rising each quarter |

Targets are starting guesses to revisit after the first month of tracking.

## The core loop

1. **Check in** (weekly, on the day and time the user picked). Balances pre-filled, income (which can be $0), optional "anything unusual?" chips.
2. **Recap** appears the moment it saves: spend vs your average, money paid to your future, net worth change, streak flame.
3. **Insight of the week**: one plain-language finding the user can tap into, with a "Learn why" link to a related lesson.
4. **Net worth vs cash you can use**: the headline view. Cash you can use is shown in weeks of spend, so the user knows how long they're covered.

Monthly is a layer on top: Month in review plus the collectible appraisal pass.

## Setup wizard (onboarding)

Runs once after sign-up and ends at the first check-in. The sidebar shows a welcome message ("Welcome, \<first name\>"), not a pitch. Steps:

1. **About you:** first name and full birthday (day, month, year). Birthday gives exact age for forecasts, and enables birthday and Rollover-anniversary emails. No privacy note or compounding preview on this step.
2. **Avatar:** geometric style. Male or female; 7 skin tones; hair limited on purpose (male: buzz cut, side part, afro; female: long, short, bangs); 5 hair colours; blush on or off; accessory none, beanie or glasses. No facial hair. Shown on the user's Spark avatar card (level 1, 0 XP, "First check-in: +50 XP"), with a strip of the four frames and the level that unlocks each.
3. **Pay:** casual or salaried, and pay frequency.
4. **Accounts:** seeded with Everyday (needs), Savings (your future) and Spending (wants), each tagged. Accounts are where money sits; needs, wants and savings is the split. The last Savings account can't be deleted.
5. **Split:** needs, wants, savings preset.
6. **Check-in day and time.**
7. **Ready:** straight into the first check-in.

Birthday and anniversary marketing emails need a separate, unticked marketing opt-in (Spam Act 2003) with an unsubscribe link. Store date of birth under Privacy Act care: purpose stated, not shared, deletable.

## Insight without effort

Rollover collects three things a week and derives the rest. Users never see the formula; they see the insight.

- Each account's balance (pre-filled; most weeks only 2 or 3 change).
- Income this week, which may be $0.
- Optional chips: big purchase, gift, bill, moved money to investments, sold an item. No amounts.

**Internal derivation:** spent this week = income − Δ(cash + investments − debt) + market gains. Market gains come from the investment step (balance change minus contribution). Transfers between your own accounts cancel out.

| Insight | In words |
| --- | --- |
| Spend this week | Income minus the change in net cash position |
| Actual savings rate | (Income − spend) ÷ income, over 4 weeks, against the split preset |
| Cash you can use | Liquid cash (Everyday, Spending, Payroll), shown in weeks of average spend |
| Safe to spend | This week's wants allowance minus spend so far |
| Income volatility | Spread of weekly income over 12 weeks |
| Net worth velocity | Average monthly change, split into saving, market and collectibles |
| Unusual weeks | Spend over 1.5× the 8-week average, annotated by chips |

Spend is an estimate: refunds, cash and forgotten accounts distort it. Show the week's chips beside it and allow "skip from averages".

## Missed weeks

Balances are a snapshot, so one late check-in still measures everything that happened in the gap. The data stays meaningful without asking the user to reconstruct each week.

1. **One catch-up check-in covers the gap.** No back-filling week by week.
2. **Income for the gap is entered as one total.**
3. **Gap weeks are spread evenly**, shown striped in charts, and excluded from personal bests.
4. **Gap over 6 weeks with no income**: spend shows "not enough info" and is left out of averages.
5. **Streak:** 2-day grace, then an automatic freeze if one is available; otherwise the flame cools one level per missed week instead of resetting to zero.
6. **Nudges:** day 1 and day 3 after the missed day only. Copy is welcoming, never guilt.

## Motivation: why people come back

Every check-in ends with something earned, never a scolding.

- **Reward in under a second.** The recap shows the moment the check-in saves.
- **One insight at a time.**
- **Paying your future.** Savings show as money paid to your future, with a running total, not a percentage.
- **Progress over perfection.** Streaks bend rather than snap.

| Mechanic | What the user sees | Phase |
| --- | --- | --- |
| Your-week recap | Spend vs 8-week average, paid to your future, net worth change, streak flame | Now |
| Insight of the week | One rotating finding, tappable, with "Learn why" | Now |
| Streak flame | 10 flame levels at 1, 2, 3, 4, 6, 8, 12, 20, 26 and 52 weeks; classic flame, flicker speeds up with level | Now |
| Avatar card | Your avatar on a collectible card: member number (sign-up order), name, level and XP bar, and the streak flame. Each level up earns 3 gold coins (plus 3 every 5 weeks of streak). Coins are spent in **Rewards** (styled as the Rollover Market) on frames (Spark free; Glow 6, Coral and Amber 8, Blaze 12, Night 15, each with a minimum level), card backgrounds (4–5), avatar extras such as bold hair colours (5–6), or Ask Rollover questions (1 each). Legend is earned at level 15 and never sold. Cosmetics are earn-only; only Ask Rollover questions can be topped up with a paid pack. No loot boxes or timers. Purchases and XP never go down. | Now |
| Your forecast | Running total paid to your future and when you'll reach a goal at your pace | Now |
| Goals with forecast dates | Pick a goal (buffer, trip, first $10k invested, house deposit) and a weekly amount; see the date | Next |
| Year in dots | 52-dot grid shaded by savings rate | Next |
| Personal bests | Lowest spend, best savings week, longest streak, highest net worth | Next |
| Month in review | Monthly recap, a win, a regret, one focus; optional next-step suggestion | Next |
| Buddies | Opt-in; buddies see streaks and milestones, never amounts | Next |
| Birthday and anniversary moments | A small celebration in-app; email only with marketing opt-in | Next |
| Opt-in challenges | 4-week challenges checked at each check-in | Later |

### Ask Rollover (AI questions about your own data)

- Answers come only from the user's own history, with the figures used shown underneath. No advice.
- Each question costs one gold coin, earned from levels and streaks (backend grants 3 ai\_tokens every 5 weeks; shown to users as coins) and topped up with a small paid pack. *(See the decision log: questions are now proposed as tickets bought with coins.)*
- Send summarised figures, not raw account names.
- Ship once there are 8+ weeks of history.

## Levels and XP

XP rewards good money habits, never amounts saved or daily opens. XP never goes down; a catch-up check-in after a gap earns full XP. Member numbers follow sign-up order (not the user's ID).

| Action | XP | Limit |
| --- | --- | --- |
| Weekly check-in | +50 | Includes a catch-up check-in |
| Check in on your chosen day | +10 | Weekly |
| Open the insight of the week | +10 | Weekly |
| Finish a lesson | +100 | Once per lesson |
| Month in review | +75 | Monthly |
| Set a goal | +25 | Up to 3 goals |
| Reach a goal | +250 | Once per goal |
| Monthly appraisal pass | +25 | Collectors only |
| A buddy joins | +50 | Up to 5 buddies |

Level curve: each level needs 50 XP more than the last (XP to reach level L = 25·L·(L−1) + 50·(L−1)). Level 2 at 100, 4 at 450, 8 at 1,750, 15 at 5,950, 20 at 10,450. A steady user reaches about level 15 in a year. Values are starting points to tune with real data.

## Goals and your forecast

Replaces the old "future-you fund". The user picks a goal and a weekly amount and sees a forecast date. Forecasts count contributions only and leave out market growth, and say so. Milestones use actual pace from check-ins once there is history.

## Resources and lessons (First Moves)

Lessons live in Resources as short interactive pop-ups. They don't drive the app; the insight of the week links to one with "Learn why", and Month in review can suggest one.

1. Pay yourself first
2. Build a buffer
3. How compounding works (and how debt compounds against you)
4. Time in the market
5. Investing on autopilot
6. What an ETF is

Each lesson ties back to the user's own data where it can (e.g. buffer in weeks of spend). ETF content is information only: benefits beside risks and costs, sourced and dated historical data, a past-performance warning, no "you should", no fund picks. Every lesson carries "General information, not personal advice".

## From irregular pay to a salary (Payroll)

- The user nominates one account as their Payroll; casual pay lands there.
- Each check-in suggests this week's pay to yourself ("your steady pay"): default 80% of 12-week average income, lowered if your Payroll would drop below 2 weeks of spend. Editable.
- **Pay your future first:** savings come off the steady amount first, then needs; wants is what's left.

Stages: **Observe** (4 check-ins) → **Pay yourself** (Payroll covers 4 weeks) → **Salary-ready** (8 weeks, volatility falling) → **Graduate** (first payslip: Payroll becomes an emergency fund, check-in moves to the day after payday, bills go monthly, and the user chooses how much of the pay rise to lock into savings, default 50%). The check-in, split, streak and history carry through every stage.

## Collectibles

A mini portfolio, revalued monthly, never weekly. Add to Asset: quantity, condition (sealed, opened, graded, raw), grade and grader, collection and set, item ID, all-in cost, storage location, photo, price source and date, sale fees. New tables: `AssetValuation` (price history) and optional `AssetLot`. Views: collection summary, item page with "if I sold today", monthly appraisal pass (stalest, most valuable first), sold log. Valuations stay manual with a source link.

## Visual identity

- Rollover design system: lime, lavender, coral and amber on ink and off-white.
- Fonts: Space Grotesk (display), Inter (body), Space Mono (figures).
- Own art in one flat geometric style: no outlines, pill shapes. Avatars, streak flames and a 12-icon set (wave, check-in, insight, net worth, cash, savings, payday, buddies, lesson, birthday, milestone, settings), plus the gold coin. No emoji in the product, for consistency across devices.
- Landing page shows value: example insights, an interactive lessons preview and a goal forecast. Disclaimer: general information, not personal advice.

## Gaps and proposed features

| # | Gap | Proposal | Effort | Phase |
| --- | --- | --- | --- | --- |
| 1 | Balances overwritten | `AccountBalance` history table (account, week, balance), backfilled | S | Now |
| 2 | Two rituals with different data | One weekly check-in; monthly becomes Month in review plus appraisals | M | Now |
| 3 | No-pay weeks break the streak | Streak counts check-ins; $0 is valid | S | Now |
| 4 | Re-typing balances is tedious | Pre-fill, "no change", accounts in bank-app order | M | Now |
| 5 | Analytics show plans, not reality | Spend inference and insight set incl. cash you can use | M | Now |
| 6 | Nothing rewards checking in | Your-week recap with streak flame | S | Now |
| 7 | Slow, unclear first run | 7-step setup wizard ending in the first check-in | M | Now |
| 8 | StuFin look and copy | Rebuild front end on the Rollover design system | L | Now |
| 9 | Missing weeks breaks data and streaks | Catch-up check-in, gap spreading, flame cooling, grace and freeze | M | Next |
| 10 | Odd weeks skew averages | Context chips and "skip from averages" | S | Next |
| 11 | Email is the only nudge | Web push at the user's chosen time, calendar invite option | M | Next |
| 12 | Irregular pay has no smoothing | Payroll and weekly pay-yourself amount | M | Next |
| 13 | No way to plan towards something | Goals with forecast dates | S | Next |
| 14 | No financial education | Resources: six interactive lessons, general information only | M | Next |
| 15 | Bills invisible until they hit | Upcoming bills and sinking funds from `BudgetItem` | M | Next |
| 16 | Collectibles are a flat list | Collection inventory | L | Next |
| 17 | No long-horizon payoff | Monthly and yearly wrapped; Ask Rollover | M | Later |
| 18 | No way in or out | CSV import and export | S | Later |

## Release plan

- **Now: the weekly core, as a web app.** Rollover front end on the design system; setup wizard; balance history; weekly check-in; spend inference and cash you can use; recap, insight of the week, streak flame, your forecast.
- *Gate:* median check-in under 3 minutes, first check-in under 5, 50% checking in weekly.
- **Next: smooth and grow.** Missed-week handling, chips, push reminders, Payroll, goals with forecasts, Resources lessons, bills, collection inventory, buddies, Month in review.
- *Gate:* testers trust the spend estimate.
- **Later: the payoff.** Wrapped, Ask Rollover, CSV import and export, challenges, then the iPhone app.

## Risks

| Risk | Mitigation |
| --- | --- |
| Spend estimate wrong (refunds, cash, forgotten account) | Show as estimate with chips, "skip from averages", flag accounts not updated in 3+ weeks |
| Missed weeks make data meaningless | Catch-up check-in rules above; "not enough info" rather than a wrong number |
| Lessons read as financial advice | General information only, sourced and dated, risks beside benefits, no picks, disclaimer on every lesson |
| Birthday collection and marketing emails | Separate opt-in, unsubscribe, stated purpose, deletable |
| Merging split and check-in breaks history | Keep `IncomeEvent` and `NetWorthSnapshot`; derive monthly snapshots from weekly balances |
| Collectible values go stale | Show valuation age; mark 90+ days as stale |

## Still open

- [ ] Review the missed-week thresholds (2-day grace, 6-week cut-off, flame cooling).
- [ ] Price of a paid Ask Rollover coin pack, and how many free coins a streak earns.
- [ ] We need to run optimisation that maximises the user's understanding of the AI function but also, at the same time, drive continued usage to collect the free tokens.
- [ ] A buddy is invited via username, with an entire social network.
- [ ] We also need to explore the app's ability to carry information about good financial habits (partly answered by Resources lessons).
- [ ] Terms and Privacy pages: brand name now says Rollover in code, but the legal wording, domain and support email still need Dylan's review.

## Decision log

Newest first.

| Decision |
| --- |
| Rollover Market: level-ups pay gold coins (shown as a number plus the Rollover coin icon, never the word "coins"; the coin is plain, no stamped logo). Previews match what you buy, you can try things on before buying, and a weekly stall rotates with your own check-in (items come back). Browsing is one continuous scroll: This week, Frames, Backgrounds, Avatar extras, then the Question stall, with your card staying in view. |
| Market split into two stalls (proposed, awaiting Dylan's review): Stall 1 "Ask Rollover" (answers about your own numbers, 1 coin a question, example questions shown) at the top, then Stall 2 "Looks for your card" (cosmetics). Reason: the useful tool leads so coins read as worth something beyond cosmetics; looks stay the browse. |
| Dylan: the market shows a big restock countdown (days, hours, minutes, seconds) as a full-width plain black banner, left to right, no dot pattern. This replaces the earlier "no countdown" rule. Restock is set to the user's own check-in time so the countdown also points at the check-in. Items still come back later. |
| Ask Rollover is sold as question tickets (Dylan's idea; proposed design): 1 ticket = 1 free-form question up to 280 characters, never expires, used any time on Ask Rollover. Packs: 1 for 1 coin, 3 for 3, 5 for 4. The stall shows the tickets you hold. Named "tickets" rather than "tokens" so they aren't confused with gold coins. |
| PRD rewritten for Rollover; Figma file of the 11 key journeys created. Pay Pot renamed Payroll (the weekly amount it pays is "your steady pay"). Engagement psychology is a standing design principle; collectible avatar cards with levels and XP; level-ups earn coins to spend in a Rewards market. |
| Terminology: "your future" and "your forecast". Landing shows insights, lessons preview and goal forecast. Missed-week flow proposed. |
| Birthday instead of age; own 12-icon set; setup sidebar is a welcome message; compounding preview and privacy note removed from step 1. |
| Avatar direction A (geometric), limited hair, no facial hair, blush and accessories. |
| Rollover name and rebuild; core loop; web first; Resources lessons; ETF information; tagline; streak flames; setup wizard. |

## Links

- [Rollover page designs (canvas)](https://claude.ai/artifact/SGSR8Ca5syoND59JgEJKrL)
- [Rollover design system](https://claude.ai/artifact/VwLJrmZyCSSg92H2TSsmxx)
- [Key journeys walkthrough](https://claude.ai/artifact/DitAoHPiZyomexqtrCQpqp)
- [Figma: key journeys](https://www.figma.com/design/PVl5glleaPiPiJRBhrvsAX)
- [First Moves lessons spec](https://claude.ai/artifact/FryqG1TDjNtLpAnaVNyJCG)
- [Marketing basics plan](https://claude.ai/artifact/Fp1enczcBiXwq3f58pxET5)
