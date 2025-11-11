"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Search, Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useDebounce } from "@/hooks/use-debounce";
import { useMediaQuery } from "@/hooks/use-media-query";
import { fetchInstructorsForCalendar } from "@/services/admin/googleService";
import useUserStore from "@/services/stores/userStore";

export function InstructorPicker({
  value,
  onChange,
  placeholder = "Select an instructor...",
  searchPlaceholder = "Search instructors...",
  emptyMessage = "No instructors found.",
  className,
  width = "100%",
  disabled = false,
}) {
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [instructors, setInstructors] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [hasSearched, setHasSearched] = React.useState(false);
  const [selectedInstructor, setSelectedInstructor] = React.useState(null);
  const selectedInstructorRef = React.useRef(null);

  const { user } = useUserStore();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Helper function to get current selected instructor
  const getCurrentSelectedInstructor = () => {
    return selectedInstructor || selectedInstructorRef.current;
  };

  // Fetch instructors based on search query - only admins can access
  const fetchInstructors = React.useCallback(
    async (query = "") => {
      if (!user || user.role_id !== 1) {
        // Only admins can fetch instructors
        setInstructors([]);
        setError("Access denied: Admin role required");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const params = query ? { q: query, limit: 50 } : { limit: 50 };
        const instructorsData = await fetchInstructorsForCalendar(params);

        if (instructorsData.success) {
          setInstructors(instructorsData.instructors || []);
          setHasSearched(true);
        } else {
          setError("Failed to fetch instructors");
          setInstructors([]);
        }
      } catch (err) {
        console.error("Failed to fetch instructors:", err);
        setError("Failed to load instructors");
        setInstructors([]);
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  // Initial load when component mounts
  React.useEffect(() => {
    if (open && !hasSearched) {
      fetchInstructors();
    }
  }, [open, fetchInstructors, hasSearched]);

  // Fetch instructors immediately if we have a value but no selected instructor data
  React.useEffect(() => {
    if (value && !selectedInstructor && !selectedInstructorRef.current) {
      fetchInstructors();
    }
  }, [value, selectedInstructor, fetchInstructors]);

  // Search when debounced query changes
  React.useEffect(() => {
    if (open && debouncedSearchQuery !== undefined) {
      fetchInstructors(debouncedSearchQuery);
    }
  }, [debouncedSearchQuery, open, fetchInstructors]);

  // Update selected instructor when value or instructors change
  React.useEffect(() => {
    if (value && instructors.length > 0) {
      const instructor = instructors.find(
        (i) => String(i.id) === String(value)
      );
      if (instructor) {
        setSelectedInstructor(instructor);
        selectedInstructorRef.current = instructor;
      }
    } else if (!value) {
      setSelectedInstructor(null);
      selectedInstructorRef.current = null;
    }
  }, [value, instructors]);

  // Filter instructors based on search
  const filteredInstructors = React.useMemo(() => {
    if (!searchQuery) return instructors;

    return instructors.filter((instructor) => {
      if (!instructor) return false;

      // Handle both name formats - single 'name' field or separate first_name/last_name
      const fullName = instructor.name
        ? instructor.name.toLowerCase()
        : instructor.first_name && instructor.last_name
        ? `${instructor.first_name} ${instructor.last_name}`.toLowerCase()
        : "";

      const email = (instructor.email || "").toLowerCase();
      const query = searchQuery.toLowerCase();
      return fullName.includes(query) || email.includes(query);
    });
  }, [instructors, searchQuery]);

  // Group instructors by last name initial
  const groupedInstructors = React.useMemo(() => {
    return filteredInstructors.reduce((acc, instructor) => {
      if (!instructor) return acc;

      // Extract last name from either 'name' field or 'last_name' field
      let lastName = "";
      if (instructor.last_name) {
        lastName = instructor.last_name;
      } else if (instructor.name) {
        // Split the name and take the last part as last name
        const nameParts = instructor.name.trim().split(" ");
        lastName = nameParts[nameParts.length - 1];
      }

      if (!lastName) return acc;

      const firstLetter = lastName.charAt(0).toUpperCase();
      if (!acc[firstLetter]) {
        acc[firstLetter] = [];
      }
      acc[firstLetter].push(instructor);
      return acc;
    }, {});
  }, [filteredInstructors]);

  // Handle instructor selection
  const handleSelect = (instructor) => {
    const newValue =
      String(instructor.id) === String(value) ? "" : String(instructor.id);

    // Update the selected instructor immediately and store in ref
    if (newValue) {
      setSelectedInstructor(instructor);
      selectedInstructorRef.current = instructor;
    } else {
      setSelectedInstructor(null);
      selectedInstructorRef.current = null;
    }

    // Call onChange to update parent component
    onChange(newValue);

    // Close dialog immediately - the ref will maintain the selection
    setOpen(false);
  };

  // Handle clear selection
  const handleClear = () => {
    setSelectedInstructor(null);
    selectedInstructorRef.current = null;
    onChange("");
  };

  // Reset search when dialog closes
  const handleOpenChange = (isOpen) => {
    setOpen(isOpen);
    if (!isOpen) {
      setSearchQuery("");
      setHasSearched(false);
    }
  };

  // Render instructor list
  const renderInstructorList = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      );
    }

    if (error) {
      return (
        <div className="py-8 text-center">
          <div className="text-destructive mb-4">{error}</div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchInstructors(searchQuery)}
          >
            Try Again
          </Button>
        </div>
      );
    }

    if (filteredInstructors.length === 0) {
      return (
        <div className="py-8 text-center text-muted-foreground">
          {hasSearched ? emptyMessage : "Start typing to search instructors..."}
        </div>
      );
    }

    return Object.keys(groupedInstructors)
      .sort()
      .map((letter) => (
        <div key={letter} className="relative">
          <div className="sticky top-0 z-10 border-y border-b-gray-200 border-t-gray-100 bg-gray-50 px-3 py-1.5 text-sm font-semibold leading-6 text-gray-900">
            <h3>{letter}</h3>
          </div>
          <ul role="list" className="divide-y divide-gray-100">
            {groupedInstructors[letter].map((instructor) => (
              <div
                key={instructor.id}
                className="flex justify-between items-center px-3 py-5 hover:bg-gray-50 cursor-pointer"
                onClick={() => handleSelect(instructor)}
              >
                <li className="flex gap-x-4">
                  <div className="h-12 w-12 flex justify-center items-center rounded-full bg-blue-200">
                    <Label>
                      {instructor.name
                        ? instructor.name.charAt(0)
                        : instructor.first_name?.charAt(0) || "?"}
                    </Label>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-6 text-gray-900">
                      {instructor.name ||
                        `${instructor.first_name || ""} ${
                          instructor.last_name || ""
                        }`.trim()}
                    </p>
                    <p className="mt-1 truncate text-xs leading-5 text-gray-500">
                      {instructor.email}
                    </p>
                    {instructor.calendar_id && (
                      <p className="mt-1 truncate text-xs leading-5 text-green-600">
                        ✓ Has calendar assigned
                      </p>
                    )}
                  </div>
                </li>
                <div>
                  <Checkbox
                    checked={String(value) === String(instructor.id)}
                    readOnly
                  />
                </div>
              </div>
            ))}
          </ul>
        </div>
      ));
  };

  // Render selected instructor badge
  const renderSelectedBadge = () => {
    const currentInstructor = getCurrentSelectedInstructor();
    if (!currentInstructor) return null;

    return (
      <Badge className="flex items-center space-x-2" variant="outline">
        {currentInstructor.name ||
          `${currentInstructor.first_name || ""} ${
            currentInstructor.last_name || ""
          }`.trim()}
        <XCircle
          className="ml-2 h-3 w-3 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            handleClear();
          }}
        />
      </Badge>
    );
  };

  const content = (
    <div className="grid items-start gap-4">
      <Input
        placeholder={searchPlaceholder}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
      {selectedInstructor && (
        <div className="flex flex-wrap gap-2">{renderSelectedBadge()}</div>
      )}
      <div className="p-2 rounded-md border">
        <nav
          className="h-96 overflow-y-auto no-scrollbar"
          aria-label="Directory"
        >
          {renderInstructorList()}
        </nav>
      </div>
    </div>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            className={cn("justify-between", className)}
            style={{ width: width }}
            disabled={disabled}
          >
            <span className="truncate">
              {getCurrentSelectedInstructor()
                ? getCurrentSelectedInstructor().name ||
                  `${getCurrentSelectedInstructor().first_name || ""} ${
                    getCurrentSelectedInstructor().last_name || ""
                  }`.trim()
                : placeholder}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Select Instructor</DialogTitle>
            <DialogDescription>
              Search for an instructor to assign this calendar to.
            </DialogDescription>
          </DialogHeader>
          {content}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerTrigger asChild>
        <Button
          variant="outline"
          className={cn("justify-between", className)}
          style={{ width: width }}
          disabled={disabled}
        >
          <span className="truncate">
            {getCurrentSelectedInstructor()
              ? getCurrentSelectedInstructor().name ||
                `${getCurrentSelectedInstructor().first_name || ""} ${
                  getCurrentSelectedInstructor().last_name || ""
                }`.trim()
              : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>Select Instructor</DrawerTitle>
          <DrawerDescription>
            Search for an instructor to assign this calendar to.
          </DrawerDescription>
        </DrawerHeader>
        {content}
        <DrawerFooter className="pt-2">
          <DrawerClose asChild>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
