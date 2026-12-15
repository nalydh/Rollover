"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StreakBadge } from "@/components/ui/streak-badge";
import { formatCompact } from "@/components/ui/amount";
import { InsightCard } from "@/components/checkin/InsightCard";
import { NetWorthVsCash } from "@/components/checkin/NetWorthVsCash";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { dayName, formatTime, type CheckInSummary } from "@/lib/checkin";

/*
The top of the dashboard: the weekly check-in status, net worth next to the
cash you can actually use, and the latest insight. Everything else on the
dashboard is a layer underneath.
*/
export function ThisWeek({ onReady }: { onReady?: () => void }) {
  const authFetch = useAuthFetch();
  const [summary, setSummary] = useState<CheckInSummary | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    authFetch("/check-ins/summary")
      .then(async (res) => {
        if (!res.ok) throw new Error("summary");
        setSummary(await res.json());
      })
      .catch(() => setFailed(true))
      .finally(() => onReady?.());
    // onReady is stable from the parent; fetch once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authFetch]);

  if (failed) {
    return (
      <p className="rounded-card bg-surface p-6 text-body-sm text-ink-muted">
        We couldn't load this week's summary. Refresh to try again.
      </p>
    );
  }
  if (!summary) return <div className="h-64 rounded-card bg-surface" aria-hidden="true" />;

  const day = dayName(summary.check_in_day);
  const latest = summary.latest;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div id="tour-net-worth" className="flex flex-col gap-6 lg:col-span-8" style={{ scrollMarginTop: "80px" }}>
        <NetWorthVsCash
          netWorth={summary.net_worth}
          netWorthChange={summary.net_worth_change}
          cashYouCanUse={summary.cash_you_can_use}
          weeksOfCover={summary.weeks_of_cover}
        />
        {latest && <InsightCard insight={latest.insight} />}
      </div>

      <section
        id="tour-this-week"
        aria-labelledby="this-week-title"
        className="order-first flex flex-col gap-5 rounded-card bg-surface p-6 lg:order-none lg:col-span-4"
        style={{ scrollMarginTop: "80px" }}
      >
        <header className="flex items-center gap-3">
          <span aria-hidden="true" className="inline-flex size-chip items-center justify-center rounded-full bg-surface-sunken">
            <CalendarCheck className="size-5" />
          </span>
          <h2 id="this-week-title" className="flex-1 font-display text-title text-ink">
            This week
          </h2>
          {summary.streak > 0 && <StreakBadge weeks={summary.streak} compact />}
        </header>

        {summary.done_this_week ? (
          <>
            <p className="font-display text-heading text-ink">You're done for this week.</p>
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-caption font-normal text-ink-muted">Spend</dt>
                <dd className="font-display text-title tabular text-ink">
                  {latest?.spend != null ? `$${formatCompact(Math.max(latest.spend, 0))}` : "Next week"}
                </dd>
              </div>
              <div>
                <dt className="text-caption font-normal text-ink-muted">Paid to your future</dt>
                <dd className="font-display text-title tabular text-ink">
                  {latest?.paid_to_future != null ? `$${formatCompact(Math.max(latest.paid_to_future, 0))}` : "Next week"}
                </dd>
              </div>
            </dl>
            <p className="text-body-sm text-ink-muted">
              Next check-in: {day} at {formatTime(summary.check_in_time)}.
            </p>
            <Button asChild variant="outline" className="self-start">
              <Link href="/check-in">See your recap</Link>
            </Button>
          </>
        ) : (
          <>
            <p className="font-display text-heading text-ink">
              {summary.has_check_ins ? "Your check-in is ready." : "Do your first check-in."}
            </p>
            <p className="text-body-sm text-ink-muted">
              {summary.has_check_ins
                ? "Your balances are filled in from last week. It takes about two minutes."
                : "Type in today's balances to set your starting point. About three minutes."}
            </p>
            <Button asChild variant="accent" className="self-start">
              <Link href="/check-in">
                Start check-in
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <p className="text-caption font-normal text-ink-muted">Your check-in day is {day}.</p>
          </>
        )}

        {summary.savings_rate_4w !== null && summary.planned_savings_pct !== null && (
          <p className="border-t border-line pt-4 text-body-sm text-ink-muted">
            Last 4 weeks you kept {Math.max(Math.round(summary.savings_rate_4w), 0)}% of your pay. Your plan is{" "}
            {Math.round(summary.planned_savings_pct)}%.
          </p>
        )}
      </section>
    </div>
  );
}
