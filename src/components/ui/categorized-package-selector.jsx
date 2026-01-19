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
    const [selectedPackages, setSelectedPackages] =
      React.useState(defaultValue);
    const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState("");
    const [isMobile, setIsMobile] = React.useState(false);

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

    // Group packages by type_display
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

    // Filter packages based on search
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

    const togglePackage = (packageId) => {
      const newSelected = selectedPackages.includes(packageId)
        ? selectedPackages.filter((id) => id !== packageId)
        : [...selectedPackages, packageId];

      setSelectedPackages(newSelected);
      onValueChange(newSelected);
    };

    const removePackage = (packageId) => {
      const newSelected = selectedPackages.filter((id) => id !== packageId);
      setSelectedPackages(newSelected);
      onValueChange(newSelected);
    };

    const handleClear = () => {
      setSelectedPackages([]);
      onValueChange([]);
    };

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
