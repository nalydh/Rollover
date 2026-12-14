import * as React from "react"

import { cn } from "@/lib/utils"

/*
StatCard (Rollover design system):
  A card that opens with one number. Icon chip, Title Case title, then the
  value in Space Grotesk with its unit beside it and an optional delta badge.
  Cards are flat: `surface` in light (no border, no shadow), with a visible
  `card-edge` in dark. One `night` card per row at most.

  When `value` is compact ($48.2k), pass the exact amount as `srValue` so
  screen readers hear the full figure.
*/
export interface StatCardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: string
  icon?: React.ReactNode
  value?: React.ReactNode
  /** Exact value read to screen readers when `value` is abbreviated. */
  srValue?: string
  unit?: React.ReactNode
  /** Usually a <Badge> with a trend, or an <Amount>. */
  delta?: React.ReactNode
  aside?: { label: React.ReactNode; value: React.ReactNode }
  tone?: "light" | "night" | "lime"
  large?: boolean
  /** Optional control in the header, e.g. a menu button (needs its own aria-label). */
  action?: React.ReactNode
}

const tones = {
  light: { card: "bg-surface text-ink border-card-edge", chip: "bg-surface-sunken text-ink", muted: "text-ink-muted" },
  night: { card: "bg-night text-on-night border-transparent", chip: "bg-night-raised text-on-night", muted: "text-on-night-muted" },
  lime: { card: "bg-lime text-on-lime border-transparent", chip: "bg-ink/10 text-on-lime", muted: "text-on-lime" },
}

export function StatCard({
  title,
  icon,
  value,
  srValue,
  unit,
  delta,
  aside,
  tone = "light",
  large = false,
  action,
  className,
  children,
  ...props
}: StatCardProps) {
  const t = tones[tone]
  const headingId = React.useId()
  return (
    <section
      aria-labelledby={headingId}
      className={cn("flex flex-col gap-6 rounded-card border p-6", t.card, className)}
      {...props}
    >
      <header className="flex items-center gap-3">
        {icon && (
          <span
            aria-hidden="true"
            className={cn("inline-flex size-chip shrink-0 items-center justify-center rounded-full [&_svg]:size-5", t.chip)}
          >
            {icon}
          </span>
        )}
        <h3 id={headingId} className="flex-1 text-title">
          {title}
        </h3>
        {action}
      </header>

      {value != null && (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-start gap-2">
            <span className={cn("font-display tabular", large ? "text-stat-xl" : "text-stat")}>
              <span aria-hidden={srValue ? true : undefined}>{value}</span>
              {srValue && <span className="sr-only">{srValue}</span>}
            </span>
            {unit && <span className={cn("self-end pb-1.5 text-body-sm", t.muted)}>{unit}</span>}
            {delta && <span className="-mt-1.5">{delta}</span>}
          </div>
          {aside && (
            <div className="text-right text-body-sm">
              <div className={t.muted}>{aside.label}</div>
              <div className="font-medium">{aside.value}</div>
            </div>
          )}
        </div>
      )}
      {children}
    </section>
  )
}
