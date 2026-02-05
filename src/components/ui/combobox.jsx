/**
 * @fileoverview Combobox component for searchable dropdown selection.
 * Combines a button trigger with a searchable command palette for option selection.
 * Supports custom search functions and dynamic filtering.
 */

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

/**
 * Combobox component for searchable dropdown selection.
 * Provides a button trigger that opens a searchable list of options.
 * Supports custom search logic and dynamic option filtering.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Array<{value: string|number, label: string}>} props.options - Array of selectable options
 * @param {string|number} props.value - Currently selected value
 * @param {Function} props.onChange - Callback when selection changes, receives new value
 * @param {string} [props.placeholder='Select an option...'] - Placeholder text when no value selected
 * @param {string} [props.searchPlaceholder='Search...'] - Placeholder for search input
 * @param {string} [props.emptyMessage='No options found.'] - Message when no options match search
 * @param {string} [props.className] - Additional CSS classes for the trigger button
 * @param {string} [props.width='200px'] - Width of the combobox and popover
 * @param {Function} [props.searchFunction] - Custom search function (inputValue, options) => filteredOptions
 * @returns {React.ReactElement|null} Combobox with searchable dropdown
 * 
 * @example
 * <Combobox
 *   options={[{ value: '1', label: 'Option 1' }, { value: '2', label: 'Option 2' }]}
 *   value={selectedValue}
 *   onChange={setSelectedValue}
 *   placeholder="Select option..."
 * />
 */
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

  /**
   * Handles search input changes and filters options.
   * Uses custom search function if provided, otherwise performs default filtering.
   * 
   * @param {string} inputValue - Current search input value
   */
  const handleSearch = (inputValue) => {
    if (!inputValue) {
      setFilteredOptions(options);
      return;
    }

    if (searchFunction) {
      // Use custom search function if provided
      setFilteredOptions(searchFunction(inputValue, options));
    } else {
      // Default search behavior - case-insensitive label matching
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
