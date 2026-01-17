import { Link, useNavigate } from "react-router-dom";
import {
  BadgePlus,
  Download,
  FileSignature,
  Copy,
  Loader2,
  MoreHorizontal,
  FileText,
  FileSearch2,
  UserPlus,
  Merge,
  Eye,
  Trash2,
  Calendar,
  X,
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
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/rowtabs";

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
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  fetchStudents,
  deleteStudent,
  exportStudents,
  mergeStudents,
  signContract,
  sendContractEmail,
  assignStudentToInstructor,
  fetchPendingStudents,
  sendStudentScheduleAsIcs,
} from "@/services/admin/studentService";
import { fetchInstructors } from "@/services/admin/instructorService";
import SendScheduleButton from "@/components/custom/SendScheduleButton";
import { generatePDFReport } from "@/services/pdfService";
import { generateOneOnOneReport } from "@/services/instructor/documentService"; // Assuming this service is available for admin as well
import { saveAs } from "file-saver";
import Spinner from "@/components/ui/spinner";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@headlessui/react";

export function Students() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [fullData, setFullData] = useState([]); // Store all data for filtering
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [signingContractId, setSigningContractId] = useState(null);
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [contractUrl, setContractUrl] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  // Tab filter states
  const [activeTab, setActiveTab] = useState("all");
  const [pendingCount, setPendingCount] = useState(0);
  const [assignedCount, setAssignedCount] = useState(0);

  // Assign modal states
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState("");
  const [instructors, setInstructors] = useState([]);
  const [isAssigning, setIsAssigning] = useState(false);

  // Merge modal states
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);
  const [targetStudents, setTargetStudents] = useState([]);
  const [selectedTargetStudent, setSelectedTargetStudent] = useState("");
  const [isMerging, setIsMerging] = useState(false);

  // Send schedule state
  const [sendingScheduleId, setSendingScheduleId] = useState(null);
  const [sendScheduleDialogOpen, setSendScheduleDialogOpen] = useState(false);
  const [selectedStudentForSchedule, setSelectedStudentForSchedule] =
    useState(null);

  // States for PDF generation dialogs (ported from instructor component)
  const [shouldEmailStudent, setShouldEmailStudent] = useState(false);
  const [openDialogId, setOpenDialogId] = useState(null);
  const [openDialogIdOneOnOne, setOpenDialogIdOneOnOne] = useState(null);
  const [ratingScore, setRatingScore] = useState(null);
  const [downloadLoading, setDownloadLoading] = useState(false); // Used for both PDF generations
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reportOption, setReportOption] = useState("all");

  useEffect(() => {
    getStudents();
  }, []);

  const getStudents = async (filters = {}) => {
    try {
      setLoading(true);
      const result = await fetchStudents(filters);
      // No need for fullData if not used elsewhere for filtering/display logic outside ServerSideDataTable
      setTotalPages(result.last_page);
      setCurrentPage(result.current_page);
      setPageSize(result.per_page);
      const studentsData = result.data.map((item) => ({
        id: item.id,
        first_name: item.first_name,
        last_name: item.last_name,
        email: item.email,
        phone: item.phone || "N/A",
        instructor_name: item.instructor ? item.instructor.name : "Pending",
        payment_methods: item.payment_methods || [], // Backend returns array
        guardian_name: item.guardian_name,
        learner_permit_number: item.learner_permit_number,
        certificate_date: item.certificate_date || "N/A",
        permit_expiration_date: item.permit_expiration_date || "N/A",
        zip_code: item.zip_code || "N/A",
        middle_name: item.middle_name || "N/A",
        certificate_number: item.certificate_number || "N/A",
        city: item.city || "N/A",
        instructor: item.instructor || "N/A",
        // These properties are crucial for conditional rendering of document actions
        show_generate_report_action: item.show_generate_report_action,
        show_get_signature_action: item.show_get_signature_action,
        show_generate_one_on_one_action: item.show_generate_one_on_one_action,
        documents: item.documents, // Needed for view document in instructor component, keeping it here just in case
      }));

      // Store full data for filtering
      setFullData(studentsData);

      // Calculate counts
      const pending = studentsData.filter(
        (student) => student.instructor_name === "Pending",
      ).length;
      const assigned = studentsData.filter(
        (student) => student.instructor_name !== "Pending",
      ).length;
      setPendingCount(pending);
      setAssignedCount(assigned);

      // Apply tab filter
      const filteredData = applyTabFilter(studentsData, activeTab);
      setData(filteredData);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch students", error);
      toast({
        title: "Failed to fetch students",
        status: "error",
      });
    }
  };

  const applyTabFilter = (studentsData, tab) => {
    switch (tab) {
      case "pending":
        return studentsData.filter(
          (student) => student.instructor_name === "Pending",
        );
      case "assigned":
        return studentsData.filter(
          (student) => student.instructor_name !== "Pending",
        );
      default:
        return studentsData;
    }
  };

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    const filteredData = applyTabFilter(fullData, newTab);
    setData(filteredData);
    setCurrentPage(1); // Reset to first page when changing tabs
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
    // When searching, we need to fetch fresh data and then apply tab filter
    fetchFilteredData({
      search: searchTerm,
      page: 1,
      pageSize,
    });
  };

  const handleClearSearch = () => {
    setSearch("");
    setCurrentPage(1);
    // When clearing search, fetch fresh data and apply tab filter
    fetchFilteredData({
      search: "",
      page: 1,
      pageSize,
    });
  };

  const handleGeneratePDFReport = async (
    studentId,
    ratingScore,
    shouldEmailStudent,
  ) => {
    if (
      window.confirm(
        "Are you sure you want to generate report for this student?",
      )
    ) {
      try {
        setDownloadLoading(studentId);
        const response = await generatePDFReport(
          studentId,
          ratingScore,
          shouldEmailStudent,
        );
        toast({
          title: "PDF generated successfully",
          description: "PDF generated successfully.",
        });
        const blob = new Blob([response]);
        saveAs(blob, `student-report-${studentId}.zip`); // Assuming it's a zip as in instructor component
      } catch (error) {
        console.error("Failed to generate PDF", error);
        toast({
          title: "Failed to generate PDF",
          description: "Failed to generate PDF.",
          variant: "error",
        });
      } finally {
        setDownloadLoading(false);
        setOpenDialogId(null); // Close dialog after action
      }
    }
  };

  const handleGenerateOneOnOnePDF = async (studentId) => {
    try {
      setDownloadLoading(studentId);
      let response = null;

      if (!fromDate || !toDate || reportOption === "all") {
        response = await generateOneOnOneReport(
          studentId,
          null,
          null,
          shouldEmailStudent,
        );
      } else if (fromDate !== "" && toDate !== "" && reportOption === "range") {
        response = await generateOneOnOneReport(
          studentId,
          fromDate,
          toDate,
          shouldEmailStudent,
        );
      } else {
        toast({
          title: "Error",
          description: "Invalid date range.",
          variant: "destructive",
        });
        setDownloadLoading(null);
        return;
      }

      if (response.error === -1) {
        toast({
          title: "Error",
          description: response.message,
          variant: "destructive",
        });
        setDownloadLoading(null);
        return;
      }

      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `one-on-one-report-${studentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

      toast({
        title: "One-on-One PDF generated successfully",
        description: "The one-on-one report has been generated.",
      });
    } catch (error) {
      console.error("Error generating One-on-One report:", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || error.message,
        variant: "destructive",
      });
    } finally {
      setDownloadLoading(null);
      setOpenDialogIdOneOnOne(null); // Close dialog after action
    }
  };

  const handleDelete = async (studentId) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        await deleteStudent(studentId);
        toast({
          title: "Student deleted successfully",
          description: "Student deleted successfully.",
        });
        // Optimistically update UI without full reload
        setData((prevData) =>
          prevData.filter((student) => student.id !== studentId),
        );
        // You might want to re-fetch to ensure pagination is correct if items per page changes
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
      link.setAttribute("download", "students.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast({
        title: "Export Successful",
        description: "Students data has been exported successfully.",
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

  const handleSignContract = async (studentId, email) => {
    try {
      setSigningContractId(studentId);
      const response = await signContract(studentId, email);
      console.log("Contract signing response:", response);
      // Backend returns signing_url from DocuSeal
      const signingUrl = response.signing_url || response.embed_src;
      setContractUrl(signingUrl);
      setIsContractModalOpen(true);
      setSelectedStudent({ id: studentId, email: email });
      // Open in new tab if signing URL is available
      if (signingUrl) {
        window.open(signingUrl, "_blank");
      }
      toast({
        title: "Contract sent successfully",
        description:
          "Contract has been sent via DocuSeal. The signer will receive an email.",
      });
    } catch (error) {
      console.error("Failed to sign contract", error);
      toast({
        title: "Error",
        description:
          error.response?.data?.error ||
          error.message ||
          "Failed to sign contract. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSigningContractId(null);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(contractUrl);
      toast({
        title: "Success",
        description: "URL copied to clipboard",
      });
    } catch (error) {
      console.error("Failed to copy URL", error);
      toast({
        title: "Error",
        description: "Failed to copy URL to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleSendEmail = async () => {
    try {
      setIsSendingEmail(true);
      await sendContractEmail(
        selectedStudent.id,
        selectedStudent.email,
        contractUrl,
      );
      toast({
        title: "Email sent successfully",
        description: "Contract signing email has been sent successfully.",
      });
    } catch (error) {
      console.error("Failed to send email", error);
      toast({
        title: "Error",
        description: "Failed to send contract signing email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleRadioChange = (v) => {
    setRatingScore(v);
  };

  const handleRadioChangeOneOnOne = (v) => {
    setReportOption(v);
  };

  const handleShouldEmailStudentChange = (checked) => {
    setShouldEmailStudent(checked);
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

      // Use "default" merge type for regular students
      await mergeStudents(selectedStudent.id, selectedTargetStudent, "default");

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

  const handleSendSchedule = async (student) => {
    setSelectedStudentForSchedule(student);
    setSendScheduleDialogOpen(true);
  };

  const confirmSendSchedule = async () => {
    if (!selectedStudentForSchedule) return;

    try {
      setSendingScheduleId(selectedStudentForSchedule.id);
      setSendScheduleDialogOpen(false);
      console.log(
        "🔄 Starting to send schedule for student:",
        selectedStudentForSchedule.id,
      );

      const response = await sendStudentScheduleAsIcs(
        selectedStudentForSchedule.id,
        "admin",
      );
      console.log("✅ Send schedule response:", response);

      // Check if the response indicates no events
      if (
        response &&
        ((response.message &&
          (response.message.includes("No upcoming events found") ||
            response.message.includes("No upcoming schedules found"))) ||
          (response.data &&
            response.data.message &&
            (response.data.message.includes("No upcoming events found") ||
              response.data.message.includes("No upcoming schedules found"))))
      ) {
        console.warn("⚠️ No upcoming schedules found for student");
        toast({
          title: "No Events Found",
          description: "Student has no upcoming schedules to send",
          variant: "destructive",
        });
      } else {
        const eventsCount = response?.events_count || 0;
        console.log(
          "✅ Schedule email sent successfully with",
          eventsCount,
          "events",
        );
        toast({
          title: "Schedule sent",
          description: `Email with .ics file sent to ${selectedStudentForSchedule.first_name} ${selectedStudentForSchedule.last_name}${eventsCount > 0 ? ` (${eventsCount} event${eventsCount > 1 ? "s" : ""})` : ""}`,
        });
      }
    } catch (error) {
      console.error("❌ Failed to send schedule:", error);

      // Extract detailed error message from response
      let errorMessage = "Failed to send schedule email";

      if (error?.response?.data) {
        const errorData = error.response.data;

        // Check for specific error fields
        if (errorData.email) {
          errorMessage = Array.isArray(errorData.email)
            ? errorData.email[0]
            : errorData.email;
        } else if (errorData.schedules) {
          errorMessage = Array.isArray(errorData.schedules)
            ? errorData.schedules[0]
            : errorData.schedules;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setSendingScheduleId(null);
      setSelectedStudentForSchedule(null);
    }
  };

  // Not directly asked to port this, but canSeeDocumentsButton was in instructor component
  // Re-adding this as a basic check since original admin component didn't have specific conditions
  const canSeeDocumentsButton = (student) => {
    return (
      student.show_generate_report_action ||
      student.show_get_signature_action ||
      student.show_generate_one_on_one_action
    );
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
      accessorKey: "phone",
      header: "Phone",
    },
    {
      accessorKey: "payment_methods",
      header: "Payment Method",
      meta: { hideOnMobile: true },
      cell: ({ row }) => {
        const paymentMethods = row.original.payment_methods || [];

        return (
          <div className="flex flex-wrap gap-1 ml-12">
            {paymentMethods.length > 0 ? (
              paymentMethods.map((method, index) => (
                <Badge key={index} variant="success">
                  {method}
                </Badge>
              ))
            ) : (
              <span className="text-gray-500 ml-0">N/A</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "instructor_name",
      header: "Instructor",
      meta: { hideOnMobile: true },
      cell: ({ row }) => {
        const instructorName = row.original.instructor_name;
        return (
          <div className="text-left">
            {instructorName === "Pending" ? (
              <Badge variant="warning">Pending</Badge>
            ) : (
              <span>{instructorName}</span>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleView = () =>
          navigate(`/admin/students/view/${row.original.id}`);
        const handleEdit = () =>
          navigate(`/admin/students/edit/${row.original.id}`);
        const handleDeleteClick = () => handleDelete(row.original.id);
        const handleAssignClick = () => handleOpenAssignModal(row.original);

        // Check if student is pending (instructor_name is "Pending")
        const isPendingStudent = row.original.instructor_name === "Pending";

        return (
          <>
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
                    <DropdownMenuItem
                      onClick={() =>
                        handleSignContract(row.original.id, row.original.email)
                      }
                      disabled={signingContractId === row.original.id}
                    >
                      {signingContractId === row.original.id ? (
                        <Spinner className="h-4 w-4 mr-2" />
                      ) : (
                        <FileSignature className="h-4 w-4 mr-2" />
                      )}
                      <span>Sign Contract</span>
                    </DropdownMenuItem>

                    {/* Show Assign Student button only for pending students */}
                    {isPendingStudent && (
                      <DropdownMenuItem onClick={handleAssignClick}>
                        <UserPlus className="h-4 w-4 mr-2" />
                        <span>Assign Student</span>
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuItem onClick={handleView}>
                      <Eye className="h-4 w-4 mr-2" />
                      <span>View</span>
                    </DropdownMenuItem>

                    <DropdownMenuItem onClick={handleEdit}>
                      <BadgePlus className="h-4 w-4 mr-2" />
                      <span>Edit</span>
                    </DropdownMenuItem>

                    <DropdownMenuItem onClick={handleDeleteClick}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      <span>Delete</span>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />

                    {/* Only show Send Schedule for students with assigned instructors */}
                    {row.original.instructor_name !== "Pending" && (
                      <DropdownMenuItem
                        onClick={() => handleSendSchedule(row.original)}
                        disabled={sendingScheduleId === row.original.id}
                      >
                        {sendingScheduleId === row.original.id ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Calendar className="h-4 w-4 mr-2" />
                        )}
                        <span>Send Schedule</span>
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuItem
                      onClick={() => handleOpenMergeModal(row.original)}
                    >
                      <Merge className="h-4 w-4 mr-2" />
                      <span>Merge Student</span>
                    </DropdownMenuItem>

                    {/* PDF Generation options inside dropdown */}
                    {canSeeDocumentsButton(row.original) && (
                      <>
                        {row.original.show_generate_report_action && (
                          <DropdownMenuItem
                            onSelect={(event) => {
                              event.preventDefault();
                              setOpenDialogId(row.original.id);
                            }}
                            disabled={downloadLoading === row.original.id}
                          >
                            {downloadLoading === row.original.id ? (
                              <Spinner size={16} className="mr-2" />
                            ) : (
                              <FileText className="mr-2 h-4 w-4" />
                            )}
                            <span>Generate PDF</span>
                          </DropdownMenuItem>
                        )}

                        {row.original.show_generate_one_on_one_action && (
                          <DropdownMenuItem
                            onSelect={(event) => {
                              event.preventDefault();
                              setOpenDialogIdOneOnOne(row.original.id);
                            }}
                            disabled={downloadLoading === row.original.id}
                          >
                            {downloadLoading === row.original.id ? (
                              <Spinner size={16} className="mr-2" />
                            ) : (
                              <Download className="mr-2 h-4 w-4" />
                            )}
                            <span>Generate One-on-One PDF</span>
                          </DropdownMenuItem>
                        )}
                      </>
                    )}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Dialog for Generating Main PDF */}
            {openDialogId === row.original.id && (
              <div className="fixed inset-0 z-50 overflow-y-auto">
                <div
                  className="fixed inset-0 bg-black bg-opacity-30"
                  onClick={() => setOpenDialogId(null)}
                />
                <div className="flex min-h-full items-center justify-center p-4">
                  <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl overflow-hidden">
                    <button
                      onClick={() => setOpenDialogId(null)}
                      className="absolute right-4 top-4 text-gray-400 hover:text-gray-500"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                    <h3 className="text-lg font-medium leading-6 text-gray-900">
                      Confirmation
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Please confirm the settings before generating the PDF.
                      </p>
                    </div>
                    <div className="mt-4 space-y-4">
                      <label className="mb-2 block">
                        Choose Final Score Rating
                      </label>
                      <RadioGroup
                        onValueChange={handleRadioChange}
                        value={ratingScore}
                        className="space-y-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="fair" id="fair" />
                          <Label htmlFor="fair">Fair</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="good" id="good" />
                          <Label htmlFor="good">Good</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem
                            value="needs_improvement"
                            id="needs_improvement"
                          />
                          <Label htmlFor="needs_improvement">
                            Needs Improvement
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>
                    <div className="mt-4">
                      <div className="relative flex items-start">
                        <div className="flex h-6 items-center">
                          <Checkbox
                            checked={shouldEmailStudent}
                            onChange={handleShouldEmailStudentChange}
                            className="group block size-4 rounded border bg-white data-[checked]:bg-blue-500"
                          >
                            <svg
                              className="stroke-white opacity-0 group-data-[checked]:opacity-100"
                              viewBox="0 0 14 14"
                              fill="none"
                            >
                              <path
                                d="M3 8L6 11L11 3.5"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </Checkbox>
                        </div>
                        <div className="ml-3 text-sm leading-6">
                          <label
                            htmlFor="shouldEmailStudent"
                            className="font-medium text-gray-900"
                          >
                            Alert the Student
                          </label>
                          <p className="text-sm text-gray-500">
                            An email will be sent to the student.
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-6 flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setOpenDialogId(null)}
                      >
                        Close
                      </Button>
                      <Button
                        type="button"
                        className="bg-gray-700 text-white"
                        onClick={() =>
                          handleGeneratePDFReport(
                            row.original.id,
                            ratingScore,
                            shouldEmailStudent,
                          )
                        }
                      >
                        {downloadLoading === row.original.id ? (
                          <Spinner size={24} className="mx-auto" />
                        ) : (
                          "Generate PDF"
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Dialog for Generating One-on-One PDF */}
            {openDialogIdOneOnOne === row.original.id && (
              <div className="fixed inset-0 z-50 overflow-y-auto">
                <div
                  className="fixed inset-0 bg-black bg-opacity-30"
                  onClick={() => setOpenDialogIdOneOnOne(null)}
                />
                <div className="flex min-h-full items-center justify-center p-4">
                  <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                    <button
                      onClick={() => setOpenDialogIdOneOnOne(null)}
                      className="absolute right-4 top-4 text-gray-400 hover:text-gray-500"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                    <h3 className="text-lg font-medium leading-6 text-gray-900">
                      Generate One-on-One PDF
                    </h3>
                    <div className="mt-4 space-y-4">
                      <label htmlFor="" className="mb-2">
                        Pick an option for generating the report.
                      </label>
                      <RadioGroup
                        onValueChange={handleRadioChangeOneOnOne}
                        value={reportOption}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="all" id="all-one-on-one" />
                          <Label htmlFor="all-one-on-one">
                            Generate the report for all one-on-one sessions.
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="range" id="range-one-on-one" />
                          <Label htmlFor="range-one-on-one">
                            Generate the report for a specific date range.
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>
                    {reportOption === "range" && (
                      <div className="flex flex-col space-y-2 mt-4">
                        <div className="grid grid-cols-3 items-center gap-2">
                          <Label htmlFor="from" className="text-left">
                            From
                          </Label>
                          <Input
                            type="date"
                            id="from"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            className="col-span-2"
                          />
                        </div>
                        <div className="grid grid-cols-3 items-center gap-2">
                          <Label htmlFor="to" className="text-left">
                            To
                          </Label>
                          <Input
                            type="date"
                            id="to"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            className="col-span-2"
                          />
                        </div>
                      </div>
                    )}
                    <div className="mt-4">
                      <div className="relative flex items-start">
                        <div className="flex h-6 items-center">
                          <Checkbox
                            checked={shouldEmailStudent}
                            onChange={handleShouldEmailStudentChange}
                            className="group block size-4 rounded border bg-white data-[checked]:bg-blue-500"
                          >
                            <svg
                              className="stroke-white opacity-0 group-data-[checked]:opacity-100"
                              viewBox="0 0 14 14"
                              fill="none"
                            >
                              <path
                                d="M3 8L6 11L11 3.5"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </Checkbox>
                        </div>
                        <div className="ml-3 text-sm leading-6">
                          <label
                            htmlFor="shouldEmailStudent-one-on-one"
                            className="font-medium text-gray-900"
                          >
                            Alert the Student
                          </label>
                          <p className="text-sm text-gray-500">
                            An email will be sent to the student.
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-6 flex justify-end gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => setOpenDialogIdOneOnOne(null)}
                      >
                        Close
                      </Button>
                      <Button
                        onClick={() =>
                          handleGenerateOneOnOnePDF(row.original.id)
                        }
                      >
                        {downloadLoading === row.original.id ? (
                          <Spinner size={24} className="mx-auto" />
                        ) : (
                          "Generate PDF"
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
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
                  <CardTitle>Students</CardTitle>
                  <CardDescription className="md:block">
                    Manage students & their details
                  </CardDescription>
                </div>
                <div className="flex flex-col md:flex-row gap-3 w-full lg:w-auto">
                  <div className="relative w-full lg:w-72">
                    <Input
                      placeholder="Search by name"
                      value={search}
                      onChange={handleSearchChange}
                      className="pr-8"
                    />
                    {search && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0 hover:bg-gray-100"
                        onClick={handleClearSearch}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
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
                {/* Student Filter Tabs */}
                <div className="mb-6">
                  <Tabs value={activeTab} onValueChange={handleTabChange}>
                    {/* Mobile Layout: All on first row, Pending/Assigned on second row */}
                    <div className="flex flex-col gap-2 md:hidden">
                      <TabsList className="grid w-full grid-cols-1">
                        <TabsTrigger value="all">
                          All Students ({pendingCount + assignedCount})
                        </TabsTrigger>
                      </TabsList>
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="pending">
                          Pending ({pendingCount})
                        </TabsTrigger>
                        <TabsTrigger value="assigned">
                          Assigned ({assignedCount})
                        </TabsTrigger>
                      </TabsList>
                    </div>

                    {/* Desktop Layout: All tabs in one row */}
                    <TabsList className="hidden md:grid w-full grid-cols-3">
                      <TabsTrigger value="all">
                        All Students ({pendingCount + assignedCount})
                      </TabsTrigger>
                      <TabsTrigger value="pending">
                        Pending ({pendingCount})
                      </TabsTrigger>
                      <TabsTrigger value="assigned">
                        Assigned ({assignedCount})
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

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

      {/* Send Schedule Confirmation Dialog */}
      <AlertDialog
        open={sendScheduleDialogOpen}
        onOpenChange={setSendScheduleDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send Schedule</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to send the schedule to{" "}
              {selectedStudentForSchedule &&
                `${selectedStudentForSchedule.first_name} ${selectedStudentForSchedule.last_name}`}
              ? This will email them a calendar file (.ics) with their upcoming
              lesson times.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={sendingScheduleId}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmSendSchedule}
              disabled={sendingScheduleId}
            >
              {sendingScheduleId ? "Sending..." : "Send Schedule"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isContractModalOpen} onOpenChange={setIsContractModalOpen}>
        <DialogContent className="sm:max-w-md bg-gradient-to-b from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-lg shadow-xl">
          <DialogHeader className="border-b dark:border-gray-700 pb-4">
            <DialogTitle className="text-2xl font-semibold text-gray-800 dark:text-white flex items-center gap-2">
              <FileSignature className="w-6 h-6 text-black dark:text-white" />
              Contract Signing
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="space-y-1">
              <Label
                htmlFor="student-email"
                className="text-base font-semibold text-gray-800 dark:text-gray-200"
              >
                Student Email
              </Label>
              <Input
                id="student-email"
                type="email"
                value={selectedStudent?.email}
                onChange={(e) =>
                  setSelectedStudent({
                    ...selectedStudent,
                    email: e.target.value,
                  })
                }
                placeholder="Enter student email"
                className="focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
              />
            </div>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm pl-1 pr-1 mt-2">
              A new tab has been opened for contract signing. If it didn't open,
              you can copy the URL below:
            </p>
            <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
              <Input
                readOnly
                value={contractUrl}
                className="flex-1 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 focus:ring-blue-500 text-sm dark:text-white"
              />
              <Button
                size="icon"
                variant="outline"
                onClick={handleCopyUrl}
                title="Copy URL"
                className="hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors dark:border-gray-600"
              >
                <Copy className="h-4 w-4 text-gray-600 dark:text-gray-300" />
              </Button>
            </div>
            <Button
              onClick={handleSendEmail}
              disabled={isSendingEmail}
              className="w-full bg-black hover:bg-gray-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-medium transition-colors"
            >
              {isSendingEmail ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send Email"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Students;
