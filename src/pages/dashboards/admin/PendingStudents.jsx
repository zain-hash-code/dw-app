import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import DataTable from "@/components/custom/dashboard/admin/DataTable";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchPendingStudents,
  mergePendingStudents,
} from "@/services/admin/pendingStudentService";
import {
  deletePendingStudent,
  archivePendingStudent,
} from "../../../services/admin/pendingStudentService";
import { Check, ChevronsUpDown, RefreshCw, Trash2 } from "lucide-react";
import { getInstructorsAndContractors } from "../../../services/admin/instructorService";
import MergeStudent from "@/components/custom/admin/MergeStudents";

export function PendingStudents() {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [transferLoading, setTransferLoading] = useState(false);
  const [search, setSearch] = useState("");

  const { toast } = useToast();
  // const [openInstructor, setOpenInstructor] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState("");
  const [instructors, setInstructors] = useState([]);
  const [openTransferDialog, setOpenTransferDialog] = useState(false);
  const [openInstructor, setOpenInstructor] = useState(false);
  // const [openInstructorPopover, setOpenInstructorPopover] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const statusMapping = {
    0: "Pending",
    1: "Acknowledged",
    2: "Contacted",
    3: "Scheduled",
    4: "Started",
  };

  const refetchPendingStudents = async () => {
    try {
      setLoading(true);
      const result = await fetchPendingStudents();
      const pendingStudentsData = result.pending_students.map((item) => ({
        id: item.id,
        first_name: item.first_name,
        last_name: item.last_name,
        email: item.email,
        phone: item.phone || "N/A",
        city: item.city,
        status: item.status,
        package: item.package,
        instructor: item.instructor || null,
        date_of_birth: item.date_of_birth || "N/A",
        phone_number: item.phone_number || "N/A",
        address: item.address || "N/A",
        created_at: item.created_at,
      }));
      setData(pendingStudentsData);
      setFilteredData(pendingStudentsData);
    } catch (error) {
      console.error("Failed to refetch pending students", error);
      toast({
        title: "Failed to refetch pending students",
        status: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const getPendingStudents = async () => {
      try {
        setLoading(true);
        const result = await fetchPendingStudents();
        const pendingStudentsData = result.pending_students.map((item) => ({
          id: item.id,
          first_name: item.first_name,
          last_name: item.last_name,
          email: item.email,
          phone: item.phone || "N/A",
          city: item.city,
          status: item.status,
          package: item.package,
          instructor: item.instructor || null,
          date_of_birth: item.date_of_birth || "N/A",
          phone_number: item.phone_number || "N/A",
          address: item.address || "N/A",
          created_at: item.created_at,
        }));
        setData(pendingStudentsData);
        setFilteredData(pendingStudentsData);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch pending students", error);
        toast({
          title: "Failed to fetch pending students",
          status: "error",
        });
      }
    };

    const getInstructors = async () => {
      try {
        const result = await getInstructorsAndContractors();
        console.log("Fetched instructors:", result);

        const instructorsData = result.map((item) => ({
          id: item.id,
          user_id: item.user.id,
          name: item.user.name,
          email: item.user.email,
          phone_number: item.phone_number || "N/A",
          plate_number: item.plate_number || "N/A",
          license_number: item.license_number || "N/A",
        }));
        setInstructors(instructorsData);
      } catch (error) {
        console.error("Failed to fetch instructors", error);
        toast({
          title: "Failed to fetch instructors",
          status: "error",
        });
      }
    };
    getInstructors();
    getPendingStudents();
  }, [toast]);

  useEffect(() => {
    const filtered = data.filter(
      (student) =>
        student.first_name.toLowerCase().includes(search.toLowerCase()) ||
        student.last_name.toLowerCase().includes(search.toLowerCase()) ||
        student.city.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredData(filtered);
  }, [search, data]);

  const handleInstructorChange = (instructorId) => {
    console.log("Selected instructor:", instructorId);
    setSelectedInstructor(instructorId);
    setOpenInstructor(false);
    // setOpenTransferDialog(false);
  };

  const handleMerge = async (mergeData) => {
    try {
      const { currentStudentId, existingStudentId, isExistingStudentPending } =
        mergeData;
      const res = await mergePendingStudents(
        currentStudentId,
        existingStudentId,
        isExistingStudentPending
      );

      if (res.success) {
        toast({
          title: "Success",
          description: "Students merged successfully.",
          status: "success",
        });
        // Refetch data to update the UI
        await refetchPendingStudents();
      } else {
        toast({
          title: "Error",
          description: "Failed to merge students. " + res.message,
          status: "error",
        });
      }
    } catch (error) {
      console.error("Failed to merge students", error);
      toast({
        title: "Error",
        description: "Failed to merge students. Please try again.",
        status: "error",
      });
    }
  };

  const handleArchive = async (id) => {
    try {
      if (window.confirm("Are you sure you want to delete this student?")) {
        await archivePendingStudent(id);
        toast({
          title: "Success",
          description: "Student delete successfully.",
          status: "success",
        });

        setData(data.filter((student) => student.id !== id));
        setFilteredData(filteredData.filter((student) => student.id !== id));
      }
    } catch (error) {
      console.error("Failed to archive student", error);
      toast({
        title: "Failed to archive student",
        status: "error",
      });
    }
  };

  const handleTransfer = async (id) => {
    let selectedStudentId = null;
    var isAssigning = false;
    //use id when its a number
    if (typeof id === "number") {
      selectedStudentId = id;
      isAssigning = false;
    } else if (selectedStudent) {
      selectedStudentId = selectedStudent;
      isAssigning = true;

      if (selectedInstructor === "") {
        toast({
          title: "Please select an instructor",
          status: "error",
        });
        return;
      }
    }
    console.log("Selected student id:", selectedStudentId);

    try {
      if (window.confirm("Are you sure you want to transfer this student?")) {
        setTransferLoading(true);
        await deletePendingStudent(
          selectedStudentId,
          selectedInstructor,
          isAssigning
        );
        toast({
          title: "Success",
          description: "Student transferred successfully.",
          status: "success",
        });

        // Only remove from tables if not assigning (actual transfer/delete)
        if (!isAssigning) {
          setData(data.filter((student) => student.id !== selectedStudentId));
          setFilteredData(
            filteredData.filter((student) => student.id !== selectedStudentId)
          );
        } else {
          // If assigning instructor, refetch data to update UI
          await refetchPendingStudents();
        }

        setOpenTransferDialog(false);
        setSelectedInstructor("");
        setSelectedStudent(null);
      }
    } catch (error) {
      console.error("Failed to transfer student", error);
      toast({
        title: "Failed to transfer student",
        status: "error",
      });
    } finally {
      setTransferLoading(false);
    }
  };

  const columns = [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => row.original.id,
    },
    {
      accessorKey: "first_name",
      header: "Full Name",
      cell: ({ row }) => `${row.original.first_name} ${row.original.last_name}`,
    },
    { accessorKey: "email", header: "Email" },
    {
      accessorKey: "instructor_id",
      header: "Instructor",
      cell: ({ row }) =>
        row.original?.instructor ? row.original.instructor.name : "N/A",
    },
    { accessorKey: "phone", header: "Phone" },
    { accessorKey: "city", header: "City" },
    { accessorKey: "package", header: "Package" },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <Badge>{statusMapping[row.original.status]}</Badge>,
    },
    {
      accessorKey: "created_at",
      header: "Created At",
      cell: ({ row }) => {
        const createdAt = new Date(row.original.created_at);
        return createdAt.toLocaleString(); // This will show both date and time
      },
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex space-x-2">
          {row.original.instructor ? (
            // If student has an instructor, show the old button
            <>
              <Button
                variant="outline"
                onClick={() => handleTransfer(row.original.id)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={24}
                  height={24}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-circle-fading-arrow-up w-4 h-4 mr-2"
                >
                  <path d="M12 2a10 10 0 0 1 7.38 16.75" />
                  <path d="m16 12-4-4-4 4" />
                  <path d="M12 16V8" />
                  <path d="M2.5 8.875a10 10 0 0 0-.5 3" />
                  <path d="M2.83 16a10 10 0 0 0 2.43 3.4" />
                  <path d="M4.636 5.235a10 10 0 0 1 .891-.857" />
                  <path d="M8.644 21.42a10 10 0 0 0 7.631-.38" />
                </svg>
                Transfer to My Students
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedStudent(row.original.id);
                  setOpenTransferDialog(true);
                }}
              >
                Re-Assign Instructor
              </Button>
            </>
          ) : (
            // If student does not have an instructor, show the "Assign Instructor" button
            <Button
              variant="outline"
              onClick={() => {
                setSelectedStudent(row.original.id);
                setOpenTransferDialog(true);
              }}
            >
              Assign Instructor
            </Button>
          )}
          <Button
            variant="danger"
            className="bg-destructive text-white"
            onClick={() => handleArchive(row.original.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <MergeStudent
            currentStudent={row.original}
            onMerge={handleMerge}
            onCancel={() => {
              console.log("Merge cancelled");
            }}
            mergeType="pending-students"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="w-full">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
                <div className="grid gap-2">
                  <CardTitle>Pending Students</CardTitle>
                  <CardDescription className="md:block">
                    Manage pending students & their details
                  </CardDescription>
                </div>
                <div className="flex w-full lg:w-auto">
                  <Input
                    placeholder="Search by name or city"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full lg:w-72"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/admin/pending-students`}
                  data={filteredData}
                  columns={columns}
                  loading={loading}
                  filterColumn="name"
                  showFilter={true}
                />
              </CardContent>
            </Card>
          </div>
          <Dialog
            open={openTransferDialog}
            onOpenChange={setOpenTransferDialog}
          >
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {" "}
                  {data.find((student) => student.id === selectedStudent)
                    ?.instructor
                    ? "Re-Assign Instructor"
                    : "Assign Instructor"}
                </DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <Popover
                  open={openInstructor}
                  onOpenChange={setOpenInstructor}
                  className="w-full"
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openInstructor}
                      className="w-full justify-between"
                      disabled={transferLoading}
                    >
                      {selectedInstructor
                        ? instructors.find(
                            (instructor) =>
                              instructor.user_id === selectedInstructor
                          )?.name || "Select instructor..."
                        : "Select instructor..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    side="bottom"
                    align="left"
                    className="w-full max-h-[300px] overflow-auto p-0"
                  >
                    <Command>
                      <CommandInput placeholder="Search instructor..." />
                      <CommandEmpty>No instructor found.</CommandEmpty>
                      <CommandGroup>
                        <CommandList>
                          {instructors.map((instructor) => (
                            <CommandItem
                              key={instructor.user_id}
                              value={instructor.name}
                              onSelect={() =>
                                handleInstructorChange(instructor.user_id)
                              }
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  selectedInstructor === instructor.user_id
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              <h4>
                                {instructor.name}{" "}
                                <span className="text-black/40">
                                  ({instructor.license_number})
                                </span>
                              </h4>
                            </CommandItem>
                          ))}
                        </CommandList>
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
              <DialogFooter>
                <Button onClick={handleTransfer} disabled={transferLoading}>
                  {transferLoading ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Transferring...
                    </>
                  ) : (
                    "Transfer"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}

export default PendingStudents;
