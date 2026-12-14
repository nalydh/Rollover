"use client";

import { useState } from "react";
import { Plus, Wallet, TrendingUp, PiggyBank, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { Amount, formatCompact } from "@/components/ui/amount";
import { StatCard } from "@/components/ui/stat-card";
import { ChipToggle, ChipToggleGroup } from "@/components/ui/chip-toggle";
import { StreakBadge } from "@/components/ui/streak-badge";
import { Wordmark } from "@/components/ui/wordmark";
import { money } from "@/lib/utils";

const CHIPS = ["Big purchase", "Gift", "Bill", "Moved money to investments", "Sold an item"];

export default function DesignSystemPreview() {
  const [chips, setChips] = useState<string[]>(["Bill"]);
  const [balance, setBalance] = useState("1240.50");

  return (
    <main className="mx-auto max-w-6xl px-6 pb-24 pt-28">
      <h1 className="text-display-xl">Components</h1>
      <p className="mt-2 text-body text-ink-muted">
        The Rollover design system as built in the app. Example figures only.
      </p>

      <section aria-labelledby="ds-buttons" className="mt-12 space-y-4">
        <h2 id="ds-buttons" className="text-heading">Buttons</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Start check-in</Button>
          <Button variant="accent">
            <Plus aria-hidden="true" /> Add account
          </Button>
          <Button variant="secondary">Cancel</Button>
          <Button variant="ghost">Skip</Button>
          <Button variant="destructive">Delete account</Button>
          <Button variant="link">See all weeks</Button>
          <Button size="icon" variant="ghost" aria-label="More options">
            <MoreVertical aria-hidden="true" />
          </Button>
          <Button disabled>Saving</Button>
          <Button size="sm">Small</Button>
        </div>
      </section>

      <section aria-labelledby="ds-fields" className="mt-12 space-y-4">
        <h2 id="ds-fields" className="text-heading">Fields</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          <Field
            label="Everyday account"
            prefix="$"
            figure
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            hint={`Last week $${money(1180.2)}`}
          />
          <Field label="Income this week" prefix="$" figure placeholder="0.00" hint="$0 is a valid week" />
          <Field
            label="Savings account"
            prefix="$"
            figure
            defaultValue="abc"
            error="Enter a number, like 250 or 250.50"
          />
        </div>
      </section>

      <section aria-labelledby="ds-chips" className="mt-12 space-y-4">
        <h2 id="ds-chips" className="text-heading">Chips</h2>
        <ChipToggleGroup label="Anything unusual this week?">
          {CHIPS.map((c) => (
            <ChipToggle
              key={c}
              pressed={chips.includes(c)}
              onPressedChange={(on) =>
                setChips((prev) => (on ? [...prev, c] : prev.filter((x) => x !== c)))
              }
            >
              {c}
            </ChipToggle>
          ))}
        </ChipToggleGroup>
      </section>

      <section aria-labelledby="ds-cards" className="mt-12 space-y-4">
        <h2 id="ds-cards" className="text-heading">Cards, badges and amounts</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <StatCard
            title="Net Worth"
            icon={<Wallet />}
            value={`$${formatCompact(48213.07)}`}
            srValue={`$${money(48213.07)}`}
            delta={
              <Badge tone="lime" trend="up">
                +2.4%
              </Badge>
            }
            aside={{ label: "This week", value: <Amount value={1130.4} /> }}
            large
          />
          <StatCard
            tone="night"
            title="Spent This Week"
            icon={<TrendingUp />}
            value={`$${money(340)}`}
            unit="estimated"
            aside={{ label: "8-week average", value: `$${money(385)}` }}
          />
          <StatCard
            tone="lime"
            title="Your Future"
            icon={<PiggyBank />}
            value={`$${money(3260)}`}
            delta={<Badge tone="lavender">+$80</Badge>}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="gain" trend="up">
            +$412
          </Badge>
          <Badge tone="loss" trend="down">
            {"−"}$96
          </Badge>
          <Badge tone="neutral">No change</Badge>
          <Badge tone="warn">Check-in overdue</Badge>
          <Amount value={-96.5} />
          <Amount value={412} />
          <StreakBadge weeks={12} />
          <StreakBadge weeks={12} frozen />
          <StreakBadge weeks={1} compact />
        </div>
      </section>

      <section aria-labelledby="ds-brand" className="mt-12 space-y-4">
        <h2 id="ds-brand" className="text-heading">Wordmark and type</h2>
        <div className="flex flex-wrap items-center gap-6">
          <Wordmark size="lg" />
          <span className="rounded-card bg-night px-6 py-4">
            <Wordmark tone="night" size="lg" />
          </span>
        </div>
        <p className="font-display text-stat-xl">$48.2k</p>
        <p className="font-mono text-figure tabular">$48,213.07</p>
        <p className="text-body">Inter for body copy: here&apos;s your week, in one line.</p>
      </section>
    </main>
  );
}
