import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/*
A pill-shaped native <select>. The browser's own arrow sits hard against the
right edge, so it is hidden and replaced with a chevron inset to match the
pill's left padding.
*/
export const NativeSelect = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  function NativeSelect({ className, children, ...props }, ref) {
    return (
      <div className="relative min-w-0">
        <select
          ref={ref}
          className={cn(
            "h-control w-full appearance-none truncate rounded-full border border-control-edge bg-surface pl-4 pr-10 text-body text-ink",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
          aria-hidden="true"
        />
      </div>
    );
  }
);
