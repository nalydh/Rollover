"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Input, type InputProps } from "@/components/ui/input"

/*
Field (Rollover design system):
  A labelled input with an optional hint and error, wired for screen readers:
  the label is tied to the input, the hint or error is linked with
  aria-describedby, and an error sets aria-invalid and is announced.
  Use `figure` for money: it sets Space Mono, tabular numbers and the
  decimal keypad on phones. No trailing colon on labels.
*/
export interface FieldProps extends InputProps {
  label: React.ReactNode
  hint?: React.ReactNode
  error?: React.ReactNode
  /** Money or other exact figures: Space Mono, tabular numbers, decimal keypad. */
  figure?: boolean
  containerClassName?: string
}

const Field = React.forwardRef<HTMLInputElement, FieldProps>(
  ({ label, hint, error, figure, id, className, containerClassName, ...props }, ref) => {
    const autoId = React.useId()
    const inputId = id ?? autoId
    const hintId = `${inputId}-hint`
    const errorId = `${inputId}-error`
    const describedBy = [error ? errorId : null, hint ? hintId : null, props["aria-describedby"]]
      .filter(Boolean)
      .join(" ") || undefined

    return (
      <div className={cn("flex min-w-0 flex-col gap-2", containerClassName)}>
        <label htmlFor={inputId} className="pl-1 text-label text-ink-muted">
          {label}
        </label>
        <Input
          {...props}
          ref={ref}
          id={inputId}
          inputMode={figure ? "decimal" : props.inputMode}
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={describedBy}
          className={cn(figure && "font-mono tabular text-right", className)}
        />
        {hint && !error && (
          <p id={hintId} className="pl-1 text-caption font-normal text-ink-muted">
            {hint}
          </p>
        )}
        {error && (
          <p id={errorId} role="alert" className="pl-1 text-caption font-normal text-loss">
            {error}
          </p>
        )}
      </div>
    )
  }
)
Field.displayName = "Field"

export { Field }
