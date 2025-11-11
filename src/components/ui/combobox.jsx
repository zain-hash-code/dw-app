"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function Combobox({
  options,
  value,
  onChange,
  placeholder = "Select an option...",
  searchPlaceholder = "Search...",
  emptyMessage = "No options found.",
  className,
  width = "200px",
  searchFunction,
}) {
  const [open, setOpen] = React.useState(false);
  const [filteredOptions, setFilteredOptions] = React.useState(options);

  // Update filtered options when options prop changes
  React.useEffect(() => {
    setFilteredOptions(options);
  }, [options]);

  // Handle search input
  const handleSearch = (inputValue) => {
    if (!inputValue) {
      setFilteredOptions(options);
      return;
    }

    if (searchFunction) {
      // Use custom search function if provided
      setFilteredOptions(searchFunction(inputValue, options));
    } else {
      // Default search behavior
      const filtered = options.filter((option) =>
        option.label.toLowerCase().includes(inputValue.toLowerCase())
      );
      setFilteredOptions(filtered);
    }
  };

  try {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn("justify-between", className)}
            style={{ width: width }}
          >
            {value
              ? options.find((option) => String(option.value) === String(value))
                  ?.label || placeholder
              : placeholder}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0" style={{ width: width }}>
          <Command>
            <CommandInput
              placeholder={searchPlaceholder}
              onValueChange={handleSearch}
            />
            <CommandList>
              <CommandEmpty>{emptyMessage}</CommandEmpty>
              <CommandGroup>
                {filteredOptions.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => {
                      const newValue =
                        String(option.value) === String(value)
                          ? ""
                          : String(option.value);
                      console.log("Combobox selection:", {
                        option,
                        value,
                        newValue,
                      });
                      onChange(newValue);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        String(value) === String(option.value)
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                    {option.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  } catch (error) {
    console.error("Error in Combobox component:", error);
    return null;
  }
}
