import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps extends React.ComponentProps<"input"> {
  prefix?: string;
  suffix?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, prefix, suffix, ...props }, ref) => {
    if (prefix || suffix) {
      return (
        <div className="relative flex items-center">
          {prefix && (
            <span className="pointer-events-none absolute left-5 text-ink-muted">
              {prefix}
            </span>
          )}
          <input
            type={type}
            className={cn(
              "flex h-control w-full rounded-full border border-input bg-surface py-1 text-body text-ink transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-ink-muted focus-visible:border-focus focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-focus disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-ink-muted aria-[invalid=true]:border-loss aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-loss",
              prefix ? "pl-9" : "pl-5",
              suffix ? "pr-9" : "pr-5",
              className
            )}
            ref={ref}
            {...props}
          />
          {suffix && (
            <span className="pointer-events-none absolute right-5 text-ink-muted">
              {suffix}
            </span>
          )}
        </div>
      )
    }
    
    return (
      <input
        type={type}
        className={cn(
          "flex h-control w-full rounded-full border border-input bg-surface px-5 py-1 text-body text-ink transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-ink-muted focus-visible:border-focus focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-focus disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-ink-muted aria-[invalid=true]:border-loss aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-loss",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
