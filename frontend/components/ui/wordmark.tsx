import * as React from "react"

import { cn } from "@/lib/utils"

/*
Wordmark (Rollover design system):
  Lowercase "rollover" in Space Grotesk Bold, with the first o drawn as a
  four-segment loop: one week rolling into the next. The current-week segment
  is lavender on light grounds and lime on dark. Read as "Rollover".
*/
const RING = [
  "M7.71 1.46A4.85 4.85 0 0 1 10.54 4.29",
  "M10.54 7.71A4.85 4.85 0 0 1 7.71 10.54",
  "M4.29 10.54A4.85 4.85 0 0 1 1.46 7.71",
  "M1.46 4.29A4.85 4.85 0 0 1 4.29 1.46",
]

export interface WordmarkProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** "light" for light grounds, "night" for dark ones. */
  tone?: "light" | "night"
  size?: "md" | "lg"
}

export function Wordmark({ tone = "light", size = "md", className, ...props }: WordmarkProps) {
  const ink = tone === "night" ? "text-on-night" : "text-ink"
  const now = tone === "night" ? "stroke-lime" : "stroke-lavender"
  return (
    <span
      role="img"
      aria-label="Rollover"
      className={cn(
        "inline-flex items-baseline font-display font-bold leading-none tracking-[-0.04em]",
        size === "lg" ? "text-[34px]" : "text-[22px]",
        ink,
        className
      )}
      {...props}
    >
      <span aria-hidden="true">r</span>
      <svg viewBox="0 0 12 12" aria-hidden="true" className="mx-[0.03em] size-[0.5em] shrink-0 overflow-visible">
        {RING.map((d, i) => (
          <path
            key={d}
            d={d}
            fill="none"
            strokeWidth={2.3}
            strokeLinecap="round"
            className={i === RING.length - 1 ? now : "stroke-current"}
          />
        ))}
      </svg>
      <span aria-hidden="true">llover</span>
    </span>
  )
}
