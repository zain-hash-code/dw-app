/**
 * @fileoverview Aurora Background component with animated gradient effects.
 * Creates a dynamic, animated background with aurora-like visual effects.
 * Supports light/dark mode with customizable radial gradient masking.
 */

"use client";
import { cn } from "../../lib/utils";
import PropTypes from 'prop-types';

/**
 * Aurora Background component that creates an animated gradient background effect.
 * Features repeating linear gradients that animate to create an aurora-like appearance.
 * Automatically adapts to light/dark mode with different gradient colors.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.className] - Additional CSS classes to apply to the main container
 * @param {React.ReactNode} props.children - Content to display over the aurora background
 * @param {boolean} [props.showRadialGradient=true] - Whether to apply radial gradient masking effect
 * @returns {React.ReactElement} Full-height container with animated aurora background
 * 
 * @example
 * <AuroraBackground showRadialGradient={true}>
 *   <h1>Welcome</h1>
 * </AuroraBackground>
 */
export const AuroraBackground = ({
  className,
  children,
  showRadialGradient = true,
  ...props
}) => {
  return (
    <main>
      <div
        className={cn(
          "relative flex flex-col h-[100vh] items-center justify-center bg-zinc-50 dark:bg-zinc-900 text-slate-950 transition-bg",
          className
        )}
        {...props}
      >
        {/* Aurora effect container with overflow hidden */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className={cn(
              // CSS custom properties define gradient patterns
              // White gradient for light mode, dark gradient for dark mode
              // Aurora gradient creates the colorful animated effect
              `[--white-gradient:repeating-linear-gradient(100deg,var(--white)_0%,var(--white)_7%,var(--transparent)_10%,var(--transparent)_12%,var(--white)_16%)]
              [--dark-gradient:repeating-linear-gradient(100deg,var(--black)_0%,var(--black)_7%,var(--transparent)_10%,var(--transparent)_12%,var(--black)_16%)]
              [--aurora:repeating-linear-gradient(100deg,var(--blue-500)_10%,var(--indigo-300)_15%,var(--blue-300)_20%,var(--violet-200)_25%,var(--blue-400)_30%)]
              [background-image:var(--white-gradient),var(--aurora)]
              dark:[background-image:var(--dark-gradient),var(--aurora)]
              [background-size:300%,_200%]
              [background-position:50%_50%,50%_50%]
              filter blur-[10px] invert dark:invert-0
              after:content-[""] after:absolute after:inset-0 after:[background-image:var(--white-gradient),var(--aurora)] 
              after:dark:[background-image:var(--dark-gradient),var(--aurora)]
              after:[background-size:200%,_100%] 
              after:animate-aurora after:[background-attachment:fixed] after:mix-blend-difference
              pointer-events-none
              absolute -inset-[10px] opacity-50 will-change-transform`,
              // Optional radial gradient mask for vignette effect
              showRadialGradient &&
                `[mask-image:radial-gradient(ellipse_at_100%_0%,black_10%,var(--transparent)_70%)]`
            )}
          />
        </div>
        {children}
      </div>
    </main>
  );
};

AuroraBackground.propTypes = {
  /** Additional CSS classes for the container */
  className: PropTypes.string,
  /** Content to render over the aurora background */
  children: PropTypes.node,
  /** Whether to show radial gradient masking effect */
  showRadialGradient: PropTypes.bool
};
