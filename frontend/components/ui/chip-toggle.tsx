"use client"

import * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

/*
ChipToggle (Rollover design system):
  On/off pills, such as the weekly check-in's "anything unusual?" chips.
  Each chip is a real button with aria-pressed, so keyboards and screen
  readers know its state; the selected state also shows a check icon, not
  only a colour change. Wrap chips in ChipToggleGroup to give the set a name.
*/
export interface ChipToggleGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Visible name of the group, e.g. "Anything unusual this week?" */
  label: React.ReactNode
}

export function ChipToggleGroup({ label, className, children, ...props }: ChipToggleGroupProps) {
  const labelId = React.useId()
  return (
    <div role="group" aria-labelledby={labelId} className={cn("flex flex-col gap-2", className)} {...props}>
      <span id={labelId} className="pl-1 text-label text-ink-muted">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

export interface ChipToggleProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
}

export const ChipToggle = React.forwardRef<HTMLButtonElement, ChipToggleProps>(
  ({ pressed, onPressedChange, className, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-pressed={pressed}
      onClick={() => onPressedChange(!pressed)}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 font-display text-[14px] font-medium transition-colors disabled:opacity-45",
        pressed
          ? "border-transparent bg-action text-on-action"
          : "border-control-edge bg-surface text-ink hover:bg-surface-sunken",
        className
      )}
      {...props}
    >
      {pressed && <Check className="size-4" aria-hidden="true" />}
      {children}
    </button>
  )
)
ChipToggle.displayName = "ChipToggle"
