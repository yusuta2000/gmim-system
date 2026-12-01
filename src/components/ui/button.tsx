import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Two kinds carry the design: primary (default) = department colour, filled; secondary
// (outline / secondary) = surface with a strong hairline. Height follows --control-h:
// 44px on phones and touch screens, 32px with a mouse. Hover exists only for a fine pointer
// (see the hover variant in globals.css); press scales to 0.97 (pressable).
const buttonVariants = cva(
  "pressable inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control text-sm font-medium disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-dept text-on-accent hover:bg-dept-hover",
        destructive:
          "bg-danger text-on-accent hover:bg-danger/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
        outline:
          "border border-hairline-strong bg-surface text-ink hover:bg-surface-hover",
        secondary:
          "border border-hairline-strong bg-surface text-ink hover:bg-surface-hover",
        ghost:
          "hover:bg-surface-hover hover:text-ink",
        link: "text-dept-ink underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-[var(--control-h)] px-3.5 has-[>svg]:px-3",
        sm: "min-h-[var(--control-h)] gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "min-h-[var(--control-h)] px-4 has-[>svg]:px-3.5",
        icon: "size-[var(--control-h)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
