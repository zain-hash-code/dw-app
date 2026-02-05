/**
 * @fileoverview Alert component for displaying important messages and notifications.
 * Supports different variants (default, destructive) with consistent styling.
 * Uses class-variance-authority for variant management.
 */

import * as React from "react"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

/**
 * Alert variant styles using class-variance-authority.
 * Defines base styles and variant-specific styles for different alert types.
 * 
 * @constant
 * @type {Function}
 */
const alertVariants = cva(
  "relative w-full rounded-lg border p-4 [&>svg~*]:pl-7 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground",
  {
    variants: {
      variant: {
        default: "bg-background text-foreground",
        destructive:
          "border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

/**
 * Alert container component for displaying notifications and messages.
 * Supports icons positioned absolutely on the left side.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {'default'|'destructive'} [props.variant='default'] - Alert style variant
 * @param {React.ReactNode} props.children - Alert content (typically AlertTitle and AlertDescription)
 * @param {React.Ref} ref - Forwarded ref to the alert element
 * @returns {React.ReactElement} Styled alert container with role="alert"
 */
const Alert = React.forwardRef(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props} />
))
Alert.displayName = "Alert"

/**
 * Alert title heading component.
 * Displays the main heading for the alert message.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Title text
 * @param {React.Ref} ref - Forwarded ref to the heading element
 * @returns {React.ReactElement} Styled h5 heading element
 */
const AlertTitle = React.forwardRef(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn("mb-1 font-medium leading-none tracking-tight", className)}
    {...props} />
))
AlertTitle.displayName = "AlertTitle"

/**
 * Alert description component for detailed message content.
 * Provides additional context below the alert title.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Description content
 * @param {React.Ref} ref - Forwarded ref to the description element
 * @returns {React.ReactElement} Styled description container
 */
const AlertDescription = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm [&_p]:leading-relaxed", className)}
    {...props} />
))
AlertDescription.displayName = "AlertDescription"

export { Alert, AlertTitle, AlertDescription }
