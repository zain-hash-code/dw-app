/**
 * @fileoverview Breadcrumb navigation component for displaying hierarchical page paths.
 * Built on Radix UI Slot primitive for flexible composition.
 * Includes support for links, separators, ellipsis, and current page indication.
 */

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { ChevronRight, MoreHorizontal } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Root breadcrumb navigation container.
 * Provides semantic navigation landmark with aria-label.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Breadcrumb content (typically BreadcrumbList)
 * @param {React.Ref} ref - Forwarded ref to the nav element
 * @returns {React.ReactElement} Semantic nav element with breadcrumb role
 */
const Breadcrumb = React.forwardRef(
  ({ ...props }, ref) => <nav ref={ref} aria-label="breadcrumb" {...props} />
)
Breadcrumb.displayName = "Breadcrumb"

/**
 * Ordered list container for breadcrumb items.
 * Displays items in a horizontal, wrappable layout.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Breadcrumb items
 * @param {React.Ref} ref - Forwarded ref to the ol element
 * @returns {React.ReactElement} Styled ordered list
 */
const BreadcrumbList = React.forwardRef(({ className, ...props }, ref) => (
  <ol
    ref={ref}
    className={cn(
      "flex flex-wrap items-center gap-1.5 break-words text-sm text-zinc-500 sm:gap-2.5 dark:text-zinc-400",
      className
    )}
    {...props} />
))
BreadcrumbList.displayName = "BreadcrumbList"

/**
 * Individual breadcrumb item container.
 * Wraps a single breadcrumb link or page indicator.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Item content (link or page)
 * @param {React.Ref} ref - Forwarded ref to the li element
 * @returns {React.ReactElement} List item with inline-flex layout
 */
const BreadcrumbItem = React.forwardRef(({ className, ...props }, ref) => (
  <li
    ref={ref}
    className={cn("inline-flex items-center gap-1.5", className)}
    {...props} />
))
BreadcrumbItem.displayName = "BreadcrumbItem"

/**
 * Breadcrumb link component for navigable items.
 * Supports asChild pattern via Radix UI Slot for custom link components.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {boolean} [props.asChild=false] - Use Slot to render custom component
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {string} [props.href] - Link destination (when not using asChild)
 * @param {React.ReactNode} props.children - Link text
 * @param {React.Ref} ref - Forwarded ref to the link element
 * @returns {React.ReactElement} Styled link with hover effects
 */
const BreadcrumbLink = React.forwardRef(({ asChild, className, ...props }, ref) => {
  const Comp = asChild ? Slot : "a"

  return (
    (<Comp
      ref={ref}
      className={cn("transition-colors hover:text-zinc-950 dark:hover:text-zinc-50", className)}
      {...props} />)
  );
})
BreadcrumbLink.displayName = "BreadcrumbLink"

/**
 * Current page indicator for breadcrumb navigation.
 * Represents the active page with aria-current="page" for accessibility.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Current page name
 * @param {React.Ref} ref - Forwarded ref to the span element
 * @returns {React.ReactElement} Non-interactive page indicator
 */
const BreadcrumbPage = React.forwardRef(({ className, ...props }, ref) => (
  <span
    ref={ref}
    role="link"
    aria-disabled="true"
    aria-current="page"
    className={cn("font-normal text-zinc-950 dark:text-zinc-50", className)}
    {...props} />
))
BreadcrumbPage.displayName = "BreadcrumbPage"

/**
 * Separator between breadcrumb items.
 * Defaults to ChevronRight icon but can be customized with children.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {React.ReactNode} [props.children] - Custom separator content (defaults to ChevronRight)
 * @param {string} [props.className] - Additional CSS classes to apply
 * @returns {React.ReactElement} Separator with presentation role
 */
const BreadcrumbSeparator = ({
  children,
  className,
  ...props
}) => (
  <li
    role="presentation"
    aria-hidden="true"
    className={cn("[&>svg]:size-3.5", className)}
    {...props}>
    {children ?? <ChevronRight />}
  </li>
)
BreadcrumbSeparator.displayName = "BreadcrumbSeparator"

/**
 * Ellipsis indicator for collapsed breadcrumb items.
 * Shows "..." icon to indicate hidden intermediate items.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @returns {React.ReactElement} Ellipsis icon with screen reader text
 */
const BreadcrumbEllipsis = ({
  className,
  ...props
}) => (
  <span
    role="presentation"
    aria-hidden="true"
    className={cn("flex h-9 w-9 items-center justify-center", className)}
    {...props}>
    <MoreHorizontal className="h-4 w-4" />
    <span className="sr-only">More</span>
  </span>
)
BreadcrumbEllipsis.displayName = "BreadcrumbElipssis"

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}
