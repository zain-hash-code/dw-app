"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UserCircle, Loader2, Link as LinkIcon, Search, X } from "lucide-react";
import { searchStudents } from "@/services/admin/studentService";
import { useToast } from "@/components/ui/use-toast";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMediaQuery } from "@/hooks/use-media-query";
import PropTypes from "prop-types";

const defaultStudent = {
  id: "",
  name: "N/A",
  email: "N/A",
  phone: "N/A",
  date_of_birth: "N/A",
  learner_permit_number: "N/A",
  guardian_name: "N/A",
  middle_name: "N/A",
  issue_date: "N/A",
  instructor_id: "N/A",
  certificate_number: "N/A",
  certificate_date: "N/A",
  permit_expiration_date: "N/A",
  city: "N/A",
  zip_code: "N/A",
  payment_method: "N/A",
};

export default function MergeStudent({
  currentStudent = defaultStudent,
  newStudent = defaultStudent,
  onMerge,
  onCancel,
  mergeType,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const isMobile = useMediaQuery("(max-width: 768px)");
  const { toast } = useToast();

  const handleMerge = async () => {
    setIsMerging(true);
    try {
      await onMerge({
        mergeType,
        currentStudentId: currentStudent.id,
        existingStudentId: selectedStudent.id,
        isExistingStudentPending:
          mergeType === "pending-students" ? selectedStudent.is_pending : false,
      });
      toast.success("Students merged successfully");
    } catch (error) {
      console.error("Error merging students:", error);
      // Handle error (e.g., show an error message to the user)
      //show the toast
      toast.error("Error merging students:", error);
    } finally {
      setIsMerging(false);
      setIsOpen(false);
    }
  };

  const handleCancel = () => {
    onCancel();
    setIsOpen(false);
  };

  const handleSearch = async () => {
    setIsSearching(true);
    try {
      const results = await searchStudents(searchQuery);
      setSearchResults(
        results.students.filter((student) => student.id !== currentStudent.id)
      );
    } catch (error) {
      console.error("Error searching students:", error);
      // Handle error (e.g., show an error message to the user)
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectStudent = (student) => {
    setSelectedStudent(student);
  };

  const handleResetSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setSelectedStudent(null);
  };

  // Shared content component for both mobile and desktop
  const MergeContent = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-[1fr_auto_auto] gap-2 mb-4">
        <Input
          type="text"
          placeholder="Search students..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="text-sm"
        />
        <Button
          onClick={handleSearch}
          disabled={isSearching}
          className="text-sm"
          size="icon"
        >
          {isSearching ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
        </Button>
        {searchQuery && (
          <Button
            onClick={handleResetSearch}
            className="text-sm"
            size="icon"
            variant="outline"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <ScrollArea className="flex-grow">
        <div className="space-y-4">
          {searchResults.length > 0 && (
            <div>
              <h3 className="text-base sm:text-lg font-semibold mb-2">
                Search Results
              </h3>
              <ScrollArea className="h-[15vh] sm:h-[20vh] border rounded-lg p-2 sm:p-3 bg-gray-50">
                <div className="space-y-2 sm:space-y-3">
                  {searchResults.map((student) => (
                    <div
                      key={student.id}
                      className="flex justify-between items-center bg-white rounded-lg p-3 sm:p-3 shadow-sm hover:shadow-md transition-shadow duration-200"
                    >
                      <div className="flex items-center space-x-3 sm:space-x-3 flex-1 min-w-0">
                        <UserCircle className="h-8 w-8 sm:h-8 sm:w-8 text-gray-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm sm:text-sm text-gray-900 truncate">
                            {student.first_name} {student.last_name}{" "}
                            {student.is_pending && (
                              <span className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full ml-2">
                                Pending
                              </span>
                            )}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-800 truncate">
                            {student.email}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-800 truncate">
                            ID: {student.id}
                          </p>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleSelectStudent(student)}
                        size="sm"
                        className="text-xs px-3 py-2 flex-shrink-0"
                      >
                        Select
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
          {selectedStudent && (
            <div className="overflow-y-auto">
              <h3 className="text-base sm:text-lg font-semibold mb-2">
                Student Comparison
              </h3>
              <ScrollArea className="h-[40vh] sm:h-[50vh] md:h-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  <StudentDetails
                    title="Selected Student"
                    student={currentStudent}
                    isMobile={isMobile}
                  />
                  <StudentDetails
                    title="Existing Student"
                    student={selectedStudent || newStudent}
                    isMobile={isMobile}
                  />
                </div>
              </ScrollArea>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );

  // Action buttons component - shared between mobile and desktop
  const ActionButtons = () => (
    <>
      <Button
        variant="secondary"
        onClick={handleCancel}
        className="w-full sm:w-auto mb-2 sm:mb-0 text-sm"
        disabled={isMerging}
      >
        Cancel
      </Button>
      <Button
        onClick={handleMerge}
        className="w-full sm:w-auto text-sm"
        disabled={isMerging || !selectedStudent}
      >
        {isMerging ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Merging...
          </>
        ) : (
          "Merge Students"
        )}
      </Button>
    </>
  );

  // Mobile Drawer
  if (isMobile) {
    return (
      <>
        <Button variant="theme" onClick={() => setIsOpen(true)}>
          <LinkIcon className="mr-2 h-3 w-3" />
          Merge
        </Button>
        <Drawer open={isOpen} onOpenChange={setIsOpen}>
          <DrawerContent className="max-h-[90vh]">
            <DrawerHeader className="text-left">
              <DrawerTitle className="text-xl font-bold">
                Compare and Merge Student Records
              </DrawerTitle>
              <p className="text-sm text-muted-foreground">
                The Selected Student&apos;s information will be transferred to
                and merged with the Existing Student&apos;s record.
              </p>
            </DrawerHeader>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              <div className="space-y-4">
                <MergeContent />
              </div>
            </div>

            <DrawerFooter className="border-t bg-background">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  className="flex-1"
                  disabled={isMerging}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleMerge}
                  className="flex-1"
                  disabled={isMerging || !selectedStudent}
                >
                  {isMerging ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Merging...
                    </>
                  ) : (
                    "Merge Students"
                  )}
                </Button>
              </div>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  // Desktop Dialog
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="theme">
          <LinkIcon className="mr-2 h-3 w-3" />
          Merge
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[95vw] sm:max-w-[80vw] md:max-w-6xl max-h-[90vh] overflow-hidden flex flex-col mx-auto">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">
            Compare and Merge Student Records
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            The Selected Student&apos;s information will be transferred to and
            merged with the Existing Student&apos;s record.
          </DialogDescription>
        </DialogHeader>

        <MergeContent />

        <DialogFooter className="flex-col sm:flex-row sm:justify-between mt-4">
          <ActionButtons />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function StudentDetails({ title, student, isMobile = false }) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className={isMobile ? "text-base" : "text-lg"}>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div
          className={`flex items-center space-x-4 mb-4 ${
            isMobile ? "flex-col sm:flex-row" : ""
          }`}
        >
          <UserCircle
            className={`${isMobile ? "h-8 w-8" : "h-10 w-10"} text-gray-400`}
          />
          <div className={isMobile ? "text-center sm:text-left" : ""}>
            <p className={`font-medium ${isMobile ? "text-sm" : "text-base"}`}>
              {student.first_name} {student.last_name}
              {student.is_pending && (
                <Badge variant="warning" className="ml-2">
                  Pending
                </Badge>
              )}
            </p>
            <p className={`${isMobile ? "text-xs" : "text-sm"} text-gray-500`}>
              ID: {student.id}
            </p>
          </div>
        </div>
        <ScrollArea className={isMobile ? "h-[25vh]" : "h-[30vh]"}>
          <div className={`space-y-2 ${isMobile ? "text-xs" : "text-sm"}`}>
            <DetailItem label="Email" value={student.email} />
            <DetailItem label="Phone" value={student.phone} />
            <DetailItem label="Date of Birth" value={student.date_of_birth} />
            <DetailItem
              label="Learner Permit Number"
              value={student.learner_permit_number}
            />
            <DetailItem label="Guardian Name" value={student.guardian_name} />
            <DetailItem label="Issue Date" value={student.issue_date} />
            <DetailItem
              label="Instructor ID"
              value={student?.instructor ? student.instructor.id : "N/A"}
            />
            <DetailItem
              label="Instructor"
              value={
                student?.instructor
                  ? `${student.instructor.name} - ${student.instructor.email}`
                  : "N/A"
              }
            />
            <DetailItem
              label="One-on-One Sessions"
              value={
                student.one_on_one_sessions_count !== undefined
                  ? student.one_on_one_sessions_count
                  : "N/A"
              }
            />
            <DetailItem
              label="Certificate Number"
              value={student.certificate_number}
            />
            <DetailItem
              label="Certificate Date"
              value={student.certificate_date}
            />
            <DetailItem
              label="Permit Expiration Date"
              value={student.permit_expiration_date}
            />
            <DetailItem label="City" value={student.city} />
            <DetailItem label="Zip Code" value={student.zip_code} />
            <DetailItem label="Payment Method" value={student.payment_method} />
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function DetailItem({ label, value }) {
  return (
    <p>
      <span className="font-semibold">{label}:</span> {value || "N/A"}
    </p>
  );
}

// PropTypes
MergeStudent.propTypes = {
  currentStudent: PropTypes.object,
  newStudent: PropTypes.object,
  onMerge: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  mergeType: PropTypes.string.isRequired,
};

StudentDetails.propTypes = {
  title: PropTypes.string.isRequired,
  student: PropTypes.object.isRequired,
  isMobile: PropTypes.bool,
};

DetailItem.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};
