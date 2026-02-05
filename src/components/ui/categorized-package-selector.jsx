/**
 * @fileoverview Categorized Package Selector Component
 * 
 * A sophisticated multi-select component for choosing packages organized by categories.
 * Features include:
 * - Hierarchical package organization by type
 * - Search/filter functionality
 * - Accordion-style category expansion
 * - Selected package badges with removal
 * - Mobile-responsive design
 * - Keyboard navigation support
 * 
 * This component is used in forms where users need to select multiple packages
 * from different categories (e.g., driving lesson packages, course bundles).
 * 
 * @module components/ui/categorized-package-selector
 */

import * as React from "react";
import {
  CheckIcon,
  XCircle,
  ChevronDown,
  XIcon,
  Package as PackageIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

/**
 * CategorizedPackageSelector Component
 * 
 * A multi-select dropdown for choosing packages organized by categories.
 * Displays selected packages as badges and provides search functionality.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Array<Object>} props.packages - Array of package objects to display
 * @param {string} props.packages[].id - Unique package identifier
 * @param {string} props.packages[].name - Package display name
 * @param {string} props.packages[].type - Package type/category
 * @param {string} [props.packages[].type_display] - Display name for category
 * @param {number} props.packages[].price - Package price
 * @param {Function} props.onValueChange - Callback fired when selection changes
 * @param {Array<string>} [props.defaultValue=[]] - Initially selected package IDs
 * @param {string} [props.placeholder="Select packages"] - Placeholder text
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.Ref} ref - Forwarded ref
 * 
 * @returns {JSX.Element} Categorized package selector component
 * 
 * @example
 * ```jsx
 * const [selectedPackages, setSelectedPackages] = useState([]);
 * 
 * <CategorizedPackageSelector
 *   packages={availablePackages}
 *   onValueChange={setSelectedPackages}
 *   defaultValue={selectedPackages}
 *   placeholder="Select lesson packages"
 * />
 * ```
 */
const CategorizedPackageSelector = React.forwardRef(
  (
    {
      packages,
      onValueChange,
      defaultValue = [],
      placeholder = "Select packages",
      className,
      ...props
    },
    ref,
  ) => {
    // Track selected package IDs
    const [selectedPackages, setSelectedPackages] =
      React.useState(defaultValue);
    
    // Control popover open state
    const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);
    
    // Track search query for filtering
    const [searchQuery, setSearchQuery] = React.useState("");
    
    // Detect mobile screen size for responsive behavior
    const [isMobile, setIsMobile] = React.useState(false);

    // Sync with external defaultValue changes
    React.useEffect(() => {
      if (JSON.stringify(selectedPackages) !== JSON.stringify(defaultValue)) {
        setSelectedPackages(defaultValue);
      }
    }, [defaultValue]);

    // Detect mobile screen size
    React.useEffect(() => {
      const checkMobile = () => {
        setIsMobile(window.innerWidth < 768);
      };

      checkMobile();
      window.addEventListener("resize", checkMobile);

      return () => window.removeEventListener("resize", checkMobile);
    }, []);

    /**
     * Group packages by their type/category
     * Creates an object with category names as keys and package arrays as values
     */
    const categorizedPackages = React.useMemo(() => {
      const grouped = {};
      packages.forEach((pkg) => {
        const category = pkg.type_display || pkg.type || "Other";
        if (!grouped[category]) {
          grouped[category] = [];
        }
        grouped[category].push(pkg);
      });
      return grouped;
    }, [packages]);

    /**
     * Filter packages based on search query
     * Searches both package names and category names
     */
    const filteredCategories = React.useMemo(() => {
      if (!searchQuery) return categorizedPackages;

      const filtered = {};
      Object.entries(categorizedPackages).forEach(([category, pkgs]) => {
        const matchingPkgs = pkgs.filter(
          (pkg) =>
            pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            category.toLowerCase().includes(searchQuery.toLowerCase()),
        );
        if (matchingPkgs.length > 0) {
          filtered[category] = matchingPkgs;
        }
      });
      return filtered;
    }, [categorizedPackages, searchQuery]);

    /**
     * Toggle package selection
     * Adds package if not selected, removes if already selected
     * 
     * @param {string} packageId - ID of the package to toggle
     */
    const togglePackage = (packageId) => {
      const newSelected = selectedPackages.includes(packageId)
        ? selectedPackages.filter((id) => id !== packageId)
        : [...selectedPackages, packageId];

      setSelectedPackages(newSelected);
      onValueChange(newSelected);
    };

    /**
     * Remove a specific package from selection
     * 
     * @param {string} packageId - ID of the package to remove
     */
    const removePackage = (packageId) => {
      const newSelected = selectedPackages.filter((id) => id !== packageId);
      setSelectedPackages(newSelected);
      onValueChange(newSelected);
    };

    /**
     * Clear all selected packages
     */
    const handleClear = () => {
      setSelectedPackages([]);
      onValueChange([]);
    };

    /**
     * Get full package details for selected IDs
     * 
     * @returns {Array<Object>} Array of selected package objects
     */
    const getSelectedPackageDetails = () => {
      return selectedPackages
        .map((id) => packages.find((pkg) => pkg.id === id))
        .filter(Boolean);
    };

    const selectedDetails = getSelectedPackageDetails();

    return (
      <Popover
        open={isPopoverOpen}
        onOpenChange={setIsPopoverOpen}
        modal={false}
      >
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            {...props}
            type="button"
            onClick={() => setIsPopoverOpen(!isPopoverOpen)}
            className={cn(
              "flex w-full p-1 rounded-md border min-h-10 h-auto items-center justify-between bg-inherit hover:bg-inherit",
              className,
            )}
          >
            {selectedDetails.length > 0 ? (
              <div className="flex justify-between items-center w-full">
                <div className="flex flex-wrap items-center gap-1">
                  {selectedDetails.slice(0, isMobile ? 1 : 2).map((pkg) => (
                    <Badge
                      key={pkg.id}
                      variant="secondary"
                      className="m-1 text-xs md:text-sm max-w-[150px] md:max-w-none truncate"
                    >
                      <span className="truncate">{pkg.name}</span>
                      <XCircle
                        className="ml-1 md:ml-2 h-3 w-3 md:h-4 md:w-4 cursor-pointer flex-shrink-0"
                        onClick={(event) => {
                          event.stopPropagation();
                          removePackage(pkg.id);
                        }}
                      />
                    </Badge>
                  ))}
                  {selectedDetails.length > (isMobile ? 1 : 2) && (
                    <Badge variant="outline" className="m-1 text-xs md:text-sm">
                      +{selectedDetails.length - (isMobile ? 1 : 2)} more
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <XIcon
                    className="h-4 mx-2 cursor-pointer text-muted-foreground"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleClear();
                    }}
                  />
                  <Separator
                    orientation="vertical"
                    className="flex min-h-6 h-full"
                  />
                  <ChevronDown className="h-4 mx-2 cursor-pointer text-muted-foreground" />
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between w-full mx-auto">
                <span className="text-sm text-muted-foreground mx-3">
                  {placeholder}
                </span>
                <ChevronDown className="h-4 cursor-pointer text-muted-foreground mx-2" />
              </div>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-full md:w-[500px] p-0"
          align="start"
          side={isMobile ? "top" : "bottom"}
          sideOffset={5}
          avoidCollisions={!isMobile}
          onEscapeKeyDown={() => setIsPopoverOpen(false)}
        >
          <Command>
            <CommandInput
              placeholder="Search packages..."
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
            <CommandList className="max-h-[60vh] md:max-h-[400px]">
              <CommandEmpty>No packages found.</CommandEmpty>

              <Accordion
                type="multiple"
                defaultValue={Object.keys(filteredCategories)}
                className="w-full"
              >
                {Object.entries(filteredCategories).map(([category, pkgs]) => (
                  <AccordionItem
                    key={category}
                    value={category}
                    className="border-b-0"
                  >
                    <AccordionTrigger className="px-3 md:px-4 py-2 hover:bg-accent">
                      <div className="flex items-center gap-2">
                        <PackageIcon className="h-4 w-4 flex-shrink-0" />
                        <span className="font-semibold text-sm md:text-base truncate">
                          {category}
                        </span>
                        <Badge
                          variant="secondary"
                          className="ml-2 text-xs flex-shrink-0"
                        >
                          {pkgs.length}
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-0">
                      <CommandGroup>
                        {pkgs.map((pkg) => {
                          const isSelected = selectedPackages.includes(pkg.id);
                          return (
                            <CommandItem
                              key={pkg.id}
                              onSelect={() => togglePackage(pkg.id)}
                              className="cursor-pointer px-3 md:px-4 py-2 md:py-3"
                            >
                              <div className="flex items-center justify-between w-full gap-2">
                                <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-0">
                                  <div
                                    className={cn(
                                      "h-4 w-4 border rounded flex items-center justify-center flex-shrink-0",
                                      isSelected
                                        ? "bg-primary border-primary"
                                        : "border-input",
                                    )}
                                  >
                                    {isSelected && (
                                      <CheckIcon className="h-3 w-3 text-primary-foreground" />
                                    )}
                                  </div>
                                  <div className="flex flex-col min-w-0">
                                    <span className="font-medium text-sm md:text-base truncate">
                                      {pkg.name}
                                    </span>
                                  </div>
                                </div>
                                <Badge
                                  variant="outline"
                                  className="ml-2 text-xs md:text-sm flex-shrink-0"
                                >
                                  ${parseFloat(pkg.price).toFixed(2)}
                                </Badge>
                              </div>
                            </CommandItem>
                          );
                        })}
                      </CommandGroup>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>

              <CommandSeparator />
              <CommandGroup>
                <div className="flex items-center">
                  {selectedPackages.length > 0 && (
                    <>
                      <CommandItem
                        onSelect={handleClear}
                        className="flex-1 justify-center cursor-pointer"
                      >
                        Clear All
                      </CommandItem>
                      <Separator
                        orientation="vertical"
                        className="flex min-h-6 h-full"
                      />
                    </>
                  )}
                  <CommandItem
                    onSelect={() => setIsPopoverOpen(false)}
                    className="flex-1 justify-center cursor-pointer"
                  >
                    Close
                  </CommandItem>
                </div>
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  },
);

CategorizedPackageSelector.displayName = "CategorizedPackageSelector";

export { CategorizedPackageSelector };
