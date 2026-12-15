import { Wallet } from "lucide-react";
import { Amount, formatCompact } from "@/components/ui/amount";
import { cn, money } from "@/lib/utils";

/*
NetWorthVsCash: the headline view. Net worth next to the cash you can
actually use, with that cash shown in weeks of your usual spend so you know
how long you're covered. A night card: one per row at most.
*/
export interface NetWorthVsCashProps {
  netWorth: number;
  netWorthChange: number | null;
  cashYouCanUse: number;
  weeksOfCover: number | null;
  className?: string;
}

function signed(n: number) {
  return `${n < 0 ? "−" : ""}$${formatCompact(n)}`;
}

export function NetWorthVsCash({ netWorth, netWorthChange, cashYouCanUse, weeksOfCover, className }: NetWorthVsCashProps) {
  return (
    <section
      aria-labelledby="nw-cash-title"
      className={cn("grid gap-6 rounded-card bg-night p-6 text-on-night sm:grid-cols-2", className)}
    >
      <h2 id="nw-cash-title" className="sr-only">
        Net worth and cash you can use
      </h2>
      <div className="flex flex-col gap-2">
        <p className="text-label text-on-night-muted">Net worth</p>
        <p className="font-display text-stat-xl tabular">
          <span aria-hidden="true">{signed(netWorth)}</span>
          <span className="sr-only">{`${netWorth < 0 ? "minus " : ""}$${money(Math.abs(netWorth))}`}</span>
        </p>
        {netWorthChange !== null ? (
          <p className="text-body-sm text-on-night-muted">
            <Amount
              value={netWorthChange}
              className={cn(netWorthChange > 0 && "text-lime", netWorthChange < 0 && "text-coral")}
            />{" "}
            since your last check-in
          </p>
        ) : (
          <p className="text-body-sm text-on-night-muted">Everything you own, minus what you owe.</p>
        )}
      </div>

      <div className="flex flex-col gap-2 rounded-[20px] bg-night-raised p-5">
        <p className="flex items-center gap-2 text-label text-on-night-muted">
          <Wallet className="size-4" aria-hidden="true" />
          Cash you can use
        </p>
        <p className="font-display text-stat tabular">${formatCompact(cashYouCanUse)}</p>
        {weeksOfCover !== null ? (
          <p className="text-body-sm">
            <span className="inline-flex items-center rounded-full bg-lime px-2.5 py-0.5 font-display text-xs font-semibold text-on-lime">
              About {weeksOfCover < 10 ? weeksOfCover.toFixed(1).replace(/\.0$/, "") : Math.round(weeksOfCover)}{" "}
              {weeksOfCover === 1 ? "week" : "weeks"}
            </span>{" "}
            <span className="text-on-night-muted">at your usual spend</span>
          </p>
        ) : (
          <p className="text-body-sm text-on-night-muted">
            After your second check-in, this shows how many weeks it covers.
          </p>
        )}
      </div>
    </section>
  );
}
