/**
 * Student Picker Component for Instructors
 * 
 * A responsive modal/drawer component that allows instructors to select multiple students
 * for a driving session. Provides visual feedback about student availability and session limits.
 * 
 * Features:
 * - Alphabetically grouped student list (by last name)
 * - Real-time search functionality
 * - Visual indicators for session limits (7 sessions per instructor)
 * - Prevents selection of students who already have a session on the selected date (1 per day rule)
 * - Responsive: Dialog on desktop, Drawer on mobile
 * - Selected students displayed as removable badges
 * 
 * Business Rules Enforced:
 * 1. Students can't exceed 7 sessions with an instructor (tracked via Zustand store)
 * 2. Students can only have 1 session per day (passed via existingSessionsOnDate prop)
 * 
 * Used in: CreateDrivingSession, UpdateDrivingSession
 */

import { useState } from "react";

// Utility imports
import { cn } from "@/lib/utils"; // Utility for conditional className merging (tailwind-merge + clsx)
import { useMediaQuery } from "@/hooks/use-media-query"; // Hook to detect screen size for responsive UI

// UI Component imports
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"; // Desktop modal component
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"; // Mobile bottom sheet component
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { XCircle } from "lucide-react"; // Icon for removing selected students

// State management
import useSessionCountStore from "@/services/stores/sessionCountStore"; // Zustand store for tracking session counts per student

/**
 * StudentPicker Component
 * 
 * @param {Object} props - Component props
 * @param {Array<Object>} props.students - Array of student objects
 * @param {string} props.students[].id - Student UUID
 * @param {string} props.students[].first_name - Student first name
 * @param {string} props.students[].last_name - Student last name
 * @param {string} props.students[].email - Student email
 * @param {Array<string>} props.selectedStudents - Array of selected student IDs (UUIDs)
 * @param {Function} props.setSelectedStudents - State setter function for selected students
 * @param {Array<string>} props.existingSessionsOnDate - Array of student IDs who already have sessions on the selected date
 * @returns {JSX.Element} StudentPicker component
 */
