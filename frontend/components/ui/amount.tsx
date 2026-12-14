import * as React from "react"
import { TrendingDown, TrendingUp } from "lucide-react"

import { cn, money } from "@/lib/utils"

/*
Amount (Rollover design system):
  A money change shown the way the design system asks: a + or − sign (a real
  minus, U+2212), a trend icon, and gain or loss colour. Colour is never the
  only signal, so screen readers hear "up" or "down" as well.
  Use `compact` in cards ($48.2k); screen readers still get the exact figure.
*/
export interface AmountProps extends React.HTMLAttributes<HTMLSpanElement> {
  value: number
  /** Show a + / − sign, trend icon and gain/loss colour. Default true. */
  signed?: boolean
  /** Compact form for cards, e.g. $48.2k. */
  compact?: boolean
  /** Hide the trend icon (the sign and words are kept). */
  hideIcon?: boolean
}

export function formatCompact(n: number): string {
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return `${(abs / 1_000_000).toFixed(1).replace(/\.0$/, "")}m`
  if (abs >= 1_000) return `${(abs / 1_000).toFixed(1).replace(/\.0$/, "")}k`
  return money(abs)
}

export function Amount({ value, signed = true, compact = false, hideIcon = false, className, ...props }: AmountProps) {
  const safe = Number.isFinite(value) ? value : 0
  const up = safe > 0
  const down = safe < 0
  const sign = signed ? (up ? "+" : down ? "−" : "") : down ? "−" : ""
  const shown = `${sign}$${compact ? formatCompact(safe) : money(Math.abs(safe))}`
  const spoken = `${signed ? (up ? "up " : down ? "down " : "") : down ? "minus " : ""}$${money(Math.abs(safe))}`
  const Icon = up ? TrendingUp : TrendingDown

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-display tabular",
        signed && up && "text-gain",
        signed && down && "text-loss",
        className
      )}
      {...props}
    >
      {signed && (up || down) && !hideIcon && <Icon className="size-[1em] shrink-0" aria-hidden="true" />}
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{spoken}</span>
    </span>
  )
}
