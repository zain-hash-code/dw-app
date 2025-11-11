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
import {
  fetchStudentsForCalendar,
  fetchInstructorStudentsForCalendar,
} from "@/services/admin/googleService";
import useUserStore from "@/services/stores/userStore";

export function StudentPicker({
  value,
  onChange,
  placeholder = "Select a student...",
  searchPlaceholder = "Search students...",
  emptyMessage = "No students found.",
  className,
  width = "100%",
  disabled = false,
}) {
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [students, setStudents] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [hasSearched, setHasSearched] = React.useState(false);
  const [selectedStudent, setSelectedStudent] = React.useState(null);
  const selectedStudentRef = React.useRef(null);

  const { user } = useUserStore();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Helper function to get current selected student
  const getCurrentSelectedStudent = () => {
    return selectedStudent || selectedStudentRef.current;
  };

  // Fetch students based on search query and user role
  const fetchStudents = React.useCallback(
    async (query = "") => {
      if (!user) return;

      setLoading(true);
      setError(null);

      try {
        let studentsData;
        const params = query ? { q: query, limit: 50 } : { limit: 50 };

        if (user.role_id === 1) {
          // Admin - fetch all students
          studentsData = await fetchStudentsForCalendar(params);
        } else if (user.role_id === 0) {
          // Instructor - fetch only their students
          studentsData = await fetchInstructorStudentsForCalendar(params);
        } else {
          // Other roles - no students
          setStudents([]);
          return;
        }

        if (studentsData.success) {
          setStudents(studentsData.students || []);
          setHasSearched(true);
        } else {
          setError("Failed to fetch students");
          setStudents([]);
        }
      } catch (err) {
        console.error("Failed to fetch students:", err);
        setError("Failed to load students");
        setStudents([]);
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  // Initial load when component mounts
  React.useEffect(() => {
    if (open && !hasSearched) {
      fetchStudents();
    }
  }, [open, fetchStudents, hasSearched]);

  // Fetch students immediately if we have a value but no selected student data
  React.useEffect(() => {
    if (value && !selectedStudent && !selectedStudentRef.current) {
      fetchStudents();
    }
  }, [value, selectedStudent, fetchStudents]);

  // Search when debounced query changes
  React.useEffect(() => {
    if (open && debouncedSearchQuery !== undefined) {
      fetchStudents(debouncedSearchQuery);
    }
  }, [debouncedSearchQuery, open, fetchStudents]);

  // Update selected student when value or students change
  React.useEffect(() => {
    if (value && students.length > 0) {
      const student = students.find((s) => String(s.id) === String(value));
      if (student) {
        setSelectedStudent(student);
        selectedStudentRef.current = student;
      }
    } else if (!value) {
      setSelectedStudent(null);
      selectedStudentRef.current = null;
    }
  }, [value, students]);

  // Filter students based on search
  const filteredStudents = React.useMemo(() => {
    if (!searchQuery) return students;

    return students.filter((student) => {
      if (!student || !student.first_name || !student.last_name) return false;
      const fullName =
        `${student.first_name} ${student.last_name}`.toLowerCase();
      const email = (student.email || "").toLowerCase();
      const query = searchQuery.toLowerCase();
      return fullName.includes(query) || email.includes(query);
    });
  }, [students, searchQuery]);

  // Group students by last name initial
  const groupedStudents = React.useMemo(() => {
    return filteredStudents.reduce((acc, student) => {
      if (!student || !student.last_name) return acc;
      const firstLetter = student.last_name.charAt(0).toUpperCase();
      if (!acc[firstLetter]) {
        acc[firstLetter] = [];
      }
      acc[firstLetter].push(student);
      return acc;
    }, {});
  }, [filteredStudents]);

  // Handle student selection
  const handleSelect = (student) => {
    const newValue =
      String(student.id) === String(value) ? "" : String(student.id);

    // Update the selected student immediately and store in ref
    if (newValue) {
      setSelectedStudent(student);
      selectedStudentRef.current = student;
    } else {
      setSelectedStudent(null);
      selectedStudentRef.current = null;
    }

    // Call onChange to update parent component
    onChange(newValue);

    // Close dialog immediately - the ref will maintain the selection
    setOpen(false);
  };

  // Handle clear selection
  const handleClear = () => {
    setSelectedStudent(null);
    selectedStudentRef.current = null;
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

  // Render student list
  const renderStudentList = () => {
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
            onClick={() => fetchStudents(searchQuery)}
          >
            Try Again
          </Button>
        </div>
      );
    }

    if (filteredStudents.length === 0) {
      return (
        <div className="py-8 text-center text-muted-foreground">
          {hasSearched ? emptyMessage : "Start typing to search students..."}
        </div>
      );
    }

    return Object.keys(groupedStudents)
      .sort()
      .map((letter) => (
        <div key={letter} className="relative">
          <div className="sticky top-0 z-10 border-y border-b-gray-200 border-t-gray-100 bg-gray-50 px-3 py-1.5 text-sm font-semibold leading-6 text-gray-900">
            <h3>{letter}</h3>
          </div>
          <ul role="list" className="divide-y divide-gray-100">
            {groupedStudents[letter].map((student) => (
              <div
                key={student.id}
                className="flex justify-between items-center px-3 py-5 hover:bg-gray-50 cursor-pointer"
                onClick={() => handleSelect(student)}
              >
                <li className="flex gap-x-4">
                  <div className="h-12 w-12 flex justify-center items-center rounded-full bg-gray-200">
                    <Label>{student.first_name?.charAt(0) || "?"}</Label>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-6 text-gray-900">
                      {student.first_name} {student.last_name}
                    </p>
                    <p className="mt-1 truncate text-xs leading-5 text-gray-500">
                      {student.email}
                    </p>
                  </div>
                </li>
                <div>
                  <Checkbox
                    checked={String(value) === String(student.id)}
                    readOnly
                  />
                </div>
              </div>
            ))}
          </ul>
        </div>
      ));
  };

  // Render selected student badge
  const renderSelectedBadge = () => {
    const currentStudent = getCurrentSelectedStudent();
    if (!currentStudent) return null;

    return (
      <Badge className="flex items-center space-x-2" variant="outline">
        {currentStudent.first_name} {currentStudent.last_name}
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
      {selectedStudent && (
        <div className="flex flex-wrap gap-2">{renderSelectedBadge()}</div>
      )}
      <div className="p-2 rounded-md border">
        <nav
          className="h-96 overflow-y-auto no-scrollbar"
          aria-label="Directory"
        >
          {renderStudentList()}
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
              {getCurrentSelectedStudent()
                ? `${getCurrentSelectedStudent().first_name} ${
                    getCurrentSelectedStudent().last_name
                  }`
                : placeholder}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Select Student</DialogTitle>
            <DialogDescription>
              Search for a student to assign to this event.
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
            {getCurrentSelectedStudent()
              ? `${getCurrentSelectedStudent().first_name} ${
                  getCurrentSelectedStudent().last_name
                }`
              : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>Select Student</DrawerTitle>
          <DrawerDescription>
            Search for a student to assign to this event.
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
