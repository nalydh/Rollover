"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { NativeSelect } from "@/components/ui/native-select";
import { Wordmark } from "@/components/ui/wordmark";
import { AvatarCard } from "@/components/avatar/AvatarCard";
import {
  Avatar,
  DEFAULT_AVATAR,
  HAIR_BY_BODY,
  HAIR_COLOURS,
  SKIN_CHOICES,
  SKIN_TONES,
  type AvatarAccessory,
  type AvatarBody,
  type AvatarConfig,
  type AvatarHairColour,
} from "@/components/avatar/Avatar";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { formatTime, type Category, type Tag } from "@/lib/checkin";
import { cn } from "@/lib/utils";

/*
Setup wizard. Runs once after sign-up and ends at the first check-in.
Six short steps, each with a sensible default, aiming for setup to first
check-in in under 5 minutes. The sidebar is a welcome, not a pitch.
*/

const STEPS = ["Make it yours", "Pay", "Accounts", "Split", "Check-in day", "Ready"] as const;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const TIMES = ["07:00", "12:00", "18:00", "20:00"];

const SPLITS = [
  { id: "relaxed", label: "Relaxed", needs: 50, wants: 40, savings: 10, note: "More room for life while your pay is irregular." },
  { id: "balanced", label: "Balanced", needs: 50, wants: 30, savings: 20, note: "The split most people start with." },
  { id: "focused", label: "Focused", needs: 50, wants: 25, savings: 25, note: "For a goal you want to reach sooner." },
];

interface DraftAccount {
  key: string;
  name: string;
  category: Category;
  tag: Tag;
}

const SEED_ACCOUNTS: DraftAccount[] = [
  { key: "everyday", name: "Everyday", category: "Cash", tag: "needs" },
  { key: "savings", name: "Savings", category: "Cash", tag: "savings" },
  { key: "spending", name: "Spending", category: "Cash", tag: "wants" },
];

function daysInMonth(month: number, year: number) {
  return new Date(year || 2000, month, 0).getDate();
}

/* ── Small building blocks ─────────────────────────────────────────── */

function Choice({
  selected,
  onClick,
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full border px-4 font-display text-[14px] font-medium transition-colors",
        selected ? "border-transparent bg-action text-on-action" : "border-control-edge bg-surface text-ink hover:bg-surface-sunken",
        className
      )}
      {...props}
    >
      {selected && <Check className="size-4" aria-hidden="true" />}
      {children}
    </button>
  );
}

function Group({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  const id = React.useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <span id={id} className="pl-1 text-label text-ink-muted">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">{children}</div>
      {hint && <p className="pl-1 text-caption font-normal text-ink-muted">{hint}</p>}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  children,
  className,
  hideLabel = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
  className?: string;
  hideLabel?: boolean;
}) {
  const id = React.useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "pl-1 text-label text-ink-muted"}>
        {label}
      </label>
      <NativeSelect id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </NativeSelect>
    </div>
  );
}

/* Character-creator row: arrows flip through the options, the card updates live. */
function Stepper({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; label: string; swatch?: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  const index = Math.max(0, options.findIndex((o) => o.id === value));
  const current = options[index];
  const go = (delta: number) => onChange(options[(index + delta + options.length) % options.length].id);
  const arrow =
    "inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-control-edge bg-surface text-ink transition-colors hover:bg-surface-sunken active:scale-95";
  return (
    <div className="flex items-center gap-3 rounded-full bg-surface-sunken py-1.5 pl-5 pr-1.5">
      <span className="min-w-0 flex-1 truncate text-body-sm text-ink-muted">{label}</span>
      <button type="button" className={arrow} onClick={() => go(-1)} aria-label={`Previous ${label.toLowerCase()}`}>
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>
      <span
        className="flex w-28 items-center justify-center gap-2 font-display text-[15px] font-medium text-ink sm:w-32"
        aria-live="polite"
      >
        {current.swatch && (
          <span className="size-4 shrink-0 rounded-full ring-1 ring-line" style={{ background: current.swatch }} aria-hidden="true" />
        )}
        <span className="truncate">{current.label}</span>
      </span>
      <button type="button" className={arrow} onClick={() => go(1)} aria-label={`Next ${label.toLowerCase()}`}>
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}

/* ── Page ──────────────────────────────────────────────────────────── */

export default function WelcomePage() {
  const router = useRouter();
  const authFetch = useAuthFetch();
  const { data: session } = useSession();

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 1. About you
  const [firstName, setFirstName] = useState(() => session?.user?.name?.split(" ")[0] ?? "");
  const [bDay, setBDay] = useState("");
  const [bMonth, setBMonth] = useState("");
  const [bYear, setBYear] = useState("");
  const [celebrate, setCelebrate] = useState(false);
  // 2. Avatar
  const [avatar, setAvatar] = useState<AvatarConfig>(DEFAULT_AVATAR);
  // 3. Pay
  const [payType, setPayType] = useState<"Casual" | "Salary">("Casual");
  const [payFrequency, setPayFrequency] = useState("Weekly");
  // 4. Accounts
  const [accounts, setAccounts] = useState<DraftAccount[]>(SEED_ACCOUNTS);
  // 5. Split
  const [split, setSplit] = useState("balanced");
  // 6. Check-in day and time
  const [day, setDay] = useState("Sunday");
  const [time, setTime] = useState("18:00");

  // Keep the email choice made at sign-up.
  React.useEffect(() => {
    authFetch("/profile/")
      .then((r) => (r.ok ? r.json() : null))
      .then((p) => {
        if (p?.celebration_emails_enabled) setCelebrate(true);
      })
      .catch(() => null);
  }, [authFetch]);

  // Prefill the name once the session arrives.
  React.useEffect(() => {
    if (!firstName && session?.user?.name) setFirstName(session.user.name.split(" ")[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.name]);

  const thisYear = new Date().getFullYear();
  const birthday = useMemo(() => {
    const d = Number(bDay), m = Number(bMonth), y = Number(bYear);
    if (!d || !m || !y || y < thisYear - 120 || y > thisYear) return null;
    if (d > daysInMonth(m, y)) return null;
    const iso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    return new Date(iso) < new Date() ? iso : null;
  }, [bDay, bMonth, bYear, thisYear]);

  const savingsCount = accounts.filter((a) => a.tag === "savings").length;
  const accountsValid = accounts.length > 0 && accounts.every((a) => a.name.trim()) && savingsCount > 0;

  const canContinue = [
    firstName.trim().length > 0 && birthday !== null,
    true,
    accountsValid,
    true,
    true,
    true,
  ][step];

  function setAvatarPart<K extends keyof AvatarConfig>(key: K, value: AvatarConfig[K]) {
    setAvatar((a) => {
      const next = { ...a, [key]: value };
      if (key === "body") next.hair = HAIR_BY_BODY[value as AvatarBody][1].id;
      return next;
    });
  }

  function updateAccount(key: string, patch: Partial<DraftAccount>) {
    setAccounts((list) =>
      list.map((a) => {
        if (a.key !== key) return a;
        const next = { ...a, ...patch };
        if (next.category !== "Cash") next.tag = null;
        return next;
      })
    );
  }

  async function finish() {
    setSubmitting(true);
    setError(null);
    const chosen = SPLITS.find((s) => s.id === split)!;
    try {
      const profileRes = await authFetch("/profile/", {
        method: "PUT",
        body: JSON.stringify({
          name: firstName.trim(),
          birthday,
          avatar,
          celebration_emails_enabled: celebrate,
        }),
      });
      if (!profileRes.ok) throw new Error((await profileRes.json().catch(() => ({}))).detail);

      // Don't duplicate accounts if setup is retried after a hiccup.
      const existing = await authFetch("/accounts/").then((r) => (r.ok ? r.json() : []));
      if (!Array.isArray(existing) || existing.length === 0) {
        for (const a of accounts) {
          const res = await authFetch("/accounts/", {
            method: "POST",
            body: JSON.stringify({ name: a.name.trim(), category: a.category, tag: a.tag, balance: 0, total_contributions: 0 }),
          });
          if (!res.ok) throw new Error((await res.json().catch(() => ({}))).detail);
        }
      }

      const prefRes = await authFetch("/budget/preferences", {
        method: "POST",
        body: JSON.stringify({
          strategy_name: chosen.label,
          needs_pct: chosen.needs,
          wants_pct: chosen.wants,
          savings_pct: chosen.savings,
          income_type: payType,
          salary_frequency: payFrequency,
          week_starts_on: day,
          check_in_time: time,
          tutorial_completed: false,
        }),
      });
      if (!prefRes.ok) throw new Error((await prefRes.json().catch(() => ({}))).detail);

      router.push("/check-in");
    } catch (e) {
      setError(
        e instanceof Error && e.message
          ? e.message
          : "Something went wrong saving your setup. Please try again."
      );
      setSubmitting(false);
    }
  }

  const name = firstName.trim();

  return (
    <div className="min-h-dvh bg-canvas p-3 sm:p-4 md:flex md:items-center md:p-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col overflow-clip rounded-shell bg-surface md:h-[min(880px,calc(100dvh-3rem))] md:flex-row">
        {/* Sidebar: a welcome, not a pitch */}
        <aside className="flex shrink-0 flex-col justify-between gap-6 bg-night p-6 text-on-night md:w-[280px] md:gap-8 md:p-8">
          <div className="flex flex-col gap-8">
            <Wordmark tone="night" />
            <div>
              <h1 className="font-display text-[34px] font-bold leading-[38px] tracking-[-0.03em]">
                {name ? `Welcome, ${name}` : "Welcome"}
              </h1>
              <p className="mt-3 text-body text-on-night-muted">A few quick questions, then your first check-in.</p>
            </div>
            <ol className="hidden flex-col gap-3 md:flex" aria-label="Setup steps">
              {STEPS.map((label, i) => (
                <li
                  key={label}
                  aria-current={i === step ? "step" : undefined}
                  className={cn("flex items-center gap-3 text-body", i === step ? "text-on-night" : "text-on-night-muted")}
                >
                  <span
                    className={cn(
                      "inline-flex size-7 items-center justify-center rounded-full font-display text-[13px] font-semibold",
                      i < step ? "bg-lime text-on-lime" : i === step ? "bg-on-night text-ink" : "bg-night-raised"
                    )}
                  >
                    {i < step ? <Check className="size-4" aria-hidden="true" /> : i + 1}
                  </span>
                  {label}
                </li>
              ))}
            </ol>
          </div>
          <p className="text-caption font-normal text-on-night-muted">You can change any of this later.</p>
        </aside>

        {/* Step content */}
        <main className="flex min-h-0 flex-1 flex-col">
          <div className="flex flex-1 flex-col gap-6 p-5 sm:p-6 md:overflow-y-auto md:p-10">
            <p className="font-display text-caption uppercase tracking-[0.12em] text-ink-muted">
              Step {step + 1} of {STEPS.length}
            </p>

            {step === 0 && (
              <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
                <div className="flex flex-col gap-5">
                  <h2 className="font-display text-heading text-ink">Make it yours</h2>
                  <Field label="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" />
                  <fieldset className="flex flex-col gap-2">
                    <legend className="mb-2 pl-1 text-label text-ink-muted">Date of birth</legend>
                    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 sm:grid-cols-[5.5rem_minmax(0,1fr)_6.5rem]">
                      <SelectField label="Day" hideLabel value={bDay} onChange={setBDay}>
                        <option value="">Day</option>
                        {Array.from({ length: 31 }, (_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {i + 1}
                          </option>
                        ))}
                      </SelectField>
                      <SelectField label="Month" hideLabel value={bMonth} onChange={setBMonth}>
                        <option value="">Month</option>
                        {MONTHS.map((m, i) => (
                          <option key={m} value={i + 1}>
                            {m}
                          </option>
                        ))}
                      </SelectField>
                      <SelectField label="Year" hideLabel className="col-span-2 sm:col-span-1" value={bYear} onChange={setBYear}>
                        <option value="">Year</option>
                        {Array.from({ length: 80 }, (_, i) => thisYear - 13 - i).map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </SelectField>
                    </div>
                    {bDay && bMonth && bYear && birthday === null && (
                      <p role="alert" className="pl-1 text-caption font-normal text-loss">
                        That date doesn't exist. Check the day and month.
                      </p>
                    )}
                  </fieldset>
                  <div className="flex flex-col gap-3" role="group" aria-label="Your look">
                    <span className="pl-1 text-label text-ink-muted">Your look</span>
                    {/* On narrow screens the card sits below, so keep a live preview in view while flipping. */}
                    <div className="sticky top-0 z-10 -mx-1 flex justify-center bg-surface py-2 lg:hidden">
                      <Avatar config={avatar} className="size-32 rounded-[28px]" title={`${name || "Your"} avatar preview`} />
                    </div>
                    <Stepper
                      label="Style"
                      options={(["male", "female"] as AvatarBody[]).map((b) => ({ id: b, label: b === "male" ? "Male" : "Female" }))}
                      value={avatar.body}
                      onChange={(v) => setAvatarPart("body", v as AvatarBody)}
                    />
                    <Stepper
                      label="Skin tone"
                      options={SKIN_CHOICES.map((t, i) => ({ id: t, label: `Tone ${i + 1}`, swatch: SKIN_TONES[t] }))}
                      value={avatar.skin}
                      onChange={(v) => setAvatarPart("skin", v as AvatarConfig["skin"])}
                    />
                    <Stepper
                      label="Hair"
                      options={HAIR_BY_BODY[avatar.body].map((h) => ({ id: h.id, label: h.label }))}
                      value={avatar.hair}
                      onChange={(v) => setAvatarPart("hair", v as AvatarConfig["hair"])}
                    />
                    <Stepper
                      label="Hair colour"
                      options={(Object.keys(HAIR_COLOURS) as AvatarHairColour[]).map((c) => ({
                        id: c,
                        label: c[0].toUpperCase() + c.slice(1),
                        swatch: HAIR_COLOURS[c],
                      }))}
                      value={avatar.hair_colour}
                      onChange={(v) => setAvatarPart("hair_colour", v as AvatarHairColour)}
                    />
                    <Stepper
                      label="Accessory"
                      options={(["none", "beanie", "glasses"] as AvatarAccessory[]).map((acc) => ({
                        id: acc,
                        label: acc === "none" ? "None" : acc === "beanie" ? "Beanie" : "Glasses",
                      }))}
                      value={avatar.accessory}
                      onChange={(v) => setAvatarPart("accessory", v as AvatarAccessory)}
                    />
                    <Stepper
                      label="Blush"
                      options={[
                        { id: "on", label: "On" },
                        { id: "off", label: "Off" },
                      ]}
                      value={avatar.blush ? "on" : "off"}
                      onChange={(v) => setAvatarPart("blush", v === "on")}
                    />
                  </div>
                </div>
                <div className="hidden lg:sticky lg:top-0 lg:block lg:self-start">
                  <AvatarCard config={avatar} name={name} />
                </div>
              </div>
            )}

            {step === 1 && (
              <>
                <h2 className="font-display text-heading text-ink">How are you paid?</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { id: "Casual" as const, title: "Casual or part-time", body: "Pay changes week to week, and some weeks it's zero." },
                    { id: "Salary" as const, title: "Salaried", body: "A regular, steady payslip." },
                  ].map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      aria-pressed={payType === o.id}
                      onClick={() => setPayType(o.id)}
                      className={cn(
                        "flex flex-col gap-1 rounded-[24px] border p-5 text-left transition-colors",
                        payType === o.id ? "border-transparent bg-action text-on-action" : "border-control-edge bg-surface text-ink hover:bg-surface-sunken"
                      )}
                    >
                      <span className="font-display text-title">{o.title}</span>
                      <span className={cn("text-body-sm", payType === o.id ? "text-on-night-muted" : "text-ink-muted")}>{o.body}</span>
                    </button>
                  ))}
                </div>
                <Group label={payType === "Casual" ? "How often are you usually paid?" : "How often are you paid?"}>
                  {["Weekly", "Fortnightly", "Monthly"].map((f) => (
                    <Choice key={f} selected={payFrequency === f} onClick={() => setPayFrequency(f)} className="h-10">
                      {f}
                    </Choice>
                  ))}
                </Group>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <h2 className="font-display text-heading text-ink">Your accounts</h2>
                  <p className="mt-2 text-body text-ink-muted">
                    Accounts are where your money sits. Needs, wants and your future is how you split it. You'll add balances in your first check-in.
                  </p>
                </div>
                <ul className="flex flex-col gap-3">
                  {accounts.map((a) => {
                    const lockedSavings = a.tag === "savings" && savingsCount === 1;
                    return (
                      <li key={a.key} className="grid grid-cols-1 gap-3 rounded-[24px] bg-surface-sunken p-4 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-end">
                        <Field label="Name" value={a.name} onChange={(e) => updateAccount(a.key, { name: e.target.value })} />
                        <SelectField label="Type" value={a.category} onChange={(v) => updateAccount(a.key, { category: v as Category })}>
                          <option value="Cash">Cash</option>
                          <option value="Investment">Investment</option>
                          <option value="Liability">Debt</option>
                        </SelectField>
                        {a.category === "Cash" ? (
                          <SelectField
                            label="Holds"
                            value={a.tag ?? ""}
                            onChange={(v) => updateAccount(a.key, { tag: (v || null) as Tag })}
                          >
                            <option value="needs">Needs</option>
                            <option value="wants">Wants</option>
                            <option value="savings">Savings</option>
                          </SelectField>
                        ) : (
                          <div className="hidden sm:block" />
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={lockedSavings ? `${a.name} is your only Savings account` : `Remove ${a.name}`}
                          disabled={lockedSavings}
                          onClick={() => setAccounts((list) => list.filter((x) => x.key !== a.key))}
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="outline"
                    onClick={() =>
                      setAccounts((list) => [
                        ...list,
                        { key: `new-${Date.now()}`, name: "", category: "Cash", tag: "needs" },
                      ])
                    }
                  >
                    <Plus aria-hidden="true" />
                    Add an account
                  </Button>
                  <span className="text-caption font-normal text-ink-muted">
                    Investments like super, and debts like HECS or a credit card, can go here too.
                  </span>
                </div>
                {savingsCount === 0 && (
                  <p role="alert" className="text-caption font-normal text-loss">
                    Keep at least one account that holds your future.
                  </p>
                )}
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <h2 className="font-display text-heading text-ink">How should your pay be split?</h2>
                  <p className="mt-2 text-body text-ink-muted">Pay your future first, then needs. Wants is what's left.</p>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  {SPLITS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={split === s.id}
                      onClick={() => setSplit(s.id)}
                      className={cn(
                        "flex flex-col gap-3 rounded-[24px] border p-5 text-left transition-colors",
                        split === s.id ? "border-focus bg-surface ring-2 ring-focus" : "border-control-edge bg-surface hover:bg-surface-sunken"
                      )}
                    >
                      <span className="font-display text-title text-ink">{s.label}</span>
                      <span className="font-display text-stat tabular text-ink">{s.savings}%</span>
                      <span className="text-body-sm text-ink-muted">to your future</span>
                      <span className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
                        <span className="bg-night" style={{ width: `${s.needs}%` }} />
                        <span className="bg-lavender" style={{ width: `${s.wants}%` }} />
                        <span className="bg-lime" style={{ width: `${s.savings}%` }} />
                      </span>
                      <span className="text-caption font-normal text-ink-muted">
                        Needs {s.needs}% · Wants {s.wants}% · Your future {s.savings}%
                      </span>
                      <span className="text-body-sm text-ink-muted">{s.note}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <div>
                  <h2 className="font-display text-heading text-ink">When will you check in?</h2>
                  <p className="mt-2 text-body text-ink-muted">Pick a time you'll usually have a few quiet minutes. A day either side still counts.</p>
                </div>
                <Group label="Day">
                  {DAYS.map((d) => (
                    <Choice key={d} selected={day === d} onClick={() => setDay(d)} className="h-10">
                      {d.slice(0, 3)}
                    </Choice>
                  ))}
                </Group>
                <Group label="Time">
                  {TIMES.map((t) => (
                    <Choice key={t} selected={time === t} onClick={() => setTime(t)} className="h-10">
                      {formatTime(t)}
                    </Choice>
                  ))}
                </Group>
              </>
            )}

            {step === 5 && (
              <>
                <h2 className="font-display text-heading text-ink">You're ready{name ? `, ${name}` : ""}.</h2>
                <p className="text-body text-ink-muted">
                  Next is your first check-in. Open your banking apps and type in what's in each account today. It takes about three minutes.
                </p>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {[
                    ["Pay", `${payType === "Casual" ? "Casual" : "Salaried"}, ${payFrequency.toLowerCase()}`],
                    ["Accounts", accounts.map((a) => a.name.trim()).join(", ")],
                    ["Split", (() => { const s = SPLITS.find((x) => x.id === split)!; return `${s.savings}% to your future`; })()],
                    ["Check-in", `${day}s at ${formatTime(time)}`],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-[20px] bg-surface-sunken p-4">
                      <dt className="text-caption font-normal text-ink-muted">{k}</dt>
                      <dd className="mt-1 text-body text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}

            {error && (
              <p role="alert" className="rounded-[20px] bg-loss-soft px-5 py-3 text-body-sm text-loss">
                {error}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line px-5 py-4 sm:px-6 md:px-10 md:py-5">
            <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0 || submitting}>
              <ArrowLeft aria-hidden="true" />
              Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={() => setStep((s) => s + 1)} disabled={!canContinue}>
                Continue
                <ArrowRight aria-hidden="true" />
              </Button>
            ) : (
              <Button variant="accent" onClick={finish} disabled={submitting}>
                {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
                {submitting ? "Saving…" : "Start my first check-in"}
                {!submitting && <ArrowRight aria-hidden="true" />}
              </Button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
