import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { TrendingDown, TrendingUp } from "lucide-react"

import { cn } from "@/lib/utils"

/*
Badge (Rollover design system):
  Small pill for deltas, counts and status. Lime is the brand signal (fill
  only, with on-lime text). Gain and loss badges always carry a trend icon so
  the meaning is not colour alone.
*/
const badgeVariants = cva(
  "inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full px-2.5 font-display text-xs font-semibold leading-none [&_svg]:size-[13px] [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        lime: "bg-lime text-on-lime",
        lavender: "bg-lavender text-on-lavender",
        gain: "bg-gain-soft text-gain",
        loss: "bg-loss-soft text-loss",
        neutral: "bg-surface-sunken text-ink-muted",
        warn: "bg-surface-sunken text-warn",
      },
    },
    defaultVariants: { tone: "lime" },
  }
)

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  trend?: "up" | "down"
}

export function Badge({ tone, trend, className, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...props}>
      {trend === "up" && <TrendingUp aria-hidden="true" />}
      {trend === "down" && <TrendingDown aria-hidden="true" />}
      {children}
    </span>
  )
}

export { badgeVariants }
