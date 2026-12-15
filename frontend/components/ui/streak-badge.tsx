import * as React from "react"
import { Flame, Snowflake } from "lucide-react"

import { cn } from "@/lib/utils"

/*
StreakBadge (Rollover design system):
  The flame is the only celebratory glyph, reserved for the check-in streak.
  The count is always written out ("12-week streak"), so the badge never
  relies on the icon or its colour. A frozen streak says so in words.
*/
export interface StreakBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  weeks: number
  /** A streak freeze covered a missed week. */
  frozen?: boolean
  /** Hide the word "streak" visually (still read to screen readers). */
  compact?: boolean
}

export function StreakBadge({ weeks, frozen = false, compact = false, className, ...props }: StreakBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full bg-surface-sunken px-3 font-display text-[14px] font-medium text-ink",
        className
      )}
      {...props}
    >
      {frozen ? (
        <Snowflake className="size-4 text-ink-muted" aria-hidden="true" />
      ) : (
        <Flame className="size-4 fill-streak text-streak" aria-hidden="true" />
      )}
      {compact ? (
        <>
          <span className="tabular">{weeks}</span>
          <span className="sr-only">-week streak</span>
        </>
      ) : (
        <span className="tabular">{weeks}-week streak</span>
      )}
      {frozen && <span className={cn(compact ? "sr-only" : "text-ink-muted")}>(frozen)</span>}
    </span>
  )
}
