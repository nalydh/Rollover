"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Check } from "lucide-react";
import { Wordmark } from "@/components/ui/wordmark";
import { cn } from "@/lib/utils";

/*
Rollover landing page, built from the "Rollover Website" design canvas.
Every figure on this page is example data and is labelled as such.
*/

/* ── Formatting ── */
const aud = (v: number) =>
  (v < 0 ? "−$" : "$") + Math.abs(Math.round(v)).toLocaleString("en-AU");

/* ── Shared pieces ── */
const SECTION = "mx-auto max-w-[1200px] px-6 pb-24";
const H2 = "m-0 font-display text-[clamp(32px,4vw,48px)] font-bold leading-[1.05] tracking-[-0.03em]";
const CARD = "rounded-card bg-surface p-6";
const NIGHT_CARD = "ground-night rounded-card bg-night p-6 text-on-night";

function Eyebrow({ children, onNight = false }: { children: ReactNode; onNight?: boolean }) {
  return (
    <p
      className={cn(
        "m-0 text-caption font-semibold uppercase tracking-[0.06em]",
        onNight ? "text-lime" : "text-ink-muted"
      )}
    >
      {children}
    </p>
  );
}

function SectionIntro({
  eyebrow,
  title,
  body,
  id,
  wide = false,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  body?: ReactNode;
  id: string;
  wide?: boolean;
}) {
  return (
    <div className={cn("flex flex-col gap-2", wide ? "max-w-[680px]" : "max-w-[640px]")}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 id={id} className={H2}>
        {title}
      </h2>
      {body && <p className="m-0 text-body text-ink-muted">{body}</p>}
    </div>
  );
}

const pillLink =
  "inline-flex items-center justify-center rounded-full font-display font-medium no-underline transition-colors";

