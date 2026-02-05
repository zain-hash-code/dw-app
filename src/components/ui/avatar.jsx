/**
 * @fileoverview Avatar component built on Radix UI primitives.
 * Displays user profile images with automatic fallback support.
 * Handles loading states and provides accessible image alternatives.
 */

import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"

import { cn } from "@/lib/utils"

/**
 * Avatar root container component.
 * Provides a circular container for user profile images with fallback support.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.Ref} ref - Forwarded ref to the avatar element
 * @returns {React.ReactElement} Circular avatar container
 * 
 * @example
 * <Avatar>
 *   <AvatarImage src="/user.jpg" alt="User" />
 *   <AvatarFallback>JD</AvatarFallback>
 * </Avatar>
 */
const Avatar = React.forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn("relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full", className)}
    {...props} />
))
Avatar.displayName = AvatarPrimitive.Root.displayName

/**
 * Avatar image component.
 * Displays the actual user image. Automatically falls back to AvatarFallback if image fails to load.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {string} props.src - Image source URL
 * @param {string} props.alt - Alternative text for accessibility
 * @param {React.Ref} ref - Forwarded ref to the image element
 * @returns {React.ReactElement} Avatar image with aspect ratio maintained
 */
const AvatarImage = React.forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={cn("aspect-square h-full w-full", className)}
    {...props} />
))
AvatarImage.displayName = AvatarPrimitive.Image.displayName

/**
 * Avatar fallback component.
 * Displayed when the image is loading or fails to load.
 * Typically contains user initials or an icon.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply
 * @param {React.ReactNode} props.children - Fallback content (usually initials)
 * @param {React.Ref} ref - Forwarded ref to the fallback element
 * @returns {React.ReactElement} Styled fallback container
 */
const AvatarFallback = React.forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      "flex h-full w-full items-center justify-center rounded-full bg-muted",
      className
    )}
    {...props} />
))
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName

export { Avatar, AvatarImage, AvatarFallback }
