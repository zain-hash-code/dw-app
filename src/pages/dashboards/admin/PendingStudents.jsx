import { Link, useNavigate } from "react-router-dom";
import {
  BadgePlus,
  Download,
  Loader2,
  MoreHorizontal,
  UserPlus,
  Merge,
  Eye,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import ServerSideDataTable from "../../../components/custom/dashboard/admin/ServerSideDatatable";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  fetchPendingStudents,
  deleteStudent,
  exportStudents,
  assignStudentToInstructor,
  mergeStudents,
  fetchStudents,
} from "@/services/admin/studentService";
import { fetchInstructors } from "@/services/admin/instructorService";
import { format } from "date-fns";

export function PendingStudents() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Assign modal states
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedInstructor, setSelectedInstructor] = useState("");
  const [instructors, setInstructors] = useState([]);
  const [isAssigning, setIsAssigning] = useState(false);

  // Merge modal states
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);
  const [targetStudents, setTargetStudents] = useState([]);
  const [selectedTargetStudent, setSelectedTargetStudent] = useState("");
  const [isMerging, setIsMerging] = useState(false);

  useEffect(() => {
    getStudents();
  }, []);

  const getStudents = async (filters = {}) => {
    try {
      setLoading(true);
      // Call pending students API without any params
      const result = await fetchPendingStudents(filters);
      setTotalPages(result.last_page);
      setCurrentPage(result.current_page);
      setPageSize(result.per_page);
      const studentsData = result.data.map((item) => ({
        id: item.id,
        first_name: item.first_name,
        last_name: item.last_name,
        email: item.email,
        phone: item.phone || "N/A",
        date_of_birth: item.date_of_birth
          ? format(new Date(item.date_of_birth), "yyyy-dd-MM")
          : "N/A",
        payment_methods: item.payment_methods || [],
        packages: item.packages || [],
        guardian_name: item.guardian_name,
        learner_permit_number: item.learner_permit_number,
        certificate_date: item.certificate_date || "N/A",
        permit_expiration_date: item.permit_expiration_date || "N/A",
        zip_code: item.zip_code || "N/A",
        middle_name: item.middle_name || "N/A",
        certificate_number: item.certificate_number || "N/A",
        city: item.city || "N/A",
        instructor: item.instructor || "N/A",
        status: item.status,
        status_display: item.status_display,
        created: item.created
          ? format(new Date(item.created), "MMM dd, yyyy")
          : "N/A",
      }));
      setData(studentsData);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch pending students", error);
      toast({
        title: "Failed to fetch pending students",
        status: "error",
      });
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchFilteredData({
      page,
      pageSize,
    });
  };

  const fetchFilteredData = (filters) => {
    const filterParams = {
      search: search || undefined,
      page: filters.page || currentPage,
      per_page: filters.pageSize || pageSize,
    };

    Object.keys(filterParams).forEach(
      (key) => filterParams[key] === undefined && delete filterParams[key],
    );

    getStudents(filterParams);
  };

  const handlePageSizeChange = (newPageSize) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
    fetchFilteredData({
      page: 1,
      pageSize: newPageSize,
    });
  };

  const handleSearchChange = (e) => {
    const searchTerm = e.target.value;
    setSearch(searchTerm);
    setCurrentPage(1);
    fetchFilteredData({
      search: searchTerm,
      page: 1,
      pageSize,
    });
  };

  const handleDelete = async (studentId) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        await deleteStudent(studentId);
        toast({
          title: "Student deleted successfully",
          description: "Student deleted successfully.",
        });
        setData((prevData) =>
          prevData.filter((student) => student.id !== studentId),
        );
        getStudents({ page: currentPage, per_page: pageSize, search });
      } catch (error) {
        console.error("Failed to delete student", error);
        toast({
          title: "Failed to delete student",
          description: "Failed to delete student.",
          variant: "error",
        });
      }
    }
  };

  const handleExportStudents = async () => {
    try {
      const response = await exportStudents();
      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "pending-students.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast({
        title: "Export Successful",
        description: "Pending students data has been exported successfully.",
      });
    } catch (error) {
      console.error("Failed to export students", error);
      toast({
        title: "Failed to Export Students",
        description: "There was an error exporting the students data.",
        variant: "error",
      });
    }
  };

  const handleOpenAssignModal = async (student) => {
    setSelectedStudent(student);
    setSelectedInstructor("");
    setIsAssignModalOpen(true);

    // Fetch instructors
    try {
      const result = await fetchInstructors();
      // Handle paginated response - extract results array
      const instructorsList = result.results || result.data || result;
      setInstructors(Array.isArray(instructorsList) ? instructorsList : []);
    } catch (error) {
      console.error("Failed to fetch instructors", error);
      toast({
        title: "Failed to fetch instructors",
        description: "Could not load instructors list.",
        variant: "error",
      });
      setInstructors([]);
    }
  };

  const handleAssignStudent = async () => {
    if (!selectedInstructor) {
      toast({
        title: "Please select an instructor",
        variant: "error",
      });
      return;
    }

    try {
      setIsAssigning(true);
      await assignStudentToInstructor(selectedStudent.id, selectedInstructor);
      toast({
        title: "Student assigned successfully",
        description: `${selectedStudent.first_name} ${selectedStudent.last_name} has been assigned to the instructor.`,
      });
      setIsAssignModalOpen(false);
      // Refresh the list
      getStudents({ page: currentPage, per_page: pageSize, search });
    } catch (error) {
      console.error("Failed to assign student", error);
      toast({
        title: "Failed to assign student",
        description:
          error.response?.data?.message ||
          "Could not assign student to instructor.",
        variant: "error",
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const handleOpenMergeModal = async (student) => {
    setSelectedStudent(student);
    setSelectedTargetStudent("");
    setIsMergeModalOpen(true);

    // Fetch all students (both pending and regular) for merge target selection
    try {
      const [pendingResult, regularResult] = await Promise.all([
        fetchPendingStudents(),
        fetchStudents(),
      ]);

      // Combine both lists and exclude the current student
      const allStudents = [
        ...(pendingResult.data || []),
        ...(regularResult.data || []),
      ].filter((s) => s.id !== student.id);

      setTargetStudents(allStudents);
    } catch (error) {
      console.error("Failed to fetch students for merge", error);
      toast({
        title: "Failed to fetch students",
        description: "Could not load students list for merging.",
        variant: "error",
      });
      setTargetStudents([]);
    }
  };

  const handleMergeStudent = async () => {
    if (!selectedTargetStudent) {
      toast({
        title: "Please select a target student",
        variant: "error",
      });
      return;
    }

    try {
      setIsMerging(true);

      // Use "pending-students" merge type for pending students
      await mergeStudents(
        selectedStudent.id,
        selectedTargetStudent,
        "pending-students",
      );

      toast({
        title: "Students merged successfully",
        description: `${selectedStudent.first_name} ${selectedStudent.last_name} has been merged successfully.`,
      });
      setIsMergeModalOpen(false);
      // Refresh the list
      getStudents({ page: currentPage, per_page: pageSize, search });
    } catch (error) {
      console.error("Failed to merge students", error);
      toast({
        title: "Failed to merge students",
        description:
          error.response?.data?.error ||
          error.response?.data?.message ||
          "Could not merge students.",
        variant: "error",
      });
    } finally {
      setIsMerging(false);
    }
  };

  const columns = [
    {
      accessorKey: "first_name",
      header: "First Name",
    },
    {
      accessorKey: "last_name",
      header: "Last Name",
    },
    {
      accessorKey: "email",
      header: "Email",
      meta: { hideOnMobile: true },
    },
    {
      accessorKey: "city",
      header: "City",
    },
    {
      accessorKey: "packages",
      header: "Packages",
      meta: { hideOnMobile: true },
      cell: ({ row }) => {
        const packages = row.original.packages || [];

        return (
          <div className="flex flex-wrap gap-1">
            {packages.length > 0 ? (
              packages.map((pkg, index) => (
                <Badge key={index} variant="secondary">
                  {pkg.package_name}
                </Badge>
              ))
            ) : (
              <span className="text-gray-500">No packages</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "payment_methods",
      header: "Payment Method",
      meta: { hideOnMobile: true, align: "left" },
      cell: ({ row }) => {
        const paymentMethods = row.original.payment_methods || [];

        return (
          <div className="flex flex-wrap gap-1">
            {paymentMethods.length > 0 ? (
              paymentMethods.map((method, index) => (
                <Badge key={index} variant="success">
                  {method}
                </Badge>
              ))
            ) : (
              <span className="text-gray-500">N/A</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "created",
      header: "Created At",
      cell: ({ row }) => {
        return row.original.created || "N/A";
      },
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleView = () =>
          navigate(`/admin/students/view/${row.original.id}`);
        const handleMergeClick = () => handleOpenMergeModal(row.original);
        const handleDeleteClick = () => handleDelete(row.original.id);
        const handleAssignClick = () => handleOpenAssignModal(row.original);

        return (
          <div className="flex space-x-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Student Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={handleAssignClick}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Assign Student
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleView}>
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleMergeClick}>
                    <Merge className="h-4 w-4 mr-2" />
                    Merge
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleDeleteClick}>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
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
                <div className="flex flex-col md:flex-row gap-3 w-full lg:w-auto">
                  <Input
                    placeholder="Search by name or permit number"
                    value={search}
                    onChange={handleSearchChange}
                    className="w-full lg:w-72"
                  />
                  <div className="flex gap-2 w-full md:w-auto">
                    <Button
                      size="sm"
                      className="flex-1 md:flex-none gap-1"
                      onClick={handleExportStudents}
                    >
                      <Download className="h-4 w-4 mr-1" /> Export to CSV
                    </Button>
                    <Button size="sm" className="flex-1 md:flex-none gap-1">
                      <Link
                        to="/admin/students/create"
                        className="flex items-center gap-x-2"
                      >
                        <BadgePlus className="h-4 w-4 mr-1" />
                        Create Student
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ServerSideDataTable
                  link={`/verifications/`}
                  data={data}
                  columns={columns}
                  loading={loading}
                  totalPages={totalPages}
                  currentPage={currentPage}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                  pageSize={pageSize}
                />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Assign Student Modal */}
      <Dialog open={isAssignModalOpen} onOpenChange={setIsAssignModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Student to Instructor</DialogTitle>
            <DialogDescription>
              Select an instructor to assign{" "}
              {selectedStudent &&
                `${selectedStudent.first_name} ${selectedStudent.last_name}`}{" "}
              to.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="student-name">Student Name</Label>
              <Input
                id="student-name"
                value={
                  selectedStudent
                    ? `${selectedStudent.first_name} ${selectedStudent.last_name}`
                    : ""
                }
                disabled
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="instructor">Select Instructor</Label>
              <Select
                value={selectedInstructor}
                onValueChange={setSelectedInstructor}
              >
                <SelectTrigger id="instructor">
                  <SelectValue placeholder="Choose an instructor" />
                </SelectTrigger>
                <SelectContent>
                  {instructors.map((instructor) => (
                    <SelectItem key={instructor.id} value={instructor.id}>
                      {instructor.user?.first_name} {instructor.user?.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAssignModalOpen(false)}
              disabled={isAssigning}
            >
              Cancel
            </Button>
            <Button onClick={handleAssignStudent} disabled={isAssigning}>
              {isAssigning ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Assigning...
                </>
              ) : (
                "Assign Student"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Merge Student Modal */}
      <Dialog open={isMergeModalOpen} onOpenChange={setIsMergeModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Merge Student</DialogTitle>
            <DialogDescription>
              Select a target student to merge{" "}
              {selectedStudent &&
                `${selectedStudent.first_name} ${selectedStudent.last_name}`}{" "}
              into. The current student will be deleted and all data will be
              transferred to the target student.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="current-student">
                Current Student (will be deleted)
              </Label>
              <Input
                id="current-student"
                value={
                  selectedStudent
                    ? `${selectedStudent.first_name} ${selectedStudent.last_name}`
                    : ""
                }
                disabled
                className="bg-red-50 border-red-200"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="target-student">
                Target Student (will be kept)
              </Label>
              <Select
                value={selectedTargetStudent}
                onValueChange={setSelectedTargetStudent}
              >
                <SelectTrigger id="target-student">
                  <SelectValue placeholder="Choose target student" />
                </SelectTrigger>
                <SelectContent>
                  {targetStudents.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.first_name} {student.last_name} ({student.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsMergeModalOpen(false)}
              disabled={isMerging}
            >
              Cancel
            </Button>
            <Button
              onClick={handleMergeStudent}
              disabled={isMerging}
              variant="destructive"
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
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default PendingStudents;
