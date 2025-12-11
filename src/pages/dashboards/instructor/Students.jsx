import { Link, useNavigate } from "react-router-dom";
import {
  Pencil,
  BadgePlus,
  Eye,
  Trash2,
  CheckCircleIcon,
  FileText,
  CloudUpload,
  FileSearch2,
  MoreHorizontal,
  ChevronDown,
  PenBoxIcon,
  FileSignature,
  Loader2,
  Copy,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Field, Radio } from "@headlessui/react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
import DataTable from "@/components/custom/dashboard/instructor/DataTable";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchStudents,
  deleteStudent,
  signContract,
  sendContractEmail,
} from "@/services/instructor/studentService";
import SendScheduleButton from "@/components/custom/SendScheduleButton";
import {
  fetchDocumentUrl,
  fetchDualDocumentUrls,
  generateOneOnOneReport,
  generateDTSReport,
} from "@/services/instructor/documentService";
import { saveAs } from "file-saver";
import Spinner from "@/components/ui/spinner";
import { Checkbox } from "@headlessui/react";
import useSessionCountStore from "@/services/stores/sessionCountStore";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { addDays, format } from "date-fns";
import ServerSideDataTable from "../../../components/custom/dashboard/admin/ServerSideDatatable";
import { Modal } from "@nextui-org/modal";
export function Students() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [loadingPDFId, setLoadingPDFId] = useState(null); // Track the loading status of each PDF generation
  const [shouldEmailStudent, setShouldEmailStudent] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [contractUrl, setContractUrl] = useState("");
  const [openDialogId, setOpenDialogId] = useState(null);
  const [openDialogIdOneOnOne, setOpenDialogIdOneOnOne] = useState(null);
  const [ratingScore, setRatingScore] = useState(null);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [fullData, setFullData] = useState([]);
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reportOption, setReportOption] = useState("all");
  
  // Session count store
  const { hasCompletedSessions, getStudentSessionCount } = useSessionCountStore();
  
  useEffect(() => {
    getStudents();
    loadSessionCounts(); // Load session counts every time the page loads
  }, []);

  // Load session counts function
  const loadSessionCounts = async () => {
    try {
      console.log('📊 Loading session counts for instructor...');
      const { setSessionCounts, setLoading: setSessionCountLoading } = useSessionCountStore.getState();
      setSessionCountLoading(true);
      
      // Fetch ALL students with their driving sessions (this API includes driving_sessions array)
      const studentsResponse = await fetchStudents({ 
        page_size: 1000  // Large number to get all students
      });
      
      console.log('📊 Fetched students with sessions:', studentsResponse);
      
      // Count driving sessions per student
      const sessionCounts = new Map();
      
      if (studentsResponse.data && Array.isArray(studentsResponse.data)) {
        studentsResponse.data.forEach(student => {
          if (student.driving_sessions && Array.isArray(student.driving_sessions)) {
            // Each entry in driving_sessions array represents one session participation
            const sessionCount = student.driving_sessions.length;
            sessionCounts.set(student.id, sessionCount);
            console.log(`📊 Student ${student.first_name} ${student.last_name} (${student.id}): ${sessionCount} sessions`);
          } else {
            // Student has no driving sessions
            sessionCounts.set(student.id, 0);
          }
        });
      }
      
      console.log('📊 Calculated session counts:', sessionCounts);
      
      // Store in Zustand
      setSessionCounts(sessionCounts);
      
    } catch (error) {
      console.error('❌ Failed to load session counts:', error);
      const { setLoading: setSessionCountLoading } = useSessionCountStore.getState();
      setSessionCountLoading(false);
    }
  };

  const getStudents = async (filters = {}) => {
    try {
      setLoading(true);
      const result = await fetchStudents(filters);
      setFullData(result.data);
      setTotalPages(result.last_page);
      setCurrentPage(result.current_page);
      setPageSize(result.per_page);
      const studentsData = result.data.map((item) => ({
        id: item.id,
        first_name: item.first_name,
        last_name: item.last_name,
        email: item.email,
        phone: item.phone || "N/A",
        date_of_birth: item.date_of_birth,
        // Use actual API flags (will be overridden by session count store logic)
        show_generate_report_action: item.show_generate_report_action,
        show_get_signature_action: item.show_get_signature_action,
        documents: item.documents || [],
        show_generate_one_on_one_action: item.show_generate_one_on_one_action ?? (item.one_on_one_sessions?.length > 0),
        payment_method:
          item.payment_method == "Square Up"
            ? "Credit/Debit Card"
            : item.payment_method,
      }));
      setData(studentsData);
      console.log("Student data", studentsData);
      setLoading(false);
      
      // Also refresh session counts when students data changes
      loadSessionCounts();
    } catch (error) {
      console.error("Failed to fetch students", error);
      toast({
        title: "Failed to fetch students",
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

    // Remove any undefined or null values
    Object.keys(filterParams).forEach(
      (key) => filterParams[key] === undefined && delete filterParams[key]
    );

    // Use the existing getStudents function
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
  const handleSignContract = async (studentId, email) => {
    console.log("studentId", studentId, "email", email);
    try {
      // signContract now uses DocuSeal and sends email automatically
      const response = await signContract(studentId, email);
      setSelectedStudent({ id: studentId, email: email });
      // DocuSeal returns signing_url, mapped to embed_src for compatibility
      const signingUrl = response.signing_url || response.embed_src;
      setContractUrl(signingUrl);
      setIsContractModalOpen(true);
      if (signingUrl) {
        window.open(signingUrl, "_blank");
      }
      toast({
        title: "Contract sent successfully",
        description: "Contract has been sent via DocuSeal. The signer will receive an email.",
      });
    } catch (error) {
      console.error("Failed to sign contract", error);
      toast({
        title: "Failed to send contract",
        description: error.response?.data?.message || error.message || "Failed to send contract. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSendEmail = async () => {
    try {
      setIsSendingEmail(true);
      // Use DocuSeal to send contract email
      await sendContractEmail(
        selectedStudent.id,
        selectedStudent.email
      );
      toast({
        title: "Email sent successfully",
        description: "Contract signing email has been sent via DocuSeal.",
      });
    } catch (error) {
      console.error("Failed to send email", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || error.message || "Failed to send contract signing email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleDelete = async (studentId) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        await deleteStudent(studentId);
        window.alert("Student deleted successfully");
        const updatedData = data.filter((student) => student.id !== studentId);
        setData(updatedData);
        toast({
          title: "Student deleted successfully",
          description: "Student deleted successfully.",
          variant: "success",
        });
        window.location.reload();
      } catch (error) {
        console.error("Failed to delete student", error);
        window.alert("Failed to delete student");
      }
    }
  };

  const handleGenerateOneOnOnePDF = async (studentId) => {
    try {
      setDownloadLoading(studentId); // Show loading spinner
      let response = null;

      console.log("shouldEmailStudent:", shouldEmailStudent);
      console.log(
        "reportOption:",
        reportOption,
        "fromDate:",
        fromDate,
        "toDate:",
        toDate
      );

      if (!fromDate || !toDate || reportOption === "all") {
        // Passing null for fromDate and toDate explicitly
        response = await generateOneOnOneReport(
          studentId,
          null,
          null,
          shouldEmailStudent
        );
      } else if (fromDate !== "" && toDate !== "" && reportOption === "range") {
        response = await generateOneOnOneReport(
          studentId,
          fromDate,
          toDate,
          shouldEmailStudent
        );
      } else {
        toast({
          title: "Error",
          description: "Invalid date range.",
          variant: "destructive",
        });
        setDownloadLoading(null); // Hide loading spinner
        return;
      }

      console.log("res", response);
      if (response.error === -1) {
        toast({
          title: "Error",
          description: response.message,
          variant: "destructive",
        });
        setDownloadLoading(null); // Hide loading spinner
        return;
      }

      // Show success message - don't download the file
      toast({
        title: "Success",
        description: "One-on-One report generated successfully. Go to Documents page to view.",
      });

      setDownloadLoading(null); // Hide loading spinner
    } catch (error) {
      console.error("Error generating One-on-One report:", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || error.message,
        variant: "destructive",
      });
      setDownloadLoading(null); // Hide loading spinner
    }
  };

  const handleGeneratePDFReport = async (
    studentId,
    ratingScore,
    shouldEmailStudent
  ) => {
    try {
      setLoadingPDFId(studentId); // Start loading
      setDownloadLoading(studentId); // Start download loading
      
      const response = await generateDTSReport(
        studentId,
        ratingScore,
        shouldEmailStudent
      );
      
      // Show success toast with link to Documents page
      toast({
        title: "Success",
        description: "DTS-14 + Road Test reports generated successfully. Go to Documents page to view.",
      });
      
      // Don't automatically download - user should go to Documents page to view
      
    } catch (error) {
      console.error("Failed to generate DTS-14 + Road Test reports", error);
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.detail || 
                          error.message || 
                          "Failed to generate reports.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoadingPDFId(null);
      setDownloadLoading(false); // End download loading
    }
  };

  const canSeeDocumentsButton = (student) => {
    const sessionCount = getStudentSessionCount(student.id);
    const canGeneratePDF = hasCompletedSessions(student.id);
    
    console.log(
      "🔍 Checking document button visibility for student:",
      student.first_name,
      {
        sessionCount,
        canGeneratePDF,
        show_get_signature_action: student.show_get_signature_action,
        show_generate_one_on_one_action: student.show_generate_one_on_one_action,
      }
    );
    
    return (
      canGeneratePDF || // Can generate PDF if >= 7 sessions
      student.show_get_signature_action ||
      student.show_generate_one_on_one_action
    );
  };

  const canSeeOneOnOneDocumentsButton = (student) => {
    console.log("student can see one on one", student);
    return student.show_generate_one_on_one_action;
  };

  const handleShouldEmailStudentChange = (checked) => {
    setShouldEmailStudent(checked);
  };

  const handleViewDocument = async (documentId1, documentId2) => {
    try {
      const response = await fetchDualDocumentUrls(documentId1, documentId2);
      const url1 = response.url1;
      const url2 = response.url2;
      window.open(url1, "_blank");
      window.open(url2, "_blank");
    } catch (error) {
      console.error("Failed to view documents", error);
      toast({
        title: "Error",
        description: "Failed to view documents.",
        status: "error",
      });
    }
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

  const handleRadioChange = (v) => {
    console.log("Valu", v);
    setRatingScore(v);
  };

  const handleRadioChangeOneOnOne = (v) => {
    setReportOption(v);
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
    },
    {
      accessorKey: "phone",
      header: "Phone",
    },
    {
      accessorKey: "payment_method",
      header: "Payment Method",
      cell: ({ row }) => {
        const paymentMethods = row.original.payment_method
          ? row.original.payment_method.split(",")
          : ["N/A"];

        return (
          <div className="flex flex-col gap-1 py-1 items-start md:items-center">
            {paymentMethods.map((method, index) => (
              <Badge key={index} variant="success" className="whitespace-nowrap">
                {method.trim()}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      accessorKey: "date_of_birth",
      header: "Date of Birth",
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleView = () =>
          navigate(`/instructor/students/view/${row.original.id}`);
        const handleEdit = () =>
          navigate(`/instructor/students/edit/${row.original.id}`);
        const handleDeleteClick = () => handleDelete(row.original.id);
        const handleGenerateOneOnOnePDFClick = () =>
          setOpenDialogIdOneOnOne(row.original.id);

        const handleGeneratePDF = () =>
          handleGeneratePDFReport(
            row.original.id,
            ratingScore,
            shouldEmailStudent
          );

        // const handleGenerateOneOnOnePDFClick = () =>
        //   handleGenerateOneOnOnePDF(row.original.id);

        const recentDTS14Document = row.original.documents
          ? row.original.documents
              .filter((doc) => doc.document_type == 1)
              .sort(
                (a, b) => new Date(b.created_at) - new Date(a.created_at)
              )[0]
          : null;

        const recentFinalRoadTestDocument = row.original.documents
          ? row.original.documents
              .filter((doc) => doc.document_type == 2)
              .sort(
                (a, b) => new Date(b.created_at) - new Date(a.created_at)
              )[0]
          : null;

        return (
          <>
            <div className="flex flex-wrap gap-2 md:flex-nowrap md:space-x-2 md:gap-0">
              {canSeeDocumentsButton(row.original) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="secondary" 
                      disabled={downloadLoading}
                      title="Student Documents"
                      className="h-10 px-3 text-sm md:h-auto md:px-4 md:py-2"
                    >
                      {downloadLoading === row.original.id ? ( // Check specific row
                        <Spinner size={16} className="mx-auto md:size-6" />
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4 mr-2" />
                          <span className="hidden sm:inline">Documents</span>
                          <span className="sm:hidden">Docs</span>
                        </>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    {recentDTS14Document && (
                      <DropdownMenuItem
                        onSelect={(event) => {
                          event.preventDefault();
                          handleViewDocument(
                            recentDTS14Document.id,
                            recentFinalRoadTestDocument.id
                          );
                        }}
                      >
                        <FileSearch2 className="mr-2 h-4 w-4" />
                        View Document
                      </DropdownMenuItem>
                    )}
                    {canSeeDocumentsButton(row.original) && (
                      <>
                        {hasCompletedSessions(row.original.id) && (
                          <DropdownMenuItem
                            onSelect={(event) => {
                              event.preventDefault();
                              console.log("openDialogId", row.original.id);
                              setOpenDialogId(row.original.id);
                            }}
                            disabled={downloadLoading}
                          >
                            {downloadLoading === row.original.id ? ( // Check specific row
                              <Spinner size={24} className="mx-auto" />
                            ) : (
                              <>
                                <FileText className="mr-2 h-4 w-4" /> Generate PDF
                    
                              </>
                            )}
                          </DropdownMenuItem>
                        )}
                        {row.original.show_generate_one_on_one_action && (
                          <DropdownMenuItem
                            onSelect={(event) => {
                              event.preventDefault();
                              handleGenerateOneOnOnePDFClick(row.original.id);
                            }}
                            disabled={downloadLoading}
                          >
                            {downloadLoading === row.original.id ? ( // Check specific row
                              <Spinner size={24} className="mx-auto" />
                            ) : (
                              <>
                                <FileText className="mr-2 h-4 w-4" /> Generate
                                One-on-One PDF
                              </>
                            )}
                          </DropdownMenuItem>
                        )}
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <Button
                size="icon"
                variant="blue"
                title="Sign Contract"
                onClick={() =>
                  handleSignContract(row.original.id, row.original.email)
                }
                className="h-10 w-10"
              >
                <FileSignature className="h-4 w-4 text-white" />
              </Button>
              <SendScheduleButton
                studentId={row.original.id}
                role="instructor"
              />
              <Button 
                size="icon" 
                onClick={handleView}
                title="View Student"
                className="h-10 w-10"
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button 
                size="icon" 
                variant="secondary" 
                onClick={handleEdit}
                title="Edit Student"
                className="h-10 w-10"
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="destructive"
                onClick={handleDeleteClick}
                title="Delete Student"
                className="h-10 w-10"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            {/* One on One PDF */}
            {openDialogIdOneOnOne === row.original.id && (
              <div className="fixed inset-0 z-50 overflow-y-auto">
                <div
                  className="fixed inset-0 bg-black bg-opacity-30"
                  onClick={() => setOpenDialogIdOneOnOne(null)}
                />

                <div className="flex min-h-full items-center justify-center p-4">
                  <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-xl">
                    <button
                      onClick={() => setOpenDialogIdOneOnOne(null)}
                      className="absolute right-4 top-4 text-gray-400 hover:text-gray-500 dark:text-gray-300 dark:hover:text-gray-200"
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

                    <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white">
                      Generate One-on-One PDF
                    </h3>

                    <div className="mt-4 space-y-4">
                      <div className="mt-4 space-y-4">
                        <label htmlFor="" className="mb-2 text-gray-900 dark:text-white">
                          Pick an option for generating the report.
                        </label>
                        <RadioGroup
                          onValueChange={handleRadioChangeOneOnOne}
                          value={reportOption}
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="all" id="all" />
                            <Label htmlFor="all" className="dark:text-gray-200">
                              Generate the report for all one-on-one sessions.
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="range" id="range" />
                            <Label htmlFor="range" className="dark:text-gray-200">
                              Generate the report for a specific date range.
                            </Label>
                          </div>
                        </RadioGroup>
                      </div>
                      {reportOption === "range" && (
                        <div className="flex flex-col space-y-2">
                          <div className="grid grid-cols-3 items-center gap-2">
                            <Label htmlFor="from" className="text-left dark:text-gray-200">
                              From
                            </Label>
                            <Input
                              type="date"
                              id="from"
                              value={fromDate}
                              onChange={(e) => setFromDate(e.target.value)}
                              className="col-span-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                          </div>
                          <div className="grid grid-cols-3 items-center gap-2">
                            <Label htmlFor="to" className="text-left dark:text-gray-200">
                              To
                            </Label>
                            <Input
                              type="date"
                              id="to"
                              value={toDate}
                              onChange={(e) => setToDate(e.target.value)}
                              className="col-span-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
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
                              className="group block size-4 rounded border bg-white dark:bg-gray-700 dark:border-gray-600 data-[checked]:bg-blue-500"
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
                              className="font-medium text-gray-900 dark:text-white"
                            >
                              Alert the Student
                            </label>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              An email will be sent to the student.
                            </p>
                          </div>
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
                        onClick={() => {
                          handleGenerateOneOnOnePDF(row.original.id);
                          setOpenDialogIdOneOnOne(null);
                        }}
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
            {/* Dialog for Generating PDF */}
            {openDialogId === row.original.id && (
              <div className="fixed inset-0 z-50 overflow-y-auto">
                {/* Backdrop */}
                <div
                  className="fixed inset-0 bg-black bg-opacity-30"
                  onClick={() => setOpenDialogId(null)}
                />

                {/* Modal */}
                <div className="flex min-h-full items-center justify-center p-4">
                  <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-xl overflow-hidden">
                    {/* Close button */}
                    <button
                      onClick={() => setOpenDialogId(null)}
                      className="absolute right-4 top-4 text-gray-400 hover:text-gray-500 dark:text-gray-300 dark:hover:text-gray-200"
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

                    {/* Title */}
                    <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white">
                      Confirmation
                    </h3>

                    {/* Content */}
                    <div className="mt-2">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Please confirm the settings before generating the PDF.
                      </p>
                    </div>

                    <div className="mt-4 space-y-4">
                      <label className="mb-2 block text-gray-900 dark:text-white">
                        Choose Final Score Rating
                      </label>
                      <RadioGroup
                        onValueChange={handleRadioChange}
                        value={ratingScore}
                        className="space-y-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="excellent" id="excellent" />
                          <Label htmlFor="excellent" className="dark:text-gray-200">Excellent</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="good" id="good" />
                          <Label htmlFor="good" className="dark:text-gray-200">Good</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="fair" id="fair" />
                          <Label htmlFor="fair" className="dark:text-gray-200">Fair</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem
                            value="needs_improvement"
                            id="needs_improvement"
                          />
                          <Label htmlFor="needs_improvement" className="dark:text-gray-200">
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
                            className="group block size-4 rounded border bg-white dark:bg-gray-700 dark:border-gray-600 data-[checked]:bg-blue-500"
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
                            className="font-medium text-gray-900 dark:text-white"
                          >
                            Alert the Student
                          </label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            An email will be sent to the student.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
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
                        className="bg-gray-700 text-white hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white"
                        onClick={() => {
                          try {
                            handleGeneratePDF(row.original.id);
                            setOpenDialogId(null);
                          } catch (error) {
                            console.error("Error generating PDF:", error);
                          }
                        }}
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

            {isContractModalOpen && (
              <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs">
                <div className="fixed inset-0 flex items-center justify-center p-4">
                  <div className="w-full max-w-lg rounded-xl bg-white dark:bg-gray-900 shadow-2xl relative overflow-hidden">
                    <button
                      onClick={() => setIsContractModalOpen(false)}
                      className="absolute top-5 right-5 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors z-10"
                      title="Close"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 text-gray-600 dark:text-gray-400"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                    
                    <div className="p-8">
                      <div className="text-xl font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-3 mb-6">
                        <FileSignature className="w-7 h-7 text-black dark:text-white" />
                        Contract Signing
                      </div>
                      
                      <div className="space-y-6">
                        <div className="space-y-3">
                          <label
                            htmlFor="student-email"
                            className="text-sm font-semibold text-gray-700 dark:text-gray-300 block"
                          >
                            Student Email
                          </label>
                          <input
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
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                          />
                        </div>
                        
                        <div className="space-y-3">
                          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                            A new tab has been opened for contract signing. If it didn&apos;t open, you can copy the URL below:
                          </p>
                          <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                            <input
                              readOnly
                              value={contractUrl}
                              className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-2 py-1.5 text-gray-900 dark:text-gray-100"
                            />
                            <button
                              onClick={handleCopyUrl}
                              title="Copy URL"
                              className="p-2.5 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors rounded-lg"
                            >
                              <Copy className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                            </button>
                          </div>
                        </div>
                        
                        <button
                          onClick={handleSendEmail}
                          disabled={isSendingEmail}
                          className="w-full bg-black dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-200 text-white dark:text-black font-medium transition-colors py-3 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed text-base"
                        >
                          {isSendingEmail ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                              Sending...
                            </>
                          ) : (
                            "Send Email"
                          )}
                        </button>
                      </div>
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
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] overflow-hidden">
      <Sidebar />
      <div className="flex flex-col min-w-0">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 dark:bg-gray-950 gap-4 p-2 md:p-4 lg:gap-6 lg:p-6 transition-colors duration-200">
          <div className="w-full max-w-full overflow-hidden">
            <Card className="xl:col-span-2 w-full dark:bg-gray-800 dark:border-gray-700">
              <CardHeader className="flex flex-col gap-4">
                <div className="grid gap-2">
                  <CardTitle className="dark:text-white">Students</CardTitle>
                  <CardDescription className="hidden md:block dark:text-gray-400">
                    Manage students & their details
                  </CardDescription>
                </div>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
                  <Input
                    placeholder="Search by name or permit number"
                    value={search}
                    onChange={handleSearchChange}
                    className="w-full md:w-72 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
                  />
                  <Button asChild size="sm" className="w-full md:w-auto md:ml-auto gap-1 dark:bg-blue-600 dark:hover:bg-blue-700">
                    <Link to="/instructor/students/create">
                      <BadgePlus className="h-4 w-4 mr-1" />
                      Create Student
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-3 md:p-6 overflow-hidden">
                <div className="w-full overflow-x-auto">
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
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Students;
