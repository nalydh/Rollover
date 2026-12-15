"use client";

import { useState } from "react";
import { PiggyBank, ShoppingBag } from "lucide-react";
import { StreakBadge } from "@/components/ui/streak-badge";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { formatCompact } from "@/components/ui/amount";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { CHIPS, formatWeekOf, type Recap } from "@/lib/checkin";
import { money } from "@/lib/utils";
import { InsightCard } from "./InsightCard";
import { NetWorthVsCash } from "./NetWorthVsCash";

/*
RecapView: the Your-week recap, shown the moment a check-in saves.
Spend against your average, money paid to your future, net worth, the
streak flame and one insight. Week 1 has no spend yet, so it says what
next week unlocks instead.
*/
export function RecapView({ recap: initial, nextDay }: { recap: Recap; nextDay: string }) {
  const authFetch = useAuthFetch();
  const [recap, setRecap] = useState(initial);
  const [saving, setSaving] = useState(false);

  const isUnusual =
    recap.spend !== null && recap.average_weekly_spend !== null && recap.spend > 1.5 * recap.average_weekly_spend;

  async function toggleSkip() {
    setSaving(true);
    try {
      const res = await authFetch(`/check-ins/${recap.check_in_id}`, {
        method: "PATCH",
        body: JSON.stringify({ skip_from_averages: !recap.skip_from_averages }),
      });
      if (res.ok) {
        const data = await res.json();
        setRecap((r) => ({ ...r, skip_from_averages: data.skip_from_averages }));
      }
    } finally {
      setSaving(false);
    }
  }

  const chipLabels = recap.chips.map((c) => CHIPS.find((x) => x.id === c)?.label).filter(Boolean);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-caption uppercase tracking-[0.12em] text-ink-muted">
            Your week · {formatWeekOf(recap.week_of)}
          </p>
          <h1 className="mt-2 font-display text-[40px] font-bold leading-[44px] tracking-[-0.03em] text-ink">
            {recap.is_baseline ? "Your starting point is in." : "Here's your week."}
          </h1>
        </div>
        <StreakBadge weeks={recap.streak} />
      </header>

      <NetWorthVsCash
        netWorth={recap.net_worth}
        netWorthChange={recap.net_worth_change}
        cashYouCanUse={recap.cash_you_can_use}
        weeksOfCover={recap.weeks_of_cover}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <StatCard
          title="Spend this week"
          icon={<ShoppingBag />}
          value={recap.spend !== null ? `$${formatCompact(Math.max(recap.spend, 0))}` : "—"}
          srValue={recap.spend !== null ? `$${money(Math.max(recap.spend, 0))}` : "Not available yet"}
          delta={
            recap.spend !== null ? (
              <Badge tone="neutral">Estimate</Badge>
            ) : undefined
          }
        >
          <p className="text-body-sm text-ink-muted">
            {recap.is_baseline
              ? `Check in again next ${nextDay} and Rollover works out what you spent from your balances. No receipts needed.`
              : recap.spend === null
                ? "Not enough information for this gap. Your next check-in sets things straight."
                : recap.average_weekly_spend !== null
                  ? `Your usual week is about $${formatCompact(recap.average_weekly_spend)}.${
                      recap.weeks_covered > 1 ? ` Spread over the ${recap.weeks_covered} weeks since you last checked in.` : ""
                    }`
                  : "Worked out from your balances. Your average appears after a few more weeks."}
          </p>
          {chipLabels.length > 0 && (
            <p className="text-body-sm text-ink-muted">This week: {chipLabels.join(", ")}</p>
          )}
          {isUnusual && (
            <button
              type="button"
              onClick={toggleSkip}
              disabled={saving}
              className="self-start text-body-sm font-medium text-ink underline underline-offset-4 hover:text-ink-muted disabled:opacity-45"
            >
              {recap.skip_from_averages ? "Count this week in my averages" : "Leave this week out of my averages"}
            </button>
          )}
        </StatCard>

        <StatCard
          title="Paid to your future"
          icon={<PiggyBank />}
          value={`$${formatCompact(Math.max(recap.paid_to_future ?? 0, 0))}`}
          srValue={`$${money(Math.max(recap.paid_to_future ?? 0, 0))}`}
        >
          <p className="text-body-sm text-ink-muted">
            {recap.is_baseline
              ? "Your first payment to your future lands next week."
              : recap.paid_to_future !== null && recap.paid_to_future < 0
                ? "This week drew a little on what you'd put aside. That's what it's there for."
                : recap.income <= 0
                  ? "No pay this week, and it still counts."
                  : recap.paid_to_future_total > 0
                    ? `So far: $${money(recap.paid_to_future_total)} paid to your future.`
                    : "The part of your pay that stayed yours this week."}
          </p>
        </StatCard>
      </div>

      <InsightCard insight={recap.insight} />

      {recap.is_baseline && recap.net_worth < 0 && (
        <p className="text-body-sm text-ink-muted">
          Starting below zero is normal with student debt. What matters is the trend from here.
        </p>
      )}
    </div>
  );
}
