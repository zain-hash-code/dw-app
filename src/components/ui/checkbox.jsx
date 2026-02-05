/**
 * @fileoverview Checkbox component built on Radix UI primitives.
 * Provides an accessible checkbox input with check mark indicator.
 * Supports disabled state and keyboard navigation.
 */

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Checkbox input component with visual check indicator.
 * Built on Radix UI for accessibility and keyboard support.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {boolean} [props.checked] - Controlled checked state
 * @param {boolean} [props.defaultChecked] - Default checked state (uncontrolled)
 * @param {Function} [props.onCheckedChange] - Callback when checked state changes
 * @param {boolean} [props.disabled] - Whether checkbox is disabled
 * @param {string} [props.name] - Form input name
 * @param {string} [props.value] - Form input value
 * @param {React.Ref} ref - Forwarded ref to the checkbox element
 * @returns {React.ReactElement} Styled checkbox with check mark indicator
 * 
 * @example
 * <Checkbox checked={isChecked} onCheckedChange={setIsChecked} />
 */
const Checkbox = React.forwardRef(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
      className
    )}
    {...props}>
    <CheckboxPrimitive.Indicator className={cn("flex items-center justify-center text-current")}>
      <Check className="h-4 w-4" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }
