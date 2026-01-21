import { useState } from "react";

import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/use-media-query";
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
import { XCircle, XIcon } from "lucide-react";
import useSessionCountStore from "@/services/stores/sessionCountStore";

export function StudentPicker({
  students = [],
  selectedStudents = [],
  setSelectedStudents,
  existingSessionsOnDate = [],
}) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const isDesktop = useMediaQuery("(min-width: 768px)");

  // Session count store
  const { getStudentSessionCount, hasReachedSessionLimit } =
    useSessionCountStore();

  const filteredStudents = students.filter((student) => {
    try {
      if (!student || !student.first_name || !student.last_name) {
        return false;
      }
      return `${student.first_name} ${student.last_name}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    } catch (error) {
      console.error("Error filtering student:", error);
      return false;
    }
  });

  const groupedStudents = filteredStudents.reduce((acc, student) => {
    try {
      if (!student || !student.last_name) {
        return acc;
      }
      const firstLetter = student.last_name.charAt(0).toUpperCase();
      if (!acc[firstLetter]) {
        acc[firstLetter] = [];
      }
      acc[firstLetter].push(student);
      return acc;
    } catch (error) {
      console.error("Error grouping student:", error);
      return acc;
    }
  }, {});

  const handleCheckboxChange = (checked, studentId) => {
    try {
      if (studentId === null || studentId === undefined) {
        console.error("Invalid student ID in handleCheckboxChange");
        return;
      }
      setSelectedStudents((prevSelected) =>
        checked
          ? [...prevSelected, studentId]
          : prevSelected.filter((id) => id !== studentId),
      );
    } catch (error) {
      console.error("Error in handleCheckboxChange:", error);
    }
  };

  const renderStudentList = () => {
    try {
      return Object.keys(groupedStudents)
        .sort()
        .map((letter) => (
          <div key={letter} className="relative">
            <div className="sticky top-0 z-10 border-y border-b-gray-200 dark:border-b-gray-700 border-t-gray-100 dark:border-t-gray-800 bg-gray-50 dark:bg-gray-800 px-3 py-1.5 text-sm font-semibold leading-6 text-gray-900 dark:text-gray-100">
              <h3>{letter}</h3>
            </div>
            <ul
              role="list"
              className="divide-y divide-gray-100 dark:divide-gray-800"
            >
              {groupedStudents[letter]
                .map((student) => {
                  try {
                    if (!student || !student.id) {
                      return null;
                    }

                    const firstName = student.first_name || "";
                    const lastName = student.last_name || "";
                    const email = student.email || "";
                    const sessionCount = getStudentSessionCount(student.id);
                    const hasReachedLimit = hasReachedSessionLimit(student.id);
                    const hasSessionToday = existingSessionsOnDate.includes(
                      student.id,
                    );

                    return (
                      <div
                        key={student.id}
                        className={cn(
                          "flex justify-between items-center px-3 py-5",
                          (hasReachedLimit || hasSessionToday) &&
                            "opacity-50 bg-gray-50 dark:bg-gray-800",
                        )}
                      >
                        <li className="flex gap-x-4">
                          <div className="h-12 w-12 flex justify-center items-center rounded-full bg-gray-200 dark:bg-gray-700">
                            <Label className="text-gray-900 dark:text-gray-100">
                              {firstName.charAt(0)}
                            </Label>
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold leading-6 text-gray-900 dark:text-gray-100">
                              {firstName} {lastName}
                              {hasReachedLimit && (
                                <Badge
                                  variant="secondary"
                                  className="ml-2 text-xs"
                                >
                                  Limit Reached
                                </Badge>
                              )}
                              {hasSessionToday && (
                                <Badge
                                  variant="destructive"
                                  className="ml-2 text-xs"
                                >
                                  Has Session Today
                                </Badge>
                              )}
                            </p>
                            <p className="mt-1 truncate text-xs leading-5 text-gray-500 dark:text-gray-400">
                              {email}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              Sessions: {sessionCount}/7
                            </p>
                          </div>
                        </li>
                        <div>
                          <Checkbox
                            checked={selectedStudents.includes(student.id)}
                            onCheckedChange={(checked) =>
                              handleCheckboxChange(checked, student.id)
                            }
                            disabled={hasReachedLimit || hasSessionToday}
                          />
                        </div>
                      </div>
                    );
                  } catch (error) {
                    console.error("Error rendering student item:", error);
                    return null;
                  }
                })
                .filter(Boolean)}
            </ul>
          </div>
        ));
    } catch (error) {
      console.error("Error rendering student list:", error);
      return null;
    }
  };

  const renderSelectedBadges = () => {
    try {
      return selectedStudents
        .map((studentId) => {
          try {
            if (studentId === null || studentId === undefined) return null;

            const student = students.find((s) => s && s.id === studentId);

            if (!student || !student.id) return null;

            const firstName = student.first_name || "";
            const lastName = student.last_name || "";

            return (
              <button
                key={student.id}
                type="button"
                onClick={() => handleCheckboxChange(false, student.id)}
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
        .filter(Boolean);
    } catch (error) {
      console.error("Error rendering selected badges:", error);
      return [];
    }
  };

  const content = (
    <ContentSection
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      renderStudentList={renderStudentList}
      renderSelectedBadges={renderSelectedBadges}
    />
  );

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

function ContentSection({
  searchTerm,
  setSearchTerm,
  renderStudentList,
  renderSelectedBadges,
}) {
  return (
    <form className="grid items-start gap-4">
      <Input
        placeholder="Search"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <div className="flex flex-wrap gap-2">{renderSelectedBadges()}</div>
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
