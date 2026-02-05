/**
 * @fileoverview Alert Dialog component built on Radix UI primitives.
 * Provides modal dialogs for critical confirmations and alerts that interrupt user workflow.
 * Includes overlay, customizable actions, and accessible keyboard navigation.
 */

import * as React from "react";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

/**
 * Root alert dialog component. Controls the open/closed state.
 * @type {React.ForwardRefExoticComponent}
 * @see {@link https://www.radix-ui.com/docs/primitives/components/alert-dialog}
 */
const AlertDialog = AlertDialogPrimitive.Root;

/**
 * Trigger element that opens the alert dialog when clicked.
 * @type {React.ForwardRefExoticComponent}
 */
const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

/**
 * Portal component that renders the dialog in a different part of the DOM.
 * @type {React.ForwardRefExoticComponent}
 */
const AlertDialogPortal = AlertDialogPrimitive.Portal;

/**
 * Semi-transparent overlay that covers the page behind the dialog.
 * Includes fade-in/fade-out animations.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.Ref} ref - Forwarded ref to the overlay element
 * @returns {React.ReactElement} Animated overlay with dark background
 */
const AlertDialogOverlay = React.forwardRef(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Overlay
    className={cn(
      "fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    )}
    {...props}
    ref={ref}
  />
));
AlertDialogOverlay.displayName = AlertDialogPrimitive.Overlay.displayName;

/**
 * Main content container for the alert dialog.
 * Centered on screen with slide and zoom animations.
 * Automatically includes the overlay via portal.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Dialog content (typically header, description, footer)
 * @param {React.Ref} ref - Forwarded ref to the content element
 * @returns {React.ReactElement} Centered dialog with overlay and animations
 */
const AlertDialogContent = React.forwardRef(({ className, ...props }, ref) => (
  <AlertDialogPortal>
    <AlertDialogOverlay />
    <AlertDialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        className
      )}
      {...props}
    />
  </AlertDialogPortal>
));
AlertDialogContent.displayName = AlertDialogPrimitive.Content.displayName;

/**
 * Header section for the dialog, typically contains title and description.
 * Provides consistent spacing and alignment.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Header content
 * @returns {React.ReactElement} Styled header container
 */
const AlertDialogHeader = ({ className, ...props }) => (
  <div
    className={cn(
      "flex flex-col space-y-2 text-center sm:text-left",
      className
    )}
    {...props}
  />
);
AlertDialogHeader.displayName = "AlertDialogHeader";

/**
 * Footer section for action buttons.
 * Stacks vertically on mobile, horizontal on desktop.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Footer content (typically action buttons)
 * @returns {React.ReactElement} Responsive footer container
 */
const AlertDialogFooter = ({ className, ...props }) => (
  <div
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
      className
    )}
    {...props}
  />
);
AlertDialogFooter.displayName = "AlertDialogFooter";

/**
 * Title heading for the alert dialog.
 * Semantically important for accessibility.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Title text
 * @param {React.Ref} ref - Forwarded ref to the title element
 * @returns {React.ReactElement} Styled title heading
 */
const AlertDialogTitle = React.forwardRef(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Title
    ref={ref}
    className={cn("text-lg font-semibold", className)}
    {...props}
  />
));
AlertDialogTitle.displayName = AlertDialogPrimitive.Title.displayName;

/**
 * Description text for the alert dialog.
 * Provides additional context about the alert.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Description text
 * @param {React.Ref} ref - Forwarded ref to the description element
 * @returns {React.ReactElement} Styled description text
 */
const AlertDialogDescription = React.forwardRef(
  ({ className, ...props }, ref) => (
    <AlertDialogPrimitive.Description
      ref={ref}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
);
AlertDialogDescription.displayName =
  AlertDialogPrimitive.Description.displayName;

/**
 * Primary action button (e.g., "Confirm", "Delete").
 * Closes the dialog when clicked.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Button text
 * @param {Function} [props.onClick] - Click handler
 * @param {React.Ref} ref - Forwarded ref to the button element
 * @returns {React.ReactElement} Styled action button
 */
const AlertDialogAction = React.forwardRef(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Action
    ref={ref}
    className={cn(buttonVariants(), className)}
    {...props}
  />
));
AlertDialogAction.displayName = AlertDialogPrimitive.Action.displayName;

/**
 * Cancel button that dismisses the dialog without taking action.
 * Styled as an outline button variant.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Button text (typically "Cancel")
 * @param {React.Ref} ref - Forwarded ref to the button element
 * @returns {React.ReactElement} Styled cancel button
 */
const AlertDialogCancel = React.forwardRef(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Cancel
    ref={ref}
    className={cn(
      buttonVariants({ variant: "outline" }),
      "mt-2 sm:mt-0",
      className
    )}
    {...props}
  />
));
AlertDialogCancel.displayName = AlertDialogPrimitive.Cancel.displayName;

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};
