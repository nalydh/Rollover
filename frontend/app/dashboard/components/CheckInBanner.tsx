"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CalendarClock, ArrowRight } from "lucide-react";
import { useAuthFetch } from "@/hooks/useAuthFetch";

export function CheckInBanner() {
  const authFetch = useAuthFetch();
  const [shouldShow, setShouldShow] = useState(false);
  const [daysSince, setDaysSince] = useState<number | null>(null);

  useEffect(() => {
    async function checkSnapshots() {
      try {
        const res = await authFetch("/snapshots/");
        const snapshots = await res.json();

        if (!Array.isArray(snapshots) || snapshots.length === 0) {
          setShouldShow(true);
          return;
        }

        const latest = snapshots[snapshots.length - 1];
        const latestDate = new Date(latest.snapshot_date);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - latestDate.getTime()) / (1000 * 60 * 60 * 24));

        setDaysSince(diffDays);
        if (diffDays >= 30) setShouldShow(true);
      } catch (err) {
        console.error("Error checking snapshots:", err);
      }
    }
    checkSnapshots();
  }, [authFetch]);

  if (!shouldShow) return null;

  return (
    <div className="rounded-lg border border-warn/40 bg-surface-sunken dark:border-warn/40 dark:bg-warn/40 p-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-sunken dark:bg-warn">
          <CalendarClock className="h-5 w-5 text-warn dark:text-warn" />
        </div>
        <div>
          <p className="text-sm font-semibold text-warn dark:text-warn">
            Time for your Monthly Check-In!
          </p>
          <p className="text-sm text-warn dark:text-warn">
            {daysSince !== null
              ? `It's been ${daysSince} days since your last snapshot. Update your balances to see your new net worth.`
              : "You haven't recorded a snapshot yet. Complete your first check-in to start tracking your net worth."}
          </p>
        </div>
      </div>
      <Button asChild size="sm" className="shrink-0 bg-warn hover:bg-warn text-on-night">
        <Link href="/check-in">
          Check In
          <ArrowRight className="h-4 w-4 ml-1" />
        </Link>
      </Button>
    </div>
  );
}
