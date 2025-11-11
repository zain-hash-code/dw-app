import * as React from "react";
import {
  CheckIcon,
  XCircle,
  ChevronDown,
  XIcon,
  PlusIcon,
  MinusIcon,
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

const multiSelectVariants = (variant) => {
  const baseClasses =
    "m-1 transition ease-in-out delay-150 hover:-translate-y-1 hover:scale-110 duration-300";
  const variantClasses = {
    default: "border-foreground/10 text-foreground bg-card hover:bg-card/80",
    secondary:
      "border-foreground/10 bg-secondary text-secondary-foreground hover:bg-secondary/80",
    destructive:
      "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
    inverted: "inverted",
  };
  return `${baseClasses} ${variantClasses[variant || "default"]}`;
};

const MultiPackages = React.forwardRef(
  (
    {
      options,
      onValueChange,
      variant,
      defaultValue = [],
      placeholder = "Select packages",
      animation = 0,
      maxCount = 3,
      className,
      ...props
    },
    ref
  ) => {
    const [selectedItems, setSelectedItems] = React.useState(defaultValue);
    const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);

    React.useEffect(() => {
      if (JSON.stringify(selectedItems) !== JSON.stringify(defaultValue)) {
        setSelectedItems(defaultValue);
      }
    }, [defaultValue]);

    const handleInputKeyDown = (event) => {
      if (event.key === "Enter") {
        setIsPopoverOpen(true);
      } else if (event.key === "Backspace" && !event.currentTarget.value) {
        const newSelectedItems = [...selectedItems];
        newSelectedItems.pop();
        setSelectedItems(newSelectedItems);
        onValueChange(newSelectedItems);
      }
    };

    const addItem = (value) => {
      const newSelectedItems = [...selectedItems, value];
      setSelectedItems(newSelectedItems);
      onValueChange(newSelectedItems);
    };

    const removeItem = (index) => {
      const newSelectedItems = selectedItems.filter((_, i) => i !== index);
      setSelectedItems(newSelectedItems);
      onValueChange(newSelectedItems);
    };

    const handleClear = () => {
      setSelectedItems([]);
      onValueChange([]);
    };

    const handleTogglePopover = () => {
      setIsPopoverOpen((prev) => !prev);
    };

    const getItemCounts = () => {
      const counts = {};
      selectedItems.forEach((item) => {
        counts[item] = (counts[item] || 0) + 1;
      });
      return counts;
    };

    const itemCounts = getItemCounts();

    return (
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            {...props}
            onClick={handleTogglePopover}
            className={cn(
              "flex w-full p-1 rounded-md border min-h-10 h-auto items-center justify-between bg-inherit hover:bg-inherit",
              className
            )}
          >
            {selectedItems.length > 0 ? (
              <div className="flex justify-between items-center w-full">
                <div className="flex flex-wrap items-center">
                  {Object.entries(itemCounts)
                    .slice(0, maxCount)
                    .map(([value, count]) => {
                      const option = options.find((o) => o.value == value);
                      const IconComponent = option?.icon;
                      console.log(option);
                      return (
                        <Badge
                          key={value}
                          className={cn(multiSelectVariants(variant))}
                          style={{ animationDuration: `${animation}s` }}
                        >
                          {IconComponent && (
                            <IconComponent className="h-4 w-4 mr-2" />
                          )}
                          {option?.label || value}{" "}
                          {/* Display label or value if label is not available */}
                          {count > 1 && <span className="ml-1">x{count}</span>}
                          <XCircle
                            className="ml-2 h-4 w-4 cursor-pointer"
                            onClick={(event) => {
                              event.stopPropagation();
                              removeItem(selectedItems.lastIndexOf(value));
                            }}
                          />
                        </Badge>
                      );
                    })}
                  {Object.keys(itemCounts).length > maxCount && (
                    <Badge
                      className={cn(
                        "bg-transparent text-foreground border-foreground/1 hover:bg-transparent",
                        multiSelectVariants(variant)
                      )}
                      style={{ animationDuration: `${animation}s` }}
                    >
                      {`+ ${Object.keys(itemCounts).length - maxCount} more`}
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
          align="start"
          onEscapeKeyDown={() => setIsPopoverOpen(false)}
        >
          <Command>
            <CommandInput
              placeholder="Search..."
              onKeyDown={handleInputKeyDown}
            />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup>
                {options.map((option) => {
                  const count = itemCounts[option.value] || 0;
                  return (
                    <CommandItem
                      key={option.value}
                      onSelect={() => addItem(option.value)}
                      style={{ pointerEvents: "auto", opacity: 1 }}
                      className="cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center">
                          {option.icon && (
                            <option.icon className="mr-2 h-4 w-4 text-muted-foreground" />
                          )}
                          <span>{option.label}</span>
                        </div>
                        <div className="flex items-center">
                          {count > 0 && (
                            <>
                              <MinusIcon
                                className="h-4 w-4 cursor-pointer mr-2"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeItem(
                                    selectedItems.lastIndexOf(option.value)
                                  );
                                }}
                              />
                              <span className="mr-2">{count}</span>
                            </>
                          )}
                          <PlusIcon className="h-4 w-4 cursor-pointer" />
                        </div>
                      </div>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup>
                <div className="flex items-center justify-between">
                  {selectedItems.length > 0 && (
                    <>
                      <CommandItem
                        onSelect={handleClear}
                        style={{ pointerEvents: "auto", opacity: 1 }}
                        className="flex-1 justify-center cursor-pointer"
                      >
                        Clear
                      </CommandItem>
                      <Separator
                        orientation="vertical"
                        className="flex min-h-6 h-full"
                      />
                    </>
                  )}
                  <CommandSeparator />
                  <CommandItem
                    onSelect={() => setIsPopoverOpen(false)}
                    style={{ pointerEvents: "auto", opacity: 1 }}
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
  }
);

MultiPackages.displayName = "MultiPackages";

export { MultiPackages };
