/**
 * @fileoverview Accordion component built on Radix UI primitives.
 * Provides collapsible sections with smooth animations and keyboard navigation.
 * Supports single or multiple items open at once.
 */

import * as React from "react"
import * as AccordionPrimitive from "@radix-ui/react-accordion"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Root accordion component. Wraps all accordion items.
 * @type {React.ForwardRefExoticComponent}
 * @see {@link https://www.radix-ui.com/docs/primitives/components/accordion}
 */
const Accordion = AccordionPrimitive.Root

/**
 * Individual accordion item container.
 * Uses forwardRef to allow ref access to the underlying DOM element.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.Ref} ref - Forwarded ref to the accordion item element
 * @returns {React.ReactElement} Styled accordion item with bottom border
 */
const AccordionItem = React.forwardRef(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item ref={ref} className={cn("border-b", className)} {...props} />
))
AccordionItem.displayName = "AccordionItem"

/**
 * Accordion trigger button that toggles the accordion item.
 * Automatically includes a chevron icon that rotates when open.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Content to display in the trigger
 * @param {React.Ref} ref - Forwarded ref to the trigger element
 * @returns {React.ReactElement} Clickable trigger with chevron icon
 */
const AccordionTrigger = React.forwardRef(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        "flex flex-1 items-center justify-between py-4 font-medium transition-all hover:underline [&[data-state=open]>svg]:rotate-180",
        className
      )}
      {...props}>
      {children}
      {/* Chevron icon rotates 180deg when accordion is open */}
      <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200" />
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
))
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName

/**
 * Accordion content panel that expands/collapses with animation.
 * Content is wrapped in a div for proper padding.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply to inner div
 * @param {React.ReactNode} props.children - Content to display when expanded
 * @param {React.Ref} ref - Forwarded ref to the content element
 * @returns {React.ReactElement} Animated content panel
 */
const AccordionContent = React.forwardRef(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className="overflow-hidden text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
    {...props}>
    <div className={cn("pb-4 pt-0", className)}>{children}</div>
  </AccordionPrimitive.Content>
))

AccordionContent.displayName = AccordionPrimitive.Content.displayName

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
