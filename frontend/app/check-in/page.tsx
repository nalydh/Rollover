"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { StreakBadge } from "@/components/ui/streak-badge";
import { ChipToggle, ChipToggleGroup } from "@/components/ui/chip-toggle";
import { RecapView } from "@/components/checkin/RecapView";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import {
  CATEGORY_LABEL,
  CHIPS,
  TAG_LABEL,
  dayName,
  formatWeekOf,
  type Category,
  type CheckInAccount,
  type CurrentCheckIn,
  type Recap,
} from "@/lib/checkin";
import { money } from "@/lib/utils";

/*
The weekly check-in. One screen: every balance pre-filled from last time
(most weeks only 2 or 3 change), income this week ($0 is fine), and
optional "anything unusual?" chips. Saving shows the recap at once.
*/

const NOTE_MAX = 280;
const ORDER: Category[] = ["Cash", "Investment", "Liability"];

function toNumber(v: string): number {
  const n = parseFloat(v.replace(/,/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export default function CheckInPage() {
  const router = useRouter();
  const authFetch = useAuthFetch();

  const [data, setData] = useState<CurrentCheckIn | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [balances, setBalances] = useState<Record<number, string>>({});
  const [contributions, setContributions] = useState<Record<number, string>>({});
  const [income, setIncome] = useState("");
  const [chips, setChips] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [recap, setRecap] = useState<Recap | null>(null);

  // Inline "add an account" row
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<Category>("Cash");

  useEffect(() => {
    authFetch("/check-ins/current")
      .then(async (res) => {
        if (!res.ok) throw new Error("load");
        const d: CurrentCheckIn = await res.json();
        setData(d);
        const b: Record<number, string> = {};
        d.accounts.forEach((a) => {
          // First check-in starts blank so nobody saves a pretend $0.
          b[a.id] = d.is_first ? "" : String(a.balance);
        });
        setBalances(b);
      })
      .catch(() => setLoadError("We couldn't load your accounts. Refresh to try again."));
  }, [authFetch]);

  const grouped = useMemo(() => {
    const out: Record<Category, CheckInAccount[]> = { Cash: [], Investment: [], Liability: [] };
    data?.accounts.forEach((a) => out[a.category]?.push(a));
    return out;
  }, [data]);

  const changedCount = useMemo(() => {
    if (!data) return 0;
    return data.accounts.filter((a) => balances[a.id] !== "" && toNumber(balances[a.id] ?? "") !== a.balance).length;
  }, [data, balances]);

  async function addAccount() {
    const name = newName.trim();
    if (!name) return;
    const res = await authFetch("/accounts/", {
      method: "POST",
      body: JSON.stringify({ name, category: newCategory, balance: 0, total_contributions: 0 }),
    });
    if (!res.ok) return;
    const acc = await res.json();
    setData((d) =>
      d ? { ...d, accounts: [...d.accounts, { id: acc.id, name: acc.name, category: acc.category, tag: acc.tag, balance: 0 }] } : d
    );
    setBalances((b) => ({ ...b, [acc.id]: "" }));
    setNewName("");
    setAdding(false);
  }

  async function save() {
    if (!data) return;
    setSaving(true);
    setSaveError(null);
    try {
      const res = await authFetch("/check-ins/", {
        method: "POST",
        body: JSON.stringify({
          balances: data.accounts.map((a) => ({
            account_id: a.id,
            balance: balances[a.id] === "" || balances[a.id] === undefined ? (data.is_first ? 0 : a.balance) : toNumber(balances[a.id]),
            contribution: a.category === "Investment" ? toNumber(contributions[a.id] ?? "") : 0,
          })),
          income: toNumber(income),
          chips,
          note: note.trim() || null,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Something went wrong saving your check-in.");
      }
      setRecap(await res.json());
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Something went wrong saving your check-in.");
    } finally {
      setSaving(false);
    }
  }

  if (loadError) {
    return <p className="mx-auto max-w-2xl px-4 py-24 text-center text-body text-ink-muted">{loadError}</p>;
  }

  if (!data) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-ink-muted">
        <Loader2 className="size-8 animate-spin" aria-hidden="true" />
        <p className="text-body-sm">Getting your accounts ready…</p>
      </div>
    );
  }

  const nextDay = dayName(data.check_in_day);
  const shownRecap = recap ?? (data.done ? data.recap : null);

  if (shownRecap) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <RecapView recap={shownRecap} nextDay={nextDay} />
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-body-sm text-ink-muted">
            {recap ? "Saved. " : "You've checked in this week. "}
            Next check-in: {nextDay}.
          </p>
          <Button onClick={() => router.push("/dashboard")}>
            Done
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-display text-caption uppercase tracking-[0.12em] text-ink-muted">
            Week of {formatWeekOf(data.week_of)}
          </p>
          <h1 className="mt-2 font-display text-[40px] font-bold leading-[44px] tracking-[-0.03em] text-ink">
            {data.is_first ? "Your first check-in" : "Your weekly check-in"}
          </h1>
          <p className="mt-2 text-body text-ink-muted">
            {data.is_first
              ? "Open your banking apps and type in what's in each account today. Rough numbers are fine for a starting point."
              : "Balances are filled in from last week. Change the ones that moved, then save."}
          </p>
        </div>
        {!data.is_first && <StreakBadge weeks={data.streak} />}
      </header>

      <div className="flex flex-col gap-6">
        {ORDER.map((cat) =>
          grouped[cat].length === 0 ? null : (
            <section key={cat} aria-labelledby={`group-${cat}`} className="rounded-card bg-surface p-6">
              <h2 id={`group-${cat}`} className="mb-4 font-display text-title text-ink">
                {CATEGORY_LABEL[cat]}
              </h2>
              <ul className="flex flex-col gap-4">
                {grouped[cat].map((a) => {
                  const value = balances[a.id] ?? "";
                  const changed = !data.is_first && value !== "" && toNumber(value) !== a.balance;
                  return (
                    <li key={a.id} className="flex flex-col gap-3">
                      <div className="grid grid-cols-[1fr_minmax(0,180px)] items-end gap-3">
                        <div className="min-w-0 pb-3">
                          <p className="truncate text-body font-medium text-ink">{a.name}</p>
                          <p className="text-caption font-normal text-ink-muted">
                            {a.tag ? TAG_LABEL[a.tag] : cat === "Liability" ? "What you owe" : CATEGORY_LABEL[cat]}
                            {!data.is_first && ` · last week $${money(a.balance)}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Input
                            aria-label={`${a.name} balance`}
                            inputMode="decimal"
                            prefix="$"
                            placeholder="0.00"
                            className="font-mono tabular text-right"
                            value={value}
                            onChange={(e) => setBalances((b) => ({ ...b, [a.id]: e.target.value }))}
                          />
                        </div>
                      </div>
                      {changed && (
                        <button
                          type="button"
                          onClick={() => setBalances((b) => ({ ...b, [a.id]: String(a.balance) }))}
                          className="inline-flex items-center gap-1.5 self-end text-caption font-normal text-ink-muted hover:text-ink"
                        >
                          <RotateCcw className="size-3.5" aria-hidden="true" />
                          No change
                        </button>
                      )}
                      {cat === "Investment" && (
                        <div className="grid grid-cols-[1fr_minmax(0,180px)] items-center gap-3">
                          <label htmlFor={`contrib-${a.id}`} className="text-body-sm text-ink-muted">
                            Put in this week
                          </label>
                          <Input
                            id={`contrib-${a.id}`}
                            inputMode="decimal"
                            prefix="$"
                            placeholder="0.00"
                            className="font-mono tabular text-right"
                            value={contributions[a.id] ?? ""}
                            onChange={(e) => setContributions((c) => ({ ...c, [a.id]: e.target.value }))}
                          />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )
        )}

        {/* Add an account without leaving the check-in */}
        {adding ? (
          <div className="flex flex-col gap-3 rounded-card bg-surface p-6 sm:flex-row sm:items-end">
            <Field
              label="Account name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Credit card"
              containerClassName="flex-1"
            />
            <div className="flex flex-col gap-2">
              <label htmlFor="new-category" className="pl-1 text-label text-ink-muted">
                Type
              </label>
              <select
                id="new-category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as Category)}
                className="h-control rounded-full border border-control-edge bg-surface px-5 text-body text-ink"
              >
                <option value="Cash">Cash</option>
                <option value="Investment">Investment</option>
                <option value="Liability">Debt</option>
              </select>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setAdding(false)}>
                Cancel
              </Button>
              <Button onClick={addAccount} disabled={!newName.trim()}>
                Add
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="outline" className="self-start" onClick={() => setAdding(true)}>
            <Plus aria-hidden="true" />
            Add an account
          </Button>
        )}

        <section className="flex flex-col gap-6 rounded-card bg-surface p-6">
          <Field
            label="Income this week"
            hint="What landed in your accounts from pay or other income. $0 is fine: no-pay weeks still count."
            figure
            prefix="$"
            placeholder="0.00"
            value={income}
            onChange={(e) => setIncome(e.target.value)}
          />

          {!data.is_first && (
            <ChipToggleGroup label="Anything unusual this week? (optional)">
              {CHIPS.map((c) => (
                <ChipToggle
                  key={c.id}
                  pressed={chips.includes(c.id)}
                  onPressedChange={(on) =>
                    setChips((prev) => (on ? [...prev, c.id] : prev.filter((x) => x !== c.id)))
                  }
                >
                  {c.label}
                </ChipToggle>
              ))}
            </ChipToggleGroup>
          )}

          {showNote ? (
            <div className="flex flex-col gap-2">
              <label htmlFor="checkin-note" className="pl-1 text-label text-ink-muted">
                A note to read back later (optional)
              </label>
              <textarea
                id="checkin-note"
                rows={2}
                maxLength={NOTE_MAX}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Started a new job."
                className="w-full resize-none rounded-[20px] border border-control-edge bg-surface px-5 py-3 text-body text-ink placeholder:text-ink-muted"
              />
              <p className="text-right text-caption font-normal text-ink-muted">
                {note.length}/{NOTE_MAX}
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowNote(true)}
              className="self-start text-body-sm font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
            >
              Add a note
            </button>
          )}
        </section>

        {saveError && (
          <p role="alert" className="rounded-[20px] bg-loss-soft px-5 py-3 text-body-sm text-loss">
            {saveError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/dashboard" className="text-body-sm text-ink-muted hover:text-ink">
            Not now
          </Link>
          <div className="flex items-center gap-4">
            {!data.is_first && (
              <span className="text-body-sm text-ink-muted" aria-live="polite">
                {changedCount === 0 ? "No balances changed" : `${changedCount} changed`}
              </span>
            )}
            <Button onClick={save} disabled={saving || data.accounts.length === 0}>
              {saving ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              {saving ? "Saving…" : "Save check-in"}
            </Button>
          </div>
        </div>
        {data.accounts.length === 0 && (
          <p className="text-body-sm text-ink-muted">Add at least one account to check in.</p>
        )}
      </div>
    </main>
  );
}
