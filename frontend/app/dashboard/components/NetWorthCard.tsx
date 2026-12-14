"use client";

import React, { useState, useEffect } from "react";
import { money } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useAuthFetch } from "@/hooks/useAuthFetch";

interface Snapshot {
  id: number;
  snapshot_date: string;
  total_cash: number;
  total_investments: number;
  total_liabilities: number;
  total_assets: number;
  net_worth: number;
}

export function NetWorthCard({ onReady }: { onReady?: () => void }) {
  const authFetch = useAuthFetch();
  const [latest, setLatest] = useState<Snapshot | null>(null);
  const [previous, setPrevious] = useState<Snapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    authFetch("/snapshots/")
      .then((r) => r.json())
      .then((snapshots: Snapshot[]) => {
        if (!Array.isArray(snapshots) || snapshots.length === 0) {
          setLatest(null);
          return;
        }
        setLatest(snapshots[snapshots.length - 1]);
        if (snapshots.length >= 2) {
          setPrevious(snapshots[snapshots.length - 2]);
        }
      })
      .catch((err) => console.error("Error fetching snapshots:", err))
      .finally(() => { setIsLoading(false); onReady?.(); });
  }, [authFetch]);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground text-sm">
          Loading net worth…
        </CardContent>
      </Card>
    );
  }

  if (!latest) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Net Worth</CardTitle>
        </CardHeader>
        <CardContent className="text-center text-muted-foreground text-sm pb-6">
          <p>No snapshots yet.</p>
          <p className="mt-1">Complete your first monthly check-in to see your net worth here.</p>
        </CardContent>
      </Card>
    );
  }

  const change = previous ? latest.net_worth - previous.net_worth : null;
  const changePct = previous && previous.net_worth !== 0
    ? ((change! / Math.abs(previous.net_worth)) * 100)
    : null;

  const isPositive = change !== null && change > 0;
  const isNegative = change !== null && change < 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Net Worth</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Big number */}
        <div>
          <p className={`text-3xl font-bold tracking-tight ${latest.net_worth >= 0 ? "text-gain" : "text-loss"}`}>
            ${money(latest.net_worth)}
          </p>
          {change !== null && (
            <div className={`flex items-center gap-1 mt-1 text-sm font-medium ${isPositive ? "text-gain" : isNegative ? "text-loss" : "text-muted-foreground"}`}>
              {isPositive ? <TrendingUp className="h-4 w-4" /> : isNegative ? <TrendingDown className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
              <span>
                {isPositive ? "+" : ""}
                ${money(change)}
              </span>
              {changePct !== null && (
                <span className="text-muted-foreground">
                  ({isPositive ? "+" : ""}{changePct.toFixed(1)}%)
                </span>
              )}
              <span className="text-muted-foreground">vs last month</span>
            </div>
          )}
        </div>

        {/* Breakdown */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-md bg-gain-soft dark:bg-action/30 px-3 py-2">
            <p className="text-muted-foreground text-xs">Cash</p>
            <p className="font-semibold text-gain dark:text-gain">
              ${money(latest.total_cash)}
            </p>
          </div>
          <div className="rounded-md bg-lavender-soft dark:bg-lavender-strong/30 px-3 py-2">
            <p className="text-muted-foreground text-xs">Investments</p>
            <p className="font-semibold text-lavender-strong dark:text-lavender-strong">
              ${money(latest.total_investments)}
            </p>
          </div>
          <div className="rounded-md bg-surface-sunken dark:bg-warn/30 px-3 py-2">
            <p className="text-muted-foreground text-xs">Assets</p>
            <p className="font-semibold text-warn dark:text-warn">
              ${money(latest.total_assets)}
            </p>
          </div>
          <div className="rounded-md bg-loss-soft dark:bg-loss/30 px-3 py-2">
            <p className="text-muted-foreground text-xs">Liabilities</p>
            <p className="font-semibold text-loss dark:text-loss">
              -${money(latest.total_liabilities)}
            </p>
          </div>
        </div>

        {/* Last updated */}
        <p className="text-xs text-muted-foreground text-right">
          Last snapshot: {new Date(latest.snapshot_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </p>
      </CardContent>
    </Card>
  );
}
