/**
 * @fileoverview Badge component for displaying labels, tags, and status indicators.
 * Supports multiple variants (default, secondary, destructive, outline) with consistent styling.
 * Uses class-variance-authority for variant management.
 */

import * as React from "react"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

/**
 * Badge variant styles using class-variance-authority.
 * Defines base styles and variant-specific styles for different badge types.
 * 
 * @constant
 * @type {Function}
 */
const badgeVariants = cva(
  "inline-flex items-center rounded-full border border-zinc-200 px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:ring-offset-2 dark:border-zinc-800 dark:focus:ring-zinc-300",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-zinc-900 text-zinc-50 hover:bg-zinc-900/80 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-50/80",
        secondary:
          "border-transparent bg-zinc-100 text-zinc-900 hover:bg-zinc-100/80 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-800/80",
        destructive:
          "border-transparent bg-red-500 text-zinc-50 hover:bg-red-500/80 dark:bg-red-900 dark:text-zinc-50 dark:hover:bg-red-900/80",
        outline: "text-zinc-950 dark:text-zinc-50",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

/**
 * Badge component for displaying small labels, tags, or status indicators.
 * Renders as a pill-shaped element with various color variants.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {'default'|'secondary'|'destructive'|'outline'} [props.variant='default'] - Badge style variant
 * @param {React.ReactNode} props.children - Badge content (typically short text)
 * @returns {React.ReactElement} Styled badge element
 * 
 * @example
 * <Badge variant="default">New</Badge>
 * <Badge variant="destructive">Error</Badge>
 */
function Badge({
  className,
  variant,
  ...props
}) {
  return (<div className={cn(badgeVariants({ variant }), className)} {...props} />);
}

export { Badge, badgeVariants }
