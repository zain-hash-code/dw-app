import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import {
  createRevenue,
  updateRevenue,
} from "@/services/admin/bookkeepingService";
import { Textarea } from "@/components/ui/textarea";
import { fetchAllStudents, getBothStudents } from "@/services/admin/studentService";
import { format, formatISO, parseISO,parse } from "date-fns";
import { parseDate, getLocalTimeZone, now } from "@internationalized/date";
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
} from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

// Importing DatePicker from @nextui-org/react
import { DatePicker, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from "@nextui-org/react";

export function RevenueModal({
  isOpen,
  onClose,
  currentRevenue,
  refreshRevenues,
}) {
  const [revenueData, setRevenueData] = useState({
    amount: "",
    method: "",
    notes: "",
    date_added: parseDate(format(new Date(), "yyyy-MM-dd")),
    student_id: null,
  });

   
  const { toast } = useToast();
  const [openStudent, setOpenStudent] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState("");
  const [students, setStudents] = useState([]);

  useEffect(() => {
    const getStudents = async () => {
      try {
        const result = await getBothStudents();
        const studentsData = result.students.map((item, index) => ({
          index: item.index,
          id: item.id,
          name: `${item.first_name} ${item.last_name}`,
          email: item.email,
          isPending: item.isPending,
        }));
        setStudents(studentsData);
      } catch (error) {
        console.error("Failed to fetch students", error);
        toast({
          title: "Failed to fetch students",
          status: "error",
        });
        setStudents([]); // Ensure students is always an array
      }
    };

    getStudents();

    if (currentRevenue && currentRevenue.amount != "" && currentRevenue.method != "" && currentRevenue.date_added != "") {
  
      const parsedDate = parseDate(
        format(currentRevenue.date_added, "yyyy-MM-dd")
      );
      console.log(parsedDate);
      setRevenueData({
        ...currentRevenue,
        date_added: parsedDate,
      });
      setSelectedStudent(currentRevenue.studentId);
    } else {
  
      const today = parseDate(format(new Date(), "yyyy-MM-dd")); // Get today's date in YYYY-MM-DD format
       
      setRevenueData({
        amount: "",
        method: "",
        notes: "",
        date_added: today,
        student_id: null,
      });
 
      setSelectedStudent(null);
    }
  }, [currentRevenue]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setRevenueData((prev) => ({ ...prev, [name]: value }));
  };

  const handleStudentChange = (index) => {
    const selectedStudent = students.find((student) => student.index === index);
    console.log("Selected student:", selectedStudent);
    if (selectedStudent) {
      setSelectedStudent(selectedStudent.index);
      setRevenueData((prev) => ({
        ...prev,
        student_id: selectedStudent.id,
        studentId: selectedStudent.id,
        isPending: selectedStudent.isPending,
      }));
    } else {
      console.error("Student not found for index:", index);
    }
    setOpenStudent(false);
  };

  const handleSaveRevenue = async () => {
    try {
      // Convert the date to a JavaScript Date object
      console.log(revenueData);
      const dateAdded = new Date(
        revenueData.date_added.year,
        revenueData.date_added.month - 1, // JavaScript months are 0-indexed
        revenueData.date_added.day
      );

      // Format the date to "YYYY-MM-DD"
      const formattedDate = formatISO(dateAdded, { representation: "date" });

      // Prepare the data to send, replacing date_added with the formatted date
      const revenueDataToSend = {
        ...revenueData,
        date_added: formattedDate,
      };
      if (revenueData.id) {
        await updateRevenue(revenueData.id, revenueDataToSend);
        toast({
          title: "Revenue updated successfully",
          description: "Revenue details have been updated.",
          variant: "success",
        });
      } else {
        await createRevenue(revenueDataToSend);
        toast({
          title: "Revenue created successfully",
          description: "A new revenue entry has been created.",
          variant: "success",
        });
      }
      onClose(false); // Close modal
      refreshRevenues();
    } catch (error) {
      console.error("Failed to save revenue", error);
      toast({
        title: "Failed to save revenue",
        description: "There was an error saving the revenue.",
        status: "error",
      });
    }
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={onClose} placement="top-center">
      <ModalContent className="sm:max-w-[425px]">
        {(onClose) => (
          <>
            <ModalHeader>
              {revenueData.id ? "Edit Revenue" : "Create Revenue"}
            </ModalHeader>
            <ModalBody>
              <p>
                {revenueData.id
                  ? "Update the revenue details below."
                  : "Fill in the details for the new revenue entry."}
              </p>
              <div className="grid gap-4 py-2">
                <div className="w-full">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    name="amount"
                    type="number"
                    value={revenueData.amount}
                    onChange={handleInputChange}
                    className="col-span-3"
                    placeholder="Revenue Amount"
                  />
                </div>
                <div className="w-full">
                  <Label htmlFor="method">Method</Label>
                  <Input
                    id="method"
                    name="method"
                    value={revenueData.method}
                    onChange={handleInputChange}
                    className="col-span-3"
                    placeholder="e.g Square / Venmo / Cash"
                  />
                </div>
                <div className="w-full flex-wrap ">
                  <Label htmlFor="date_added">Date Added</Label>
                  <DatePicker
                    classNames="w-full"
                    size="md"
                    style={{ width: "120%" }}
                    value={revenueData.date_added || parseDate(format(new Date(), "yyyy-MM-dd"))}
                    onChange={(newDate) =>
                      setRevenueData((prev) => ({
                        ...prev,
                        date_added: newDate,
                      }))
                    }
                    className="max-w-[284px]"
                  />
                </div>
                <div className="w-full">
                  <Label htmlFor="student_id">Select Student</Label>
                  <Popover
                    open={openStudent}
                    onOpenChange={setOpenStudent}
                    className="w-full"
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openStudent}
                        className="w-full justify-between"
                      >
                        {selectedStudent
                          ? students.find(
                              (student) => student.index === selectedStudent
                            )?.name || "Select student..."
                          : "Select student..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      side="bottom"
                      align="left"
                      className="w-full max-h-[300px] overflow-auto p-0"
                    >
                      <Command>
                        <CommandInput placeholder="Search student..." />
                        <CommandEmpty>No student found.</CommandEmpty>
                        <CommandGroup>
                          <CommandList>
                            {students.map((student) => (
                              <CommandItem
                                key={student.index}
                                value={student.index}
                                onSelect={() => handleStudentChange(student.index)}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedStudent === student.index
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                <h4>{student.name} {student.isPending ? "(Pending)" : ""}</h4>
                              </CommandItem>
                            ))}
                          </CommandList>
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="w-full">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    value={revenueData.notes}
                    onChange={handleInputChange}
                    className="col-span-3"
                    placeholder="Additional Notes"
                  />
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="flat" onClick={onClose}>
                Close
              </Button>
              <Button color="primary" onClick={handleSaveRevenue}>
                {revenueData.id ? "Save changes" : "Create Revenue"}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
