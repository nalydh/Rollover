import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
Button (Rollover design system):
  Every button is a pill set in Space Grotesk. Focus uses the global 2px
  outline from globals.css. Variant names keep the shadcn ones so existing
  screens follow the new look; "primary" and "accent" are the design system's.
  Icon-only buttons (size "icon" or "icon-sm") must be given an aria-label.
*/
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-transparent font-display text-button transition-colors motion-safe:active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-action text-on-action hover:bg-action-hover",
        primary: "bg-action text-on-action hover:bg-action-hover",
        accent: "bg-lime text-on-lime hover:brightness-105",
        destructive: "bg-loss text-on-loss hover:bg-loss/90",
        outline: "border-control-edge bg-surface text-ink hover:bg-surface-sunken",
        secondary: "border-control-edge bg-surface text-ink hover:bg-surface-sunken",
        ghost: "text-ink hover:bg-surface-sunken",
        link: "h-auto px-0 text-ink underline underline-offset-4 hover:text-ink-muted",
      },
      size: {
        default: "h-control px-[22px]",
        sm: "h-control-sm px-4 text-[13px] [&_svg]:size-4",
        lg: "h-control px-8",
        icon: "h-control w-control",
        "icon-sm": "h-control-sm w-control-sm [&_svg]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
