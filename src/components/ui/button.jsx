/**
 * @fileoverview Button component with multiple variants and sizes.
 * Built on Radix UI Slot primitive for flexible composition.
 * Uses class-variance-authority for variant and size management.
 */

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

/**
 * Button variant and size styles using class-variance-authority.
 * Defines base styles and variant/size-specific styles for different button types.
 * 
 * @constant
 * @type {Function}
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        blue: "bg-indigo-700 text-blue-foreground hover:bg-blue-500/90",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        theme: "bg-yellow-500 text-theme-foreground hover:bg-theme/90",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/**
 * Versatile button component with multiple style variants and sizes.
 * Supports asChild pattern via Radix UI Slot for rendering as custom components.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {'default'|'destructive'|'outline'|'secondary'|'blue'|'ghost'|'link'|'theme'} [props.variant='default'] - Button style variant
 * @param {'default'|'sm'|'lg'|'icon'} [props.size='default'] - Button size
 * @param {boolean} [props.asChild=false] - Use Slot to render as custom component (e.g., Link)
 * @param {Function} [props.onClick] - Click handler
 * @param {boolean} [props.disabled] - Whether button is disabled
 * @param {string} [props.type='button'] - Button type attribute
 * @param {React.ReactNode} props.children - Button content
 * @param {React.Ref} ref - Forwarded ref to the button element
 * @returns {React.ReactElement} Styled button or custom component
 * 
 * @example
 * <Button variant="default" size="lg">Click me</Button>
 * <Button variant="destructive" onClick={handleDelete}>Delete</Button>
 * <Button asChild><Link to="/home">Home</Link></Button>
 */
const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button"
  return (
    (<Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props} />)
  );
})
Button.displayName = "Button"

export { Button, buttonVariants }