export function StudentPicker({
  students = [],
  selectedStudents = [],
  setSelectedStudents,
  existingSessionsOnDate = [], // NEW: Students who can't be selected due to 1-per-day rule
}) {
  // Local state
  const [open, setOpen] = useState(false); // Controls modal/drawer open state
  const [searchTerm, setSearchTerm] = useState(""); // Search filter for student names
  
  // Responsive UI: Show Dialog on desktop (>=768px), Drawer on mobile
  const isDesktop = useMediaQuery("(min-width: 768px)");

  // Session count store - tracks how many sessions each student has with this instructor
  // Used to enforce the 7-session limit per student per instructor
  const { getStudentSessionCount, hasReachedSessionLimit } =
    useSessionCountStore();

  /**
   * Filter students based on search term
   * Searches through full name (first + last) case-insensitively
   */
  const filteredStudents = students.filter((student) => {
    try {
      // Validate student object has required fields
      if (!student || !student.first_name || !student.last_name) {
        return false; // Skip invalid student objects
      }
      // Case-insensitive search on full name
      return `${student.first_name} ${student.last_name}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    } catch (error) {
      console.error("Error filtering student:", error);
      return false; // Skip students that cause errors
    }
  });

  /**
   * Group students alphabetically by last name first letter
   * Creates an object like: { A: [students...], B: [students...], ... }
   * This enables the alphabetical section headers in the UI
   */
  const groupedStudents = filteredStudents.reduce((acc, student) => {
    try {
      if (!student || !student.last_name) {
        return acc;
      }
      const firstLetter = student.last_name.charAt(0).toUpperCase();
      if (!acc[firstLetter]) {
        acc[firstLetter] = []; // Create new group if doesn't exist
      }
      acc[firstLetter].push(student);
      return acc;
    } catch (error) {
      console.error("Error grouping student:", error);
      return acc;
    }
  }, {});

  /**
   * Handle checkbox state change for a student
   * Adds or removes student from selected list
   * 
   * @param {boolean} checked - New checkbox state
   * @param {string} studentId - UUID of the student
   */
  const handleCheckboxChange = (checked, studentId) => {
    try {
      if (studentId === null || studentId === undefined) {
        console.error("Invalid student ID in handleCheckboxChange");
        return;
      }
      setSelectedStudents((prevSelected) =>
        checked
          ? [...prevSelected, studentId] // Add to selection
          : prevSelected.filter((id) => id !== studentId) // Remove from selection
      );
    } catch (error) {
      console.error("Error in handleCheckboxChange:", error);
    }
  };

  /**
   * Render the alphabetically grouped student list
   * Each group shows a letter header followed by students in that group
   * Students are displayed with:
   * - Avatar with first initial
   * - Full name
   * - Email
   * - Session count (X/7)
   * - Badges for "Limit Reached" or "Has Session Today"
   * - Checkbox (disabled if student can't be selected)
   * 
   * @returns {JSX.Element[]} Array of grouped student sections
   */
  const renderStudentList = () => {
    try {
      return Object.keys(groupedStudents)
        .sort() // Sort alphabetically (A, B, C, ...)
        .map((letter) => (
          <div key={letter} className="relative">
            {/* Alphabetical section header (sticky) */}
            <div className="sticky top-0 z-10 border-y border-b-gray-200 dark:border-b-gray-700 border-t-gray-100 dark:border-t-gray-800 bg-gray-50 dark:bg-gray-800 px-3 py-1.5 text-sm font-semibold leading-6 text-gray-900 dark:text-gray-100">
              <h3>{letter}</h3>
            </div>
            
            {/* Students in this alphabetical group */}
            <ul
              role="list"
              className="divide-y divide-gray-100 dark:divide-gray-800"
            >
              {groupedStudents[letter]
                .map((student) => {
                  try {
                    if (!student || !student.id) {
                      return null; // Skip invalid students
                    }

                    const firstName = student.first_name || "";
                    const lastName = student.last_name || "";
                    const email = student.email || "";
                    
                    // Check session limits
                    const sessionCount = getStudentSessionCount(student.id); // Current count (0-7)
                    const hasReachedLimit = hasReachedSessionLimit(student.id); // True if >= 7 sessions
                    const hasSessionToday = existingSessionsOnDate.includes(student.id); // True if already has session on selected date

                    return (
                      <div
                        key={student.id}
                        className={cn(
                          "flex justify-between items-center px-3 py-5",
                          // Gray out and reduce opacity if student can't be selected
                          (hasReachedLimit || hasSessionToday) &&
                            "opacity-50 bg-gray-50 dark:bg-gray-800",
                        )}
                      >
                        <li className="flex gap-x-4">
                          {/* Avatar with first initial */}
                          <div className="h-12 w-12 flex justify-center items-center rounded-full bg-gray-200 dark:bg-gray-700">
                            <Label className="text-gray-900 dark:text-gray-100">
                              {firstName.charAt(0)}
                            </Label>
                          </div>
                          
                          {/* Student info */}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold leading-6 text-gray-900 dark:text-gray-100">
                              {firstName} {lastName}
                              
                              {/* Badge: 7 session limit reached */}
                              {hasReachedLimit && (
                                <Badge
                                  variant="secondary"
                                  className="ml-2 text-xs"
                                >
                                  Limit Reached
                                </Badge>
                              )}
                              
                              {/* Badge: Already has session today (1 per day rule) */}
                              {hasSessionToday && (
                                <Badge
                                  variant="destructive"
                                  className="ml-2 text-xs"
                                >
                                  Has Session Today
                                </Badge>
                              )}
                            </p>
                            
                            {/* Email */}
                            <p className="mt-1 truncate text-xs leading-5 text-gray-500 dark:text-gray-400">
                              {email}
                            </p>
                            
                            {/* Session count indicator */}
                            <p className="mt-1 text-xs text-muted-foreground">
                              Sessions: {sessionCount}/7
                            </p>
                          </div>
                        </li>
                        
                        {/* Checkbox - disabled if student can't be selected */}
                        <div>
                          <Checkbox
                            checked={selectedStudents.includes(student.id)}
                            onCheckedChange={(checked) =>
                              handleCheckboxChange(checked, student.id)
                            }
                            disabled={hasReachedLimit || hasSessionToday} // Disable if either limit is reached
                          />
                        </div>
                      </div>
                    );
                  } catch (error) {
                    console.error("Error rendering student item:", error);
                    return null; // Skip students that cause errors
                  }
                })
                .filter(Boolean)} {/* Remove null entries */}
            </ul>
          </div>
        ));
    } catch (error) {
      console.error("Error rendering student list:", error);
      return null;
    }
  };

  /**
   * Render selected students as removable badges
   * Displayed at the top of the picker for easy deselection
   * 
   * @returns {JSX.Element[]} Array of badge elements
   */
  const renderSelectedBadges = () => {
    try {
      return selectedStudents
        .map((studentId) => {
          try {
            if (studentId === null || studentId === undefined) return null;

            // Find student object from ID
            const student = students.find((s) => s && s.id === studentId);

            if (!student || !student.id) return null;

            const firstName = student.first_name || "";
            const lastName = student.last_name || "";

            return (
              <button
                key={student.id}
                type="button"
                onClick={() => handleCheckboxChange(false, student.id)} // Remove from selection
              >
                <Badge
                  className="flex items-center space-x-2"
                  variant="outline"
                >
                  {firstName} {lastName}
                  <XCircle className="ml-2 h-3 w-3 cursor-pointer" />
                </Badge>
              </button>
            );
          } catch (error) {
            console.error("Error rendering badge for student:", error);
            return null;
          }
        })
        .filter(Boolean); // Remove null entries
    } catch (error) {
      console.error("Error rendering selected badges:", error);
      return [];
    }
  };

  // Content section (shared between Dialog and Drawer)
  const content = (
    <ContentSection
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      renderStudentList={renderStudentList}
      renderSelectedBadges={renderSelectedBadges}
    />
  );

  // Desktop: Show as Dialog (modal)
  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>Add Students</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Pick Students</DialogTitle>
            <DialogDescription>
              Search for students to add to this driving session.
            </DialogDescription>
          </DialogHeader>
          {content}
        </DialogContent>
      </Dialog>
    );
  }

  // Mobile: Show as Drawer (bottom sheet)
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="outline">Add Students</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>Pick Students</DrawerTitle>
          <DrawerDescription>
            Search for students to add to this driving session.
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

/**
 * ContentSection Component
 * 
 * Shared content for both Dialog and Drawer variants
 * Contains search input, selected badges, and student list
 * 
 * @param {Object} props
 * @param {string} props.searchTerm - Current search filter value
 * @param {Function} props.setSearchTerm - State setter for search term
 * @param {Function} props.renderStudentList - Function to render the student list
 * @param {Function} props.renderSelectedBadges - Function to render selected student badges
 * @returns {JSX.Element} Content section
 */
function ContentSection({
  searchTerm,
  setSearchTerm,
  renderStudentList,
  renderSelectedBadges,
}) {
  return (
    <form className="grid items-start gap-4">
      {/* Search input */}
      <Input
        placeholder="Search"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      
      {/* Selected students as removable badges */}
      <div className="flex flex-wrap gap-2">{renderSelectedBadges()}</div>
      
      {/* Scrollable student list */}
      <div className="p-2 rounded-md border">
        <nav
          className="h-96 overflow-y-auto no-scrollbar"
          aria-label="Directory"
        >
          {renderStudentList()}
        </nav>
      </div>
    </form>
  );
}
