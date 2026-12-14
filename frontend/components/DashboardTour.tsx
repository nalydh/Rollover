"use client";

import React, { useState, useEffect, useRef } from "react";
import { Joyride, EVENTS, STATUS } from "react-joyride";
import { useAuthFetch } from "@/hooks/useAuthFetch";

// Custom modern tooltip component for the tour
function CustomTooltip({ index, step, skipProps, primaryProps, tooltipProps, backProps, isLastStep }: any) {
  return (
    <div
      {...tooltipProps}
      className="bg-surface/95 backdrop-blur-md border border-line/60 shadow-2xl rounded-2xl w-[340px] p-6 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-300"
    >
      {step.title && (
        <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-night to-night">
          {step.title}
        </h3>
      )}
      <div className="text-ink-muted text-[15px] leading-relaxed">{step.content}</div>

      <div className="flex items-center justify-between mt-2 pt-4 border-t border-line">
        <button
          {...skipProps}
          className="text-sm text-ink-muted hover:text-ink-muted font-medium transition-colors"
        >
          Skip Tour
        </button>
        <div className="flex gap-2">
          {index > 0 && (
            <button
              {...backProps}
              className="px-4 py-2 text-sm font-semibold text-gain bg-gain-soft hover:bg-gain-soft rounded-xl transition-all"
            >
              Back
            </button>
          )}
          <button
            {...primaryProps}
            className="px-5 py-2 text-sm font-semibold text-on-night bg-gradient-to-r from-night to-night hover:from-night hover:to-night rounded-xl shadow-lg relative overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {isLastStep ? "Finish" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}

interface DashboardTourProps {
  run: boolean;
  onFinish: () => void;
}

export default function DashboardTour({ run, onFinish }: DashboardTourProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [steps] = useState<any[]>([
    {
      target: "body",
      placement: "center",
      title: "Welcome to Rollover",
      content:
        "Once a week you type in your balances. Rollover works out the rest, then you get on with your week.",
    },
    {
      target: "#tour-this-week",
      title: "Your weekly check-in",
      content:
        "This card shows when your check-in is due. Balances come pre-filled from last week, so most check-ins take a minute or two. Weeks with no pay still count.",
      placement: "left",
    },
    {
      target: "#tour-net-worth",
      title: "Net worth and cash you can use",
      content:
        "Net worth is everything you own minus what you owe. Cash you can use is shown in weeks of your usual spend, so you know how long you're covered.",
      placement: "bottom",
    },
    {
      target: "#tour-account-ledger",
      title: "Your accounts",
      content:
        "Add or rename accounts here: everyday, savings, investments and debts like HECS. Your check-in asks for each one's balance.",
      placement: "top",
    },
    {
      target: "#tour-asset-ledger",
      title: "Your collection",
      content:
        "Track cards, sealed product or anything else you own: what you paid, what it's worth, and your profit or loss. Revalued monthly, not weekly.",
      placement: "top",
    },
  ]);

  const authFetch = useAuthFetch();
  const completedRef = useRef(false);

  // v3 renamed the `callback` prop to `onEvent`; the old prop is silently
  // ignored, which left tutorial_completed forever false in the DB.
  const handleEvent = async (data: any) => {
    if (data.type !== EVENTS.TOUR_END || completedRef.current) return;
    if (data.status !== STATUS.FINISHED && data.status !== STATUS.SKIPPED) return;
    completedRef.current = true;

    try {
      const res = await authFetch("/budget/preferences", {
        method: "PUT",
        body: JSON.stringify({ tutorial_completed: true }),
      });
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        console.error("Failed to persist tutorial completion:", res.status, detail);
      }
    } catch (e) {
      console.error("Failed to update tutorial completion status:", e);
    }
    onFinish();
  };

  if (!mounted) return null;

  return (
    <Joyride
      onEvent={handleEvent}
      continuous
      run={run}
      steps={steps}
      tooltipComponent={CustomTooltip}
      options={{
        skipBeacon: true,
        buttons: ["back", "primary", "skip"],
      }}
    />
  );
}