/* ── Header ── */
function Header({ signedIn }: { signedIn: boolean }) {
  const links = [
    ["#how", "How it works"],
    ["#insights", "Insights"],
    ["#paypot", "Pay yourself"],
    ["#collectibles", "Collectibles"],
    ["#faq", "FAQ"],
  ];
  return (
    <header className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-5 py-5 sm:px-6">
      <Link href="/" aria-label="Rollover home" className="flex">
        <Wordmark className="text-[30px]" />
      </Link>
      <nav aria-label="Main" className="hidden flex-wrap gap-1 font-display font-medium lg:flex">
        {links.map(([href, label]) => (
          <a key={href} href={href} className="rounded-full px-3.5 py-2.5 text-ink no-underline hover:bg-surface-sunken">
            {label}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        {signedIn ? (
          <Link href="/dashboard" className={cn(pillLink, "bg-action px-[22px] py-3 text-on-action hover:bg-action-hover")}>
            Open dashboard
          </Link>
        ) : (
          <>
            <Link href="/auth/signin" className={cn(pillLink, "px-3 py-3 text-ink hover:bg-surface-sunken sm:px-4")}>
              Log in
            </Link>
            <Link href="/auth/register" className={cn(pillLink, "bg-action px-4 py-3 text-on-action hover:bg-action-hover sm:px-[22px]")}>
              Get started
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

/* ── Hero ── */
const HERO_ACCOUNTS = [
  { name: "Everyday", bal: "$2,140.35", note: "edited" },
  { name: "Savings", bal: "$860.00", note: "no change" },
  { name: "Brokerage", bal: "$1,496.20", note: "edited" },
  { name: "Credit card", bal: "−$1,236.50", note: "no change" },
];

function Hero({ signedIn }: { signedIn: boolean }) {
  return (
    <section id="top" aria-labelledby="hero-title" className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-12 px-6 pb-24 pt-12">
      <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-6">
        <p className="m-0 self-start rounded-full bg-lime px-3 py-1.5 text-caption font-semibold text-on-lime">
          The weekly money check-in for students and young adults
        </p>
        <h1 id="hero-title" className="m-0 font-display text-[clamp(44px,6vw,72px)] font-bold leading-[1.02] tracking-[-0.04em]">
          Five minutes a week. Know where your money went.
        </h1>
        <p className="m-0 max-w-[540px] text-[18px] leading-7 text-ink-muted">
          Type in your balances once a week. Rollover works out what you spent, what you saved and how long your
          money will last. No bank sync. No logging every coffee.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href={signedIn ? "/check-in" : "/auth/register"}
            className={cn(pillLink, "bg-action px-[26px] py-[15px] text-on-action hover:bg-action-hover")}
          >
            Start your first check-in
          </Link>
          <a href="#how" className={cn(pillLink, "border border-control-edge bg-surface px-[26px] py-[15px] text-ink hover:bg-surface-sunken")}>
            See how it works
          </a>
        </div>
        <p className="m-0 font-display text-[18px] font-semibold">Time for your money, once a week. Then get on with your week.</p>
      </div>

      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-4" aria-label="Example weekly check-in" role="group">
        <div className={cn(CARD, "flex flex-col gap-3.5")}>
          <div className="flex items-center justify-between gap-3">
            <p className="m-0 font-display text-[18px] font-semibold">Sunday check-in</p>
            <p className="m-0 text-caption font-normal text-ink-muted">Pre-filled from last week</p>
          </div>
          {HERO_ACCOUNTS.map((a) => (
            <div key={a.name} className="flex items-center justify-between gap-3 rounded-full bg-surface-sunken px-3.5 py-2.5">
              <span className="font-medium">{a.name}</span>
              <span className="flex items-center gap-2.5">
                <span className="text-caption font-normal text-ink-muted">{a.note}</span>
                <span className="font-mono">{a.bal}</span>
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between gap-3 rounded-full border border-line px-3.5 py-2.5">
            <span className="font-medium">Income this week</span>
            <span className="font-mono">$420.00</span>
          </div>
        </div>
        <div className="ground-night flex flex-wrap items-center justify-between gap-5 rounded-card bg-night px-6 py-5 text-on-night">
          {[
            ["Spent this week", "$340", ""],
            ["Paid to your future", "+$80", "text-lime"],
            ["Streak", "12 wks", ""],
          ].map(([label, value, tone]) => (
            <div key={label}>
              <p className="m-0 text-caption font-normal text-on-night-muted">{label}</p>
              <p className={cn("m-0 font-display text-[32px] font-medium leading-9", tone)}>{value}</p>
            </div>
          ))}
        </div>
        <p className="m-0 text-caption font-normal text-ink-muted">Example figures.</p>
      </div>
    </section>
  );
}

/* ── The equation (interactive) ── */
function NightNumberInput({
  label,
  value,
  onChange,
  min,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  min?: number;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-label">
      {label}
      <input
        type="number"
        inputMode="decimal"
        min={min}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 rounded-full border border-on-night-muted bg-night-raised px-5 font-mono text-[16px] text-on-night"
      />
    </label>
  );
}

function Equation() {
  const [income, setIncome] = useState("420");
  const [last, setLast] = useState("3180");
  const [now, setNow] = useState("3260");
  const inc = Number(income) || 0;
  const saved = (Number(now) || 0) - (Number(last) || 0);
  const spent = inc - saved;
  const rate = inc > 0 ? `${Math.round((saved / inc) * 100)}%` : "n/a";
  let verdict = "You kept part of this week for your future.";
  if (saved < 0) verdict = "You drew on your savings this week. A tap on a chip can explain why.";
  if (inc === 0) verdict = "A $0 week still counts. Your streak keeps going.";

  return (
    <section aria-labelledby="equation-title" className={SECTION}>
      <div className="ground-night flex flex-wrap gap-10 rounded-shell bg-night p-[clamp(24px,5vw,56px)] text-on-night">
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
          <Eyebrow onNight>Balances in, spending out</Eyebrow>
          <h2 id="equation-title" className={H2}>
            One equation instead of a hundred receipts.
          </h2>
          <p className="m-0 text-on-night-muted">
            If we know what you held last week, what you hold now and what came in, the rest went out. Try it.
          </p>
          <p className="m-0 rounded-[16px] bg-night-raised px-[18px] py-3.5 font-mono text-[14px] leading-[22px]">
            Spent = Income {"−"} change in (Cash + Investments {"−"} Debt) + Market gains
          </p>
          <p className="m-0 text-body-sm text-on-night-muted">
            Transfers between your own accounts cancel out. Market gains come from your brokerage balance minus what you
            put in. It&apos;s an estimate, so odd weeks can be explained with a tap or left out of your averages.
          </p>
        </div>
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-3.5">
          <NightNumberInput label="Income this week" value={income} onChange={setIncome} min={0} />
          <div className="grid grid-cols-2 gap-3">
            <NightNumberInput label="Everything you held last week" value={last} onChange={setLast} />
            <NightNumberInput label="Everything you hold now" value={now} onChange={setNow} />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-3" aria-live="polite">
            <div className="rounded-[24px] bg-lime p-4 text-on-lime">
              <p className="m-0 text-caption">You spent</p>
              <p className="m-0 font-display text-[30px] font-medium leading-9">{aud(spent)}</p>
            </div>
            <div className="rounded-[24px] bg-lavender p-4 text-on-lavender">
              <p className="m-0 text-caption">Your future got</p>
              <p className="m-0 font-display text-[30px] font-medium leading-9">
                {saved >= 0 ? "+" : ""}
                {aud(saved)}
              </p>
            </div>
            <div className="rounded-[24px] bg-night-raised p-4">
              <p className="m-0 text-caption text-on-night-muted">Savings rate</p>
              <p className="m-0 font-display text-[30px] font-medium leading-9">{rate}</p>
            </div>
          </div>
          <p className="m-0 text-body-sm text-on-night-muted">{verdict}</p>
        </div>
      </div>
    </section>
  );
}

/* ── How it works ── */
const CHIP_NAMES = ["Big purchase", "Gift", "Bill", "Moved to investments", "Sold an item"];

function StepNumber({ n, lime = false }: { n: number; lime?: boolean }) {
  return (
    <p
      aria-hidden="true"
      className={cn(
        "m-0 flex size-chip items-center justify-center rounded-full font-display font-semibold",
        lime ? "bg-lime text-on-lime" : "bg-surface-sunken"
      )}
    >
      {n}
    </p>
  );
}

function HowItWorks() {
  const [chips, setChips] = useState<Record<string, boolean>>({ Bill: true });
  return (
    <section id="how" aria-labelledby="how-title" className={cn(SECTION, "flex flex-col gap-8")}>
      <SectionIntro
        id="how-title"
        eyebrow="How it works"
        title="One check-in a week. That's the whole habit."
        body="Open your bank apps, type what changed, walk away knowing where you stand. Under three minutes for four accounts."
      />
      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4 p-0">
        <li className={cn(CARD, "flex flex-col gap-2.5")}>
          <StepNumber n={1} />
          <h3 className="m-0 font-display text-[20px] font-semibold">Type your balances</h3>
          <p className="m-0 text-ink-muted">
            Every account is pre-filled with last week&apos;s number. Most weeks only two or three change, so tap
            &quot;no change&quot; on the rest.
          </p>
        </li>
        <li className={cn(CARD, "flex flex-col gap-2.5")}>
          <StepNumber n={2} />
          <h3 className="m-0 font-display text-[20px] font-semibold">Add what came in</h3>
          <p className="m-0 text-ink-muted">
            One field, or one row per job. No shifts this week? $0 is a valid week, and it still counts towards your
            streak.
          </p>
        </li>
        <li className={cn(CARD, "flex flex-col gap-2.5")}>
          <StepNumber n={3} />
          <h3 className="m-0 font-display text-[20px] font-semibold">Tap anything unusual</h3>
          <p className="m-0 text-ink-muted" id="chips-label">
            Optional, no amounts needed. Try it:
          </p>
          <div role="group" aria-labelledby="chips-label" className="flex flex-wrap gap-1.5">
            {CHIP_NAMES.map((label) => {
              const on = !!chips[label];
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setChips((c) => ({ ...c, [label]: !on }))}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-3 py-2 text-body-sm",
                    on ? "border-action bg-action text-on-action" : "border-control-edge bg-surface text-ink hover:bg-surface-sunken"
                  )}
                >
                  {on && <Check className="size-3.5" aria-hidden="true" />}
                  {label}
                </button>
              );
            })}
          </div>
        </li>
        <li className={cn(NIGHT_CARD, "flex flex-col gap-2.5")}>
          <StepNumber n={4} lime />
          <h3 className="m-0 font-display text-[20px] font-semibold">Get your week, instantly</h3>
          <p className="m-0 text-on-night-muted">
            The recap appears the second you save: spend against your average, money paid to your future, net worth
            change and your streak. Nothing to tap through.
          </p>
        </li>
      </ol>
    </section>
  );
}

/* ── Insights ── */
const INSIGHTS = [
  { title: "Spend this week", body: "Income minus the change in what you hold. No receipts." },
  { title: "Actual savings rate", body: "What you really kept over the last 4 weeks, not what you planned to." },
  { title: "Planned vs actual", body: "Your real savings rate against the split you chose." },
  { title: "Runway", body: "How many weeks your cash lasts at your average spend." },
  { title: "Safe to spend", body: "What's left of this week's wants allowance." },
  { title: "Income swings", body: "How much your pay moved around over 12 weeks." },
  { title: "Net worth pace", body: "Your average monthly change, and whether saving, markets or collectibles drove it." },
  { title: "Unusual weeks", body: "Weeks well above your average, labelled with the chip you tapped." },
];

function Insights() {
  return (
    <section id="insights" aria-labelledby="insights-title" className={cn(SECTION, "flex flex-col gap-8")}>
      <SectionIntro
        id="insights-title"
        eyebrow="What you'll learn"
        title="Real answers from balances alone."
        body="No transaction entry, no categorising. Every insight below comes from the same weekly check-in."
      />
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-4 p-0">
        {INSIGHTS.map((i) => (
          <li key={i.title} className={cn(CARD, "flex flex-col gap-2")}>
            <h3 className="m-0 font-display text-[18px] font-semibold">{i.title}</h3>
            <p className="m-0 text-[14px] leading-5 text-ink-muted">{i.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── Motivation ── */
const DOTS = Array.from({ length: 52 }, (_, i) => {
  if (i >= 34) return "empty";
  const r = (i * 37) % 10;
  return r < 3 ? "low" : r < 7 ? "mid" : "high";
});
const DOT_STYLE: Record<string, string> = {
  empty: "bg-surface-sunken ring-1 ring-inset ring-control-edge",
  low: "bg-lavender-soft",
  mid: "bg-lavender",
  high: "bg-night",
};

function Motivation() {
  const [extra, setExtra] = useState(20);
  const base = 80;
  const net = 3260;
  const per = base + extra;
  const milestones = [5000, 10000, 20000].map((t) => {
    const w = Math.ceil((t - net) / per);
    const w0 = Math.ceil((t - net) / base);
    return { label: `${aud(t)} net worth`, eta: `About ${w} weeks`, was: extra > 0 ? `${w0 - w} weeks sooner` : "At your current pace" };
  });
  const small = [
    ["Streaks that bend", "Your streak counts check-ins, not paydays. Earn a freeze every 8 weeks so one missed Sunday doesn't wipe months."],
    ["Personal bests", "Lowest-spend week, best savings week, longest streak, highest net worth. A badge when you break one."],
    ["An accountability buddy", "Add a friend by username. They see your streak and milestones, never your amounts, and can nudge you when you miss a week."],
    ["A nudge on Sunday night", "Install Rollover on your phone and pick the time. Push reminders land when you're most likely to check in."],
  ];

  return (
    <section aria-labelledby="motivation-title" className={cn(SECTION, "flex flex-col gap-8")}>
      <SectionIntro
        id="motivation-title"
        eyebrow="Why you'll come back"
        title="Every check-in ends with something earned."
        body="One insight at a time, savings shown as money paid to your future, and a bad week that never wipes out your progress."
      />
      <div className="flex flex-wrap gap-4">
        <div className={cn(CARD, "flex min-w-0 flex-[1_1_340px] flex-col gap-4")}>
          <h3 className="m-0 font-display text-[20px] font-semibold">Insight of the week</h3>
          <p className="m-0 font-display text-[26px] font-medium leading-8 tracking-[-0.01em]">
            &quot;Your savings rate beat your plan for the first time.&quot;
          </p>
          <p className="m-0 text-[14px] text-ink-muted">
            One plain-language finding a week, like three weeks in a row under your average spend.
          </p>
          <div className="h-px bg-line" />
          <h3 className="m-0 font-display text-[20px] font-semibold">
            Year in dots <span className="font-sans text-caption text-ink-muted">Coming soon</span>
          </h3>
          <div
            role="img"
            aria-label="Example: 52 weekly dots, 34 checked in, shaded by savings rate"
            className="grid gap-1.5"
            style={{ gridTemplateColumns: "repeat(13, minmax(0, 1fr))" }}
          >
            {DOTS.map((d, i) => (
              <span key={i} className={cn("aspect-square rounded-full", DOT_STYLE[d])} />
            ))}
          </div>
          <p className="m-0 text-caption font-normal text-ink-muted">
            Each dot is a week, shaded by that week&apos;s savings rate. Example data.
          </p>
        </div>

        <div className={cn(NIGHT_CARD, "flex min-w-0 flex-[1_1_420px] flex-col gap-4")}>
          <h3 className="m-0 font-display text-[20px] font-semibold">Future-you fund</h3>
          <p className="m-0 text-on-night-muted">
            A running total of everything you&apos;ve paid yourself first. Drag to see what a little more each week
            does to your next milestones.
          </p>
          <label className="flex flex-col gap-2 text-label">
            <span>
              Save extra each week:{" "}
              <span className="block font-display text-[28px] font-normal leading-8 text-lime">+{aud(extra)}</span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={extra}
              aria-valuetext={`$${extra} extra a week`}
              onChange={(e) => setExtra(Number(e.target.value))}
              className="w-full accent-lime"
            />
          </label>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3" aria-live="polite">
            {milestones.map((m) => (
              <div key={m.label} className="flex flex-col gap-1 rounded-[20px] bg-night-raised p-4">
                <p className="m-0 text-caption font-normal text-on-night-muted">{m.label}</p>
                <p className="m-0 font-display text-[26px] font-medium leading-[30px]">{m.eta}</p>
                <p className="m-0 text-caption font-normal text-on-night-muted">{m.was}</p>
              </div>
            ))}
          </div>
          <p className="m-0 text-caption font-normal text-on-night-muted">
            Example: $3,260 today, saving $80 a week. Milestone ETAs come from your actual pace.
          </p>
        </div>
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4 p-0">
        {small.map(([t, b]) => (
          <li key={t} className={CARD}>
            <h3 className="m-0 mb-1.5 font-display text-[18px] font-semibold">{t}</h3>
            <p className="m-0 text-[14px] leading-5 text-ink-muted">{b}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── Payroll (interactive) ── */
const PAY = [0, 520, 180, 610, 0, 450, 300, 700, 240, 0, 560, 380];
const STAGES = [
  { title: "Observe", body: "For your first four weeks, just check in. Rollover learns your average spend before it suggests anything.", gate: "4 check-ins, so there is a spend average." },
  { title: "Pay yourself", body: "Your steady pay and split switch on. Big weeks top up your Payroll; zero weeks still pay you.", gate: "Your Payroll covers 4 weeks of spend." },
  { title: "Salary-ready", body: "Your Payroll covers 8 weeks and your income is steadying. This is exactly the habit a real salary needs.", gate: "Payroll covers 8 weeks and income swings are shrinking." },
  { title: "Graduate", body: "First real payslip? A short wizard turns your Payroll into an emergency fund, moves check-in to the day after payday, and locks part of your pay rise into savings before lifestyle catches up.", gate: "Your streak, split and full history all come with you." },
];

function PayPot() {
  const [pct, setPct] = useState(80);
  const [stage, setStage] = useState(0);
  const max = 700;
  const avg = PAY.reduce((a, b) => a + b, 0) / PAY.length;
  const salary = (avg * pct) / 100;
  const current = STAGES[stage];

  return (
    <section id="paypot" aria-labelledby="paypot-title" className={cn(SECTION, "flex flex-col gap-8")}>
      <SectionIntro
        id="paypot-title"
        wide
        eyebrow="From casual pay to a salary · Coming soon"
        title="Lumpy pay in. A steady salary out."
        body="All your casual pay lands in your Payroll account. Each week Rollover suggests a steady amount to pay yourself. Your future gets paid first, then needs, and whatever's left is yours to spend, guilt-free."
      />
      <div className="flex flex-wrap gap-8 rounded-card bg-surface p-[clamp(20px,4vw,40px)]">
        <div className="flex min-w-0 flex-[2_1_480px] flex-col gap-3">
          <div className="flex flex-wrap gap-4 text-body-sm">
            <span className="flex items-center gap-1.5">
              <span className="size-3.5 rounded-full bg-lavender-strong" aria-hidden="true" />
              What you earned
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1 w-[18px] rounded-full bg-night" aria-hidden="true" />
              What you pay yourself
            </span>
          </div>
          <div
            role="img"
            aria-label={`Example: 12 weeks of irregular pay, from $0 to $700, with steady pay of ${aud(salary)}`}
            className="relative flex h-[200px] items-end gap-2 border-b border-line"
          >
            {PAY.map((v, i) => (
              <div
                key={i}
                className={cn("min-h-1.5 flex-1 rounded-full", v === 0 ? "bg-line" : "bg-lavender-strong")}
                style={{ height: `${Math.max(3, (v / max) * 100)}%` }}
              />
            ))}
            <div
              className="absolute inset-x-0 h-1 rounded-full bg-night motion-safe:transition-[bottom]"
              style={{ bottom: `calc(${(salary / max) * 100}% - 2px)` }}
            />
          </div>
          <div className="flex justify-between text-caption font-normal text-ink-muted">
            <span>12 weeks ago</span>
            <span>This week</span>
          </div>
        </div>
        <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-3.5">
          <label className="flex flex-col gap-2 text-label">
            Pay yourself {pct}% of your 12-week average
            <input
              type="range"
              min={50}
              max={100}
              step={5}
              value={pct}
              aria-valuetext={`${pct}%, ${aud(salary)} a week`}
              onChange={(e) => setPct(Number(e.target.value))}
              className="w-full accent-[rgb(var(--night))]"
            />
          </label>
          <div className="rounded-[20px] bg-surface-sunken p-4" aria-live="polite">
            <p className="m-0 text-caption font-normal text-ink-muted">Your steady pay</p>
            <p className="m-0 font-display text-[36px] font-medium leading-10">{aud(salary)}</p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-caption font-normal">
            <div className="rounded-[16px] bg-lavender p-2.5 text-on-lavender">
              <p className="m-0">Your future</p>
              <p className="m-0 font-mono text-[14px]">{aud(salary * 0.2)}</p>
            </div>
            <div className="rounded-[16px] bg-surface-sunken p-2.5">
              <p className="m-0">Needs</p>
              <p className="m-0 font-mono text-[14px]">{aud(salary * 0.5)}</p>
            </div>
            <div className="rounded-[16px] bg-lime p-2.5 text-on-lime">
              <p className="m-0">Wants</p>
              <p className="m-0 font-mono text-[14px]">{aud(salary * 0.3)}</p>
            </div>
          </div>
          <p className="m-0 text-caption font-normal text-ink-muted">
            Example split 20 / 50 / 30. A zero week still pays you, and still pays your future.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="m-0 font-display text-[22px] font-semibold">Four stages. Same habit all the way.</h3>
        <div role="tablist" aria-label="Stages" className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2">
          {STAGES.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              id={`stage-tab-${i}`}
              aria-selected={stage === i}
              aria-controls="stage-panel"
              onClick={() => setStage(i)}
              className={cn(
                "flex flex-col gap-0.5 rounded-[24px] border-0 px-[18px] py-4 text-left",
                stage === i ? "bg-action text-on-action" : "bg-surface text-ink hover:bg-surface-sunken"
              )}
            >
              <span className="text-caption">Stage {i + 1}</span>
              <span className="font-display text-[20px] font-semibold">{s.title}</span>
            </button>
          ))}
        </div>
        <div
          role="tabpanel"
          id="stage-panel"
          aria-labelledby={`stage-tab-${stage}`}
          className={cn(CARD, "flex flex-wrap gap-6")}
        >
          <div className="flex min-w-0 flex-[2_1_360px] flex-col gap-2">
            <p className="m-0 font-display text-[22px] font-semibold">{current.title}</p>
            <p className="m-0 text-ink-muted">{current.body}</p>
          </div>
          <div className="min-w-0 flex-[1_1_220px] rounded-[20px] bg-surface-sunken p-4">
            <p className="m-0 text-caption font-semibold text-ink-muted">To move on</p>
            <p className="m-0">{current.gate}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Collectibles ── */
function Collectibles() {
  return (
    <section id="collectibles" aria-labelledby="collectibles-title" className={cn(SECTION, "flex flex-wrap items-center gap-8")}>
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-3">
        <Eyebrow>Collectibles · Coming soon</Eyebrow>
        <h2 id="collectibles-title" className={H2}>
          Your collection, treated like a portfolio.
        </h2>
        <p className="m-0 text-ink-muted">
          Sealed product, raw cards and graded slabs, tracked with quantity, condition, all-in cost and price history.
          See what it&apos;s worth today and what you&apos;d actually pocket after fees.
        </p>
        <ul className="m-0 flex flex-col gap-1 pl-[18px] text-ink-muted">
          <li>Revalued once a month, never slowing down your weekly check-in</li>
          <li>Counts towards net worth, with each valuation&apos;s age shown</li>
          <li>A sold log with real profit after every fee</li>
        </ul>
      </div>
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3">
        <div className={cn(CARD, "flex flex-col gap-3.5")}>
          <div className="flex items-baseline justify-between gap-3">
            <p className="m-0 font-display text-[18px] font-semibold">Sealed booster box ×3</p>
            <span className="rounded-full bg-surface-sunken px-2.5 py-1 text-caption font-normal">Sealed</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              ["All-in cost", "$540.00"],
              ["Value today", "$780.00"],
              ["If sold, after fees", "$702.00"],
            ].map(([l, v]) => (
              <div key={l}>
                <p className="m-0 text-caption font-normal text-ink-muted">{l}</p>
                <p className="m-0 font-mono">{v}</p>
              </div>
            ))}
          </div>
          <p className="m-0 text-caption font-normal text-ink-muted">Example item · valued 2 Nov · source link attached</p>
        </div>
      </div>
    </section>
  );
}

/* ── Ask Rollover ── */
const QUESTIONS = [
  { q: "How much did I spend in October compared with September?", a: "You spent $1,310 in October, $140 less than September.", src: "From 9 weekly check-ins · Sep and Oct totals" },
  { q: "When will I hit $10k at this pace?", a: "In about 84 weeks, saving $80 a week from $3,260.", src: "From your 12-week savings average" },
  { q: "Which week did my collection grow most?", a: "The week of 14 October, after you revalued two graded cards.", src: "From monthly valuations · 6 items" },
];

function AskRollover() {
  const [q, setQ] = useState(0);
  return (
    <section aria-labelledby="ask-title" className={SECTION}>
      <div className="ground-night flex flex-wrap items-center gap-10 rounded-shell bg-night p-[clamp(24px,5vw,56px)] text-on-night">
        <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-3">
          <Eyebrow onNight>Ask Rollover · Later</Eyebrow>
          <h2 id="ask-title" className={H2}>
            Ask questions about your own money.
          </h2>
          <p className="m-0 text-on-night-muted">
            Answers come only from your history, with the figures shown underneath. Each question costs a token, and
            your streak earns them: 3 tokens every 5 weeks. No investment advice, ever.
          </p>
        </div>
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-2.5">
          {QUESTIONS.map((x, i) => (
            <button
              key={x.q}
              type="button"
              aria-pressed={q === i}
              onClick={() => setQ(i)}
              className={cn(
                "rounded-full border-0 px-[18px] py-3 text-left",
                q === i ? "bg-lime text-on-lime" : "bg-night-raised text-on-night hover:bg-night-raised/70"
              )}
            >
              {x.q}
            </button>
          ))}
          <div className="flex flex-col gap-2 rounded-[24px] bg-night-raised p-[18px]" aria-live="polite">
            <p className="m-0">{QUESTIONS[q].a}</p>
            <p className="m-0 font-mono text-caption font-normal text-on-night-muted">{QUESTIONS[q].src}</p>
          </div>
          <p className="m-0 text-caption font-normal text-on-night-muted">Example answers. Tap a question.</p>
        </div>
      </div>
    </section>
  );
}

/* ── Who it's for ── */
const PERSONAS = [
  { name: "Casual earner", job: "Tell me if I'm okay this week and how much I can spend, without making me track every coffee.", situation: "Student or part-timer. Pay changes week to week, some weeks it's zero, and there are 2 to 4 bank apps.", how: "Weekly check-in, safe to spend, and a Payroll account that smooths your pay." },
  { name: "Graduating earner", job: "Turn my scrappy habits into a real budget with bills, savings goals and investing, without starting over.", situation: "First salaried job arriving or just started.", how: "The graduation wizard carries every habit and all your history across." },
  { name: "Salaried builder", job: "Show me my net worth climbing and keep me honest about lifestyle creep.", situation: "Regular pay and growing investments.", how: "Net worth pace, milestone ETAs and a pay-rise lock-in shown in every recap." },
  { name: "Collector", job: "Know what my collection is worth today, what I paid, and what I'd actually clock after fees if I sold.", situation: "Holds sealed product, cards or graded items as a store of value.", how: "A mini portfolio with all-in cost, value history and true profit." },
];

function WhoItsFor() {
  const [p, setP] = useState(0);
  const persona = PERSONAS[p];
  return (
    <section aria-labelledby="who-title" className={cn(SECTION, "flex flex-col gap-6")}>
      <h2 id="who-title" className={H2}>
        Built for you now, and you in five years.
      </h2>
      <div role="tablist" aria-label="Who it's for" className="flex flex-wrap gap-2">
        {PERSONAS.map((x, i) => (
          <button
            key={x.name}
            type="button"
            role="tab"
            id={`persona-tab-${i}`}
            aria-selected={p === i}
            aria-controls="persona-panel"
            onClick={() => setP(i)}
            className={cn(
              "rounded-full border px-5 py-3 font-display font-medium",
              p === i ? "border-action bg-action text-on-action" : "border-control-edge bg-surface text-ink hover:bg-surface-sunken"
            )}
          >
            {x.name}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="persona-panel"
        aria-labelledby={`persona-tab-${p}`}
        className="flex flex-wrap gap-6 rounded-card bg-surface p-[clamp(20px,4vw,40px)]"
      >
        <p className="m-0 flex-[2_1_420px] font-display text-[clamp(24px,3vw,32px)] font-medium leading-[1.2] tracking-[-0.01em]">
          &quot;{persona.job}&quot;
        </p>
        <div className="flex flex-[1_1_260px] flex-col gap-2">
          <p className="m-0 text-ink-muted">{persona.situation}</p>
          <p className="m-0 font-medium">{persona.how}</p>
        </div>
      </div>
    </section>
  );
}

/* ── What we leave out ── */
function LeaveOut() {
  const items = [
    ["No bank sync", "Typing your balances is the point. It's the five minutes where you actually notice your money."],
    ["No receipt scanning", "No categorising transactions, no logging every coffee. Balances tell the story."],
    ["No investment advice", "Rollover shows you your own numbers. What you do with them is up to you."],
  ];
  return (
    <section aria-labelledby="leaveout-title" className={cn(SECTION, "flex flex-col gap-6")}>
      <h2 id="leaveout-title" className={H2}>
        What we leave out, on purpose.
      </h2>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-4 p-0">
        {items.map(([t, b]) => (
          <li key={t} className="rounded-card bg-surface-sunken p-6">
            <h3 className="m-0 mb-1.5 font-display text-[20px] font-semibold">{t}</h3>
            <p className="m-0 text-ink-muted">{b}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── FAQ ── */
const FAQS = [
  { q: "Do you connect to my bank?", a: "No. You type your balances by hand once a week. It takes a few minutes and it's the moment you actually notice your money." },
  { q: "How can you know what I spent without my transactions?", a: "If we know what you held last week, what you hold now and what came in, the rest went out. Transfers between your own accounts cancel out, and investment gains are taken out separately." },
  { q: "What if a week looks wrong?", a: "Spend is an estimate. Refunds, cash in hand or a forgotten account can skew it, so you can tag the week with a chip or skip it from your averages. Accounts not updated in 3+ weeks get flagged." },
  { q: "I didn't get paid this week. Can I still check in?", a: "Yes. A $0 week is a valid week and your streak keeps going. Streaks count check-ins, not paydays." },
  { q: "Is this financial advice?", a: "No. Rollover shows you your own numbers and never recommends investments or financial products." },
  { q: "What does it cost?", a: "Rollover is free to use." },
];

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto flex max-w-[880px] flex-col gap-4 px-6 pb-24">
      <h2 id="faq-title" className={cn(H2, "mb-2")}>
        Questions
      </h2>
      {FAQS.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="rounded-[24px] bg-surface">
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full justify-between gap-4 rounded-[24px] border-0 bg-transparent px-6 py-5 text-left font-display text-[18px] font-semibold text-ink"
              >
                <span>{f.q}</span>
                <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
              </button>
            </h3>
            {isOpen && (
              <p id={`faq-${i}`} className="m-0 px-6 pb-5 text-ink-muted">
                {f.a}
              </p>
            )}
          </div>
        );
      })}
    </section>
  );
}

/* ── Join ── */
function Join({ signedIn }: { signedIn: boolean }) {
  return (
    <section id="join" aria-labelledby="join-title" className="mx-auto max-w-[1200px] px-6 pb-16">
      <div className="flex flex-col items-start gap-5 rounded-shell bg-lime p-[clamp(28px,6vw,72px)] text-on-lime">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/rollover-icon.svg" alt="" width={64} height={64} className="size-16" />
        <h2 id="join-title" className="m-0 max-w-[760px] font-display text-[clamp(36px,5vw,60px)] font-bold leading-[1.02] tracking-[-0.04em]">
          Your first check-in takes five minutes.
        </h2>
        <p className="m-0 max-w-[560px] text-[18px] leading-7">
          Create your free account, open your bank apps and type in what you have. That&apos;s your starting point.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href={signedIn ? "/check-in" : "/auth/register"}
            className={cn(pillLink, "h-[52px] bg-night px-[26px] text-on-night hover:bg-night-raised")}
          >
            {signedIn ? "Start this week's check-in" : "Create your free account"}
          </Link>
          {!signedIn && (
            <Link href="/auth/signin" className={cn(pillLink, "h-[52px] border border-on-lime px-[26px] text-on-lime hover:bg-on-lime/5")}>
              Log in
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

/* ── Footer ── */
function LandingFooter() {
  return (
    <footer className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 pb-12 pt-6 text-body-sm text-ink-muted">
      <Wordmark className="text-[24px]" />
      <nav aria-label="Footer" className="flex flex-wrap gap-4">
        <a href="#how" className="text-ink-muted hover:text-ink">How it works</a>
        <a href="#faq" className="text-ink-muted hover:text-ink">FAQ</a>
        <Link href="/about" className="text-ink-muted hover:text-ink">About</Link>
        <Link href="/privacy" className="text-ink-muted hover:text-ink">Privacy</Link>
        <Link href="/terms" className="text-ink-muted hover:text-ink">Terms</Link>
      </nav>
      <p className="m-0">© {new Date().getFullYear()} Rollover. Not financial advice.</p>
    </footer>
  );
}

export default function LandingPage() {
  const { status } = useSession();
  const signedIn = status === "authenticated";
  return (
    <div className="bg-canvas text-body text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-action focus:px-4 focus:py-2 focus:text-on-action"
      >
        Skip to content
      </a>
      <Header signedIn={signedIn} />
      <main id="main">
        <Hero signedIn={signedIn} />
        <Equation />
        <HowItWorks />
        <Insights />
        <Motivation />
        <PayPot />
        <Collectibles />
        <AskRollover />
        <WhoItsFor />
        <LeaveOut />
        <Faq />
        <Join signedIn={signedIn} />
      </main>
      <LandingFooter />
    </div>
  );
}
