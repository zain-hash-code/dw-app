import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  BadgePlus,
  UserRound,
  Users,
  ParkingMeter,
  Eye,
  Download,
  CreditCard,
  Filter,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchInstructor,
  fetchInstructorPayments,
  fetchInstructorStudents, // Add this
  fetchInstructorDocuments, // Add this
  fetchInstructorDrivingSessions, // Add this
  addInstructorPayment,
  updateInstructorPayment,
  deleteInstructorPayment,
  filterInstructorPayments,
} from "@/services/admin/instructorService";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Spinner from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/custom/dashboard/admin/DataTable";
import { MultiSelect } from "@/components/ui/multi-select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchStudentDocuments,
  downloadStudentDocument,
  generateMonthlyReport,
  fetchDocumentUrl,
} from "@/services/admin/documentService";
import { format, formatISO } from "date-fns";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PaymentModal } from "./PaymentModal";
import { Badge } from "@/components/ui/badge";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@nextui-org/modal";
import { DateRangePicker } from "@nextui-org/date-picker";
import {
  filterInstructorStudentCount,
  filterInstructorRatePayments,
} from "../../../services/admin/instructorService";
import { getInstructorLicenses } from "@/services/admin/licenseService";
import ServerSideDataTable from "../../../components/custom/dashboard/admin/ServerSideDatatable";
import FilterInstructorRates from "@/components/custom/instructor/FilterInstructorRates";

export function ViewInstructor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [instructor, setInstructor] = useState(null);
  const [error, setError] = useState(null);
  const [data, setData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [filteredPaymentAmount, setFilteredPaymentAmount] = useState(0);
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [studentsData, setStudentsData] = useState([]);
  const [documentsData, setDocumentsData] = useState([]);
  const [dashboardData, setDashboardData] = useState({});
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [payments, setPayments] = useState([]); // State for payments
  const [isModalPaymentOpen, setIsModalPaymentOpen] = useState(false); // Modal open state
  const [currentPayment, setCurrentPayment] = useState(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [totalLicensePages, setTotalLicensePages] = useState(0);
  const [currentLicensePage, setCurrentLicensePage] = useState(1);
  const [licensePageSize, setLicensePageSize] = useState(10);
  const [dateRange, setDateRange] = useState({
    start_date: "",
    end_date: "",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("");

  const [isStudentFilterModalOpen, setIsStudentFilterModalOpen] =
    useState(false);
  const [studentDateRange, setStudentDateRange] = useState({
    start_date: "",
    end_date: "",
  });
  const [selectedStudentMonth, setSelectedStudentMonth] = useState("");
  const [filteredStudentCounts, setFilteredStudentCounts] = useState({
    total_students: 0,
    completed_students: 0,
    pending_students: 0,
  });

  const [instructorLicenses, setInstructorLicenses] = useState([]);
  const [instructorLicensesLoading, setInstructorLicensesLoading] =
    useState(false);
  const [filteredRatePayment, setFilteredRatePayment] = useState(0);

  const documentTypeMapping = {
    1: "DTS-14",
    2: "Final Road Test",
    3: "Monthly Report",
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchInstructor(id);
        console.log("✅ Instructor fetched:", data);

        // Django API returns flat structure, not nested in instructorProfile
        setInstructor(data);

        // Use the statistics directly from the API response
        const apiTotalStudents = data.total_students || 0;
        const apiTotalDrivingSessions = data.total_driving_sessions || 0;

        // Fetch payments using instructor ID (not user_id)
        const paymentsData = await fetchInstructorPayments(id);
        console.log("✅ Payments fetched:", paymentsData);

        // Handle paginated response
        const payments = paymentsData.results || paymentsData;
        setPayments(payments);

        // Fetch instructor's students
        try {
          const studentsResponse = await fetchInstructorStudents(id);
          console.log("✅ Students fetched:", studentsResponse);
          const students = studentsResponse.results || [];
          setStudentsData(students);
          setStudents(
            students.map((student) => ({
              value: student.id,
              label: `${student.first_name} ${student.last_name}`,
            })),
          );
        } catch (studentsError) {
          console.warn("Could not fetch students:", studentsError);
          setStudentsData([]);
          setStudents([]);
        }

        // Fetch instructor's documents
        try {
          const documentsResponse = await fetchInstructorDocuments(id, {
            ordering: "-created",
          });
          console.log("✅ Documents fetched:", documentsResponse);
          const documents = documentsResponse.results || [];

          // Transform documents data to match the expected format
          const documentsData = documents.map((item) => ({
            id: item.id,
            document_name: item.doc_type_display || item.doc_type || "Document",
            document_type: item.doc_type_display || item.doc_type || "Unknown",
            student_name:
              item.student_name ||
              (item.student
                ? `${item.student.first_name} ${item.student.last_name}`
                : "N/A"),
            student_id: item.student_id || item.student?.id,
            file_path: item.file_path,
            generated_at: item.created
              ? format(new Date(item.created), "PPPpp")
              : "N/A",
          }));

          setDocumentsData(documentsData);
        } catch (documentsError) {
          console.warn("Could not fetch documents:", documentsError);
          setDocumentsData([]);
        }

        // Fetch instructor's driving sessions
        try {
          const sessionsResponse = await fetchInstructorDrivingSessions(id, {
            ordering: "-session_date,-created",
          });
          console.log("✅ Driving sessions fetched:", sessionsResponse);
          const sessions = sessionsResponse.results || [];

          // Transform sessions data to match the expected format
          const sessionsData = sessions.map((item) => {
            // Get the earliest start time from pairs
            let sessionStartTime = "N/A";
            if (item.pairs && item.pairs.length > 0) {
              const startTimes = item.pairs
                .map((pair) => pair.start_time)
                .filter((time) => time) // Remove null/undefined times
                .sort(); // Sort to get earliest time

              if (startTimes.length > 0) {
                sessionStartTime = startTimes[0];
              }
            }

            return {
              id: item.id,
              session_date: item.session_date,
              session_start_time: sessionStartTime,
              instructor:
                item.instructor_email || item.instructor?.email || "N/A",
              pairs: item.pairs || [],
            };
          });

          // Sort in descending order by session_date (newest first)
          sessionsData.sort((a, b) => {
            const dateA = new Date(a.session_date);
            const dateB = new Date(b.session_date);
            return dateB - dateA;
          });

          setData(sessionsData);
        } catch (sessionsError) {
          console.warn("Could not fetch driving sessions:", sessionsError);
          setData([]);
        }

        // Note: There's a global instructor stats API at /admin/instructors/stats
        // but it provides statistics for ALL instructors, not for a specific instructor.
        // For individual instructor stats, we calculate from the fetched data above.

        // Calculate dashboard statistics from the fetched data
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();

        // Calculate payments stats
        const paymentsThisMonth = payments.filter((payment) => {
          const paymentDate = new Date(payment.created);
          return (
            paymentDate.getMonth() === currentMonth &&
            paymentDate.getFullYear() === currentYear
          );
        });

        const paymentsThisYear = payments.filter((payment) => {
          const paymentDate = new Date(payment.created);
          return paymentDate.getFullYear() === currentYear;
        });

        const totalPaymentsMonth = paymentsThisMonth.reduce(
          (sum, payment) => sum + parseFloat(payment.amount || 0),
          0,
        );
        const totalPaymentsYear = paymentsThisYear.reduce(
          (sum, payment) => sum + parseFloat(payment.amount || 0),
          0,
        );

        // Calculate student stats
        const totalStudents = students.length;
        const activeStudents = students.filter(
          (student) => student.status === "ACTIVE",
        ).length;
        const pendingStudents = students.filter(
          (student) => student.status === "PENDING",
        ).length;

        setDashboardData({
          total_students: apiTotalStudents,
          total_driving_sessions: apiTotalDrivingSessions,
          pending_students: pendingStudents,
          completed_students: activeStudents, // Using active as completed for now
          total_payments: totalPaymentsYear,
          total_payments_month: totalPaymentsMonth,
          total_payments_year: totalPaymentsYear,
          instructor_rate_payments: 0, // Would need separate calculation
        });
        setFilteredRatePayment(0);

        setFilteredStudentCounts({
          total_students: apiTotalStudents,
          completed_students: activeStudents,
          pending_students: pendingStudents,
        });

        // Fetch instructor licenses using instructor ID
        await fetchInstructorLicenses({
          instructor_id: id,
        });
      } catch (error) {
        console.error("❌ Error fetching instructor details:", error);
        setError("Failed to fetch instructor details.");
        toast({
          title: "Error",
          description:
            error.response?.data?.detail ||
            error.message ||
            "Failed to fetch instructor details.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, toast]);

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };

  const clearMonth = () => {
    setSelectedMonth("");
    setDateRange({
      start_date: "",
      end_date: "",
    });
    setFilteredPaymentAmount(dashboardData.total_payments_year || 0);
    refreshPayments();
    setIsModalOpen(false);
  };

  const handleFilterInstructorRates = async (filterData) => {
    try {
      let formattedFromDate, formattedToDate;

      if (
        filterData.dateRange &&
        filterData.dateRange.start &&
        filterData.dateRange.end
      ) {
        const fromDate = new Date(
          filterData.dateRange.start.year,
          filterData.dateRange.start.month - 1,
          filterData.dateRange.start.day,
        );

        const toDate = new Date(
          filterData.dateRange.end.year,
          filterData.dateRange.end.month - 1,
          filterData.dateRange.end.day,
        );

        formattedFromDate = formatISO(fromDate, { representation: "date" });
        formattedToDate = formatISO(toDate, { representation: "date" });
      } else if (
        filterData.dateRange &&
        filterData.dateRange.from &&
        filterData.dateRange.to
      ) {
        formattedFromDate = formatISO(filterData.dateRange.from, {
          representation: "date",
        });
        formattedToDate = formatISO(filterData.dateRange.to, {
          representation: "date",
        });
      } else {
        formattedFromDate = null;
        formattedToDate = null;
      }

      const response = await filterInstructorRatePayments(id, {
        month: filterData.month,
        fromDate: formattedFromDate,
        toDate: formattedToDate,
      });

      setFilteredRatePayment(response.totalAmount || 0);
      toast({
        title: "Instructor rates filtered",
        description: `Total amount: $${response.totalAmount}`,
      });
    } catch (error) {
      console.error("Failed to filter instructor rates", error);
      setFilteredRatePayment(0);
      toast({
        title: "Error",
        description: "Failed to filter instructor rates",
        variant: "destructive",
      });
    }
  };

  const handleClearInstructorRates = () => {
    setFilteredRatePayment(dashboardData.instructor_rate_payments || 0);
    toast({
      title: "Filters cleared",
      description: "Instructor rate payments reset to default",
    });
  };

  const getData = async (month, range) => {
    try {
      let formattedFromDate, formattedToDate;

      if (dateRange && dateRange.start && dateRange.end) {
        // If dateRange has start and end properties
        const fromDate = new Date(
          dateRange.start.year,
          dateRange.start.month - 1,
          dateRange.start.day,
        );

        const toDate = new Date(
          dateRange.end.year,
          dateRange.end.month - 1,
          dateRange.end.day,
        );

        formattedFromDate = formatISO(fromDate, { representation: "date" });
        formattedToDate = formatISO(toDate, { representation: "date" });
      } else if (dateRange && dateRange.from && dateRange.to) {
        // If dateRange has from and to properties
        formattedFromDate = formatISO(dateRange.from, {
          representation: "date",
        });
        formattedToDate = formatISO(dateRange.to, { representation: "date" });
      } else {
        // Fallback to default date range if dateRange is not properly structured
        //  do not use dateRange if it is not properly structured, empty it or null

        //  const defaultFromDate = addDays(new Date(), -30);
        //  const defaultToDate = new Date();
        formattedFromDate = null;
        formattedToDate = null;
      }
      const response = await filterInstructorPayments(id, {
        month: month,
        fromDate: formattedFromDate,
        toDate: formattedToDate,
      });
      setPayments(response.payments);
      setFilteredPaymentAmount(response.total || 0);
      toast({
        title: "Payments filtered",
        description: `Total amount: $${response.total.toFixed(2)}`,
      });
      setIsModalOpen(false);
    } catch (error) {
      setFilteredPaymentAmount(0);
      toast({
        title: "Error",
        description: "Failed to filter payments",
        variant: "destructive",
      });
    }
  };

  const filteredStudents = studentsData.filter((student) =>
    `${student.first_name} ${student.last_name}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase()),
  );

  const refreshPayments = async () => {
    try {
      console.log("ID", id);
      const result = await fetchInstructorPayments(id); // Fetch the updated list of payments
      setPayments(result); // Update the payments state
      console.log("Refreshed payments", result);
    } catch (error) {
      console.error("Failed to refresh payments", error);
      toast({
        title: "Failed to refresh payments",
        description: "There was an error refreshing the payments.",
        variant: "error",
      });
    }
  };

  const openCreatePaymentModal = () => {
    setCurrentPayment({
      amount: "",
      notes: "",
      payment_date: "",
      payment_type: "",
      instructor_id: id, // Use instructor ID instead of user_id
    });
    setIsModalPaymentOpen(true);
  };

  const openEditPaymentModal = (payment) => {
    setCurrentPayment(payment);
    setIsModalPaymentOpen(true);
  };

  const handleStudentFilterChange = async (selectedValues) => {
    setSelectedStudents(selectedValues);
    if (selectedValues.length > 0) {
      // Filter the existing data based on selected students
      const filteredData = data.filter((session) =>
        session.pairs.some((pair) => {
          const student1Id = pair.student1?.id || pair.student?.id;
          const student2Id = pair.student2?.id || pair.observing_student?.id;
          return (
            selectedValues.includes(student1Id) ||
            selectedValues.includes(student2Id)
          );
        }),
      );
      setData(filteredData);
    } else {
      // Fetch all sessions again if no students are selected
      try {
        const sessionsResponse = await fetchInstructorDrivingSessions(id, {
          ordering: "-session_date,-created",
        });
        const sessions = sessionsResponse.results || [];

        // Transform sessions data to match the expected format
        const sessionsData = sessions.map((item) => {
          // Get the earliest start time from pairs
          let sessionStartTime = "N/A";
          if (item.pairs && item.pairs.length > 0) {
            const startTimes = item.pairs
              .map((pair) => pair.start_time)
              .filter((time) => time) // Remove null/undefined times
              .sort(); // Sort to get earliest time

            if (startTimes.length > 0) {
              sessionStartTime = startTimes[0];
            }
          }

          return {
            id: item.id,
            session_date: item.session_date,
            session_start_time: sessionStartTime,
            instructor:
              item.instructor_email || item.instructor?.email || "N/A",
            pairs: item.pairs || [],
          };
        });

        // Sort in descending order by session_date (newest first)
        sessionsData.sort((a, b) => {
          const dateA = new Date(a.session_date);
          const dateB = new Date(b.session_date);
          return dateB - dateA;
        });

        setData(sessionsData);
      } catch (error) {
        console.error("Error fetching sessions:", error);
        setData([]);
      }
    }
  };
  const handleFilterPayments = async () => {
    try {
      const response = await filterInstructorPayments(id, dateRange);
      setPayments(response.payments);
      toast({
        title: "Payments filtered",
        description: `Total amount: $${response.total.toFixed(2)}`,
      });
      setFilteredPaymentAmount(response.total);
      setIsFilterModalOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to filter payments",
        variant: "destructive",
      });
    }
  };

  const handleFilterStudentCount = async () => {
    try {
      let formattedFromDate, formattedToDate;

      if (studentDateRange && studentDateRange.start && studentDateRange.end) {
        const fromDate = new Date(
          studentDateRange.start.year,
          studentDateRange.start.month - 1,
          studentDateRange.start.day,
        );

        const toDate = new Date(
          studentDateRange.end.year,
          studentDateRange.end.month - 1,
          studentDateRange.end.day,
        );

        formattedFromDate = formatISO(fromDate, { representation: "date" });
        formattedToDate = formatISO(toDate, { representation: "date" });
      } else if (
        studentDateRange &&
        studentDateRange.from &&
        studentDateRange.to
      ) {
        formattedFromDate = formatISO(studentDateRange.from, {
          representation: "date",
        });
        formattedToDate = formatISO(studentDateRange.to, {
          representation: "date",
        });
      } else {
        formattedFromDate = null;
        formattedToDate = null;
      }

      const response = await filterInstructorStudentCount(id, {
        month: selectedStudentMonth,
        fromDate: formattedFromDate,
        toDate: formattedToDate,
      });

      setFilteredStudentCounts({
        total_students: response.total_students,
        completed_students: response.completed_students,
        pending_students: response.pending_students,
      });

      toast({
        title: "Students filtered",
        description: `Total students: ${response.total_students}`,
      });
      setIsStudentFilterModalOpen(false);
    } catch (error) {
      console.error("Failed to filter students", error);
      toast({
        title: "Error",
        description: "Failed to filter students",
        variant: "destructive",
      });
    }
  };

  const clearStudentFilter = async () => {
    // Reset all filter states
    setSelectedStudentMonth("");
    setStudentDateRange({
      start_date: "",
      end_date: "",
    });

    try {
      // Make API request with null/empty values to get unfiltered data
      const response = await filterInstructorStudentCount(id, {
        month: null,
        fromDate: null,
        toDate: null,
      });

      // Update the counts with the response
      setFilteredStudentCounts({
        total_students: response.total_students,
        completed_students: response.completed_students,
        pending_students: response.pending_students,
      });

      toast({
        title: "Filters cleared",
        description: "Student counts reset to default",
      });

      // Close the modal
      setIsStudentFilterModalOpen(false);
    } catch (error) {
      console.error("Failed to reset student filters", error);
      toast({
        title: "Error",
        description: "Failed to reset student filters",
        variant: "destructive",
      });
    }
  };

  const handleLicensePageChange = (newPage) => {
    setCurrentLicensePage(newPage);
    fetchInstructorLicenses({
      page: newPage,
      pageSize: licensePageSize,
      instructor_id: id, // Use the instructor ID from URL params
    });
  };

  const handleLicensePageSizeChange = (newPageSize) => {
    setLicensePageSize(newPageSize);
    setCurrentLicensePage(1);
    fetchInstructorLicenses({
      page: 1,
      pageSize: newPageSize,
      instructor_id: id, // Use the instructor ID from URL params
    });
  };

  // Add this new function to fetch instructor licenses
  const fetchInstructorLicenses = async (filters = {}) => {
    try {
      setInstructorLicensesLoading(true);

      const response = await getInstructorLicenses(
        instructor?.id || filters.instructor_id || id,
        filters,
      );

      console.log("📋 License response:", response);

      // Handle paginated response structure
      const licenses = response.results || response.data || response;
      const licensesArray = Array.isArray(licenses) ? licenses : [];

      // Update pagination info if available
      if (response.next !== undefined) {
        // Django pagination structure
        setTotalLicensePages(
          Math.ceil(
            (response.count || licensesArray.length) / (filters.pageSize || 10),
          ),
        );
        setCurrentLicensePage(filters.page || 1);
      } else if (response.last_page) {
        // Legacy pagination structure
        setTotalLicensePages(response.last_page || 1);
        setCurrentLicensePage(response.current_page || 1);
      }

      setLicensePageSize(filters.pageSize || 10);

      // Map license data to match the documented API structure
      setInstructorLicenses(
        licensesArray.map((item) => ({
          id: item.id,
          number: item.number || item.license_number, // Support both field names
          status: item.status,
          issued_at: item.issued_at,
          expires_at: item.expires_at,
          assigned_at: item.assigned_at,
          notes: item.notes,
          assigned_student_id: item.assigned_student_id,
          assigned_student_name: item.assigned_student_name,
          created: item.created,
          modified: item.modified,
          // Legacy fields for backward compatibility
          license_number: item.number || item.license_number,
          createdAt: item.created,
          updatedAt: item.modified,
          license_batch_id: item.license_batch_id, // May not exist in new API
        })),
      );
    } catch (error) {
      console.error("❌ Failed to fetch instructor licenses", error);
      toast({
        title: "Error",
        description:
          error.response?.data?.detail ||
          error.message ||
          "Failed to fetch instructor licenses",
        variant: "destructive",
      });
      setInstructorLicenses([]); // Set empty array on error
    } finally {
      setInstructorLicensesLoading(false);
    }
  };

  // Add the columns definition for instructor licenses table
  const instructorLicensesColumns = [
    {
      accessorKey: "number",
      header: "License Number",
      cell: ({ row }) => (
        <div className="font-medium">
          {row.original.number || row.original.license_number || "N/A"}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        try {
          const status = row.original.status;
          // Handle both string and numeric status values
          if (typeof status === "string") {
            switch (status.toLowerCase()) {
              case "active":
                return <div className="text-green-600 font-medium">Active</div>;
              case "assigned":
                return (
                  <div className="text-blue-600 font-medium">Assigned</div>
                );
              case "voided":
                return <div className="text-red-600 font-medium">Voided</div>;
              case "expired":
                return (
                  <div className="text-orange-600 font-medium">Expired</div>
                );
              default:
                return <div className="text-gray-600">{status}</div>;
            }
          } else {
            // Legacy numeric status handling
            switch (status) {
              case 1:
                return <div className="text-green-600 font-medium">Active</div>;
              case 2:
                return (
                  <div className="text-blue-600 font-medium">Assigned</div>
                );
              case 3:
                return <div className="text-red-600 font-medium">Voided</div>;
              case 4:
                return (
                  <div className="text-orange-600 font-medium">Expired</div>
                );
              default:
                return <div className="text-gray-600">Unknown</div>;
            }
          }
        } catch (error) {
          console.error("Error rendering license status", error);
          return <div>Error</div>;
        }
      },
    },
    {
      accessorKey: "issued_at",
      header: "Issued Date",
      cell: ({ row }) => {
        try {
          const issuedAt = row.original.issued_at;
          return (
            <div>
              {issuedAt ? new Date(issuedAt).toLocaleDateString() : "N/A"}
            </div>
          );
        } catch (error) {
          console.error("Error rendering issued date", error);
          return <div>Error</div>;
        }
      },
    },
    {
      accessorKey: "expires_at",
      header: "Expires Date",
      cell: ({ row }) => {
        try {
          const expiresAt = row.original.expires_at;
          return (
            <div>
              {expiresAt ? new Date(expiresAt).toLocaleDateString() : "N/A"}
            </div>
          );
        } catch (error) {
          console.error("Error rendering expires date", error);
          return <div>Error</div>;
        }
      },
    },
    {
      accessorKey: "assigned_student_name",
      header: "Assigned Student",
      cell: ({ row }) => {
        try {
          const studentName = row.original.assigned_student_name;
          return <div>{studentName || "Not Assigned"}</div>;
        } catch (error) {
          console.error("Error rendering assigned student", error);
          return <div>Error</div>;
        }
      },
    },
    {
      accessorKey: "created",
      header: "Created At",
      cell: ({ row }) => {
        try {
          const created = row.original.created || row.original.createdAt;
          return (
            <div>
              {created ? new Date(created).toLocaleDateString() : "N/A"}
            </div>
          );
        } catch (error) {
          console.error("Error rendering created at date", error);
          return <div>Error</div>;
        }
      },
    },
  ];

  const handleClearPayments = () => {
    setSelectedMonth("");
    setDateRange({
      start_date: "",
      end_date: "",
    });
    setFilteredPaymentAmount(dashboardData.total_payments_year || 0);
    refreshPayments();
  };

  if (loading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <Skeleton className="w-full h-[40px] mb-4" />
            <Skeleton className="w-full h-[200px] mb-4" />
            <Skeleton className="w-full h-[40px] mb-4" />
            <Skeleton className="w-full h-[200px] mb-4" />
            <Skeleton className="w-full h-[40px] mb-4" />
            <Skeleton className="w-full h-[200px] mb-4" />
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  const handleViewDocument = async (documentId) => {
    try {
      const response = await fetchDocumentUrl(documentId);
      console.log("📄 Document URL response:", response);
      const url = response.download_url; // Use download_url from the API response
      if (url) {
        // Open the document directly - works for both PDFs and other file types
        window.open(url, "_blank");
      } else {
        throw new Error("No download URL in response");
      }
    } catch (error) {
      console.error("Failed to view document", error);
      toast({
        title: "Error",
        description:
          error.response?.data?.detail ||
          error.message ||
          "Failed to view document.",
        variant: "destructive",
      });
    }
  };

  const studentColumns = [
    {
      accessorKey: "first_name",
      header: "First Name",
      meta: {
        align: "left",
      },
      cell: ({ row }) => (
        <div className="font-medium text-left">{row.original.first_name}</div>
      ),
    },
    {
      accessorKey: "last_name",
      header: "Last Name",
      meta: {
        align: "left",
      },
      cell: ({ row }) => (
        <div className="font-medium text-left">{row.original.last_name}</div>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <div className="text-sm text-gray-600 dark:text-gray-300">
          {row.original.email}
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Phone Number",
      cell: ({ row }) => (
        <div className="text-sm text-gray-600 dark:text-gray-300">
          {row.original.phone}
        </div>
      ),
    },
    {
      accessorKey: "payment_methods",
      header: "Payment Method",
      meta: {
        align: "left",
      },
      cell: ({ row }) => {
        const paymentMethods = row.original.payment_methods || [];

        return (
          <div className="flex flex-wrap gap-1 justify-start">
            {paymentMethods.length > 0 ? (
              paymentMethods.map((method, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {method.trim()}
                </Badge>
              ))
            ) : (
              <Badge variant="secondary" className="text-xs">
                N/A
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "certificate_number",
      header: "Certificate Number",
      cell: ({ row }) => (
        <div className="text-sm text-gray-600 dark:text-gray-300">
          {row.original.certificate_number || "-"}
        </div>
      ),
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

        return (
          <div className="flex items-center space-x-2">
            <Button size="sm" onClick={handleView}>
              View
            </Button>
            <Button size="sm" variant="outline" onClick={handleEdit}>
              Edit
            </Button>
          </div>
        );
      },
    },
  ];

  const documentColumns = [
    {
      accessorKey: "document_name",
      header: "Document Name",
      meta: {
        align: "left",
      },
      cell: ({ row }) => (
        <div className="font-medium text-left">
          {row.original.document_name}
        </div>
      ),
    },
    {
      accessorKey: "document_type",
      header: "Document Type",
      cell: ({ row }) => (
        <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {row.original.document_type}
        </div>
      ),
    },
    {
      accessorKey: "student_name",
      header: "Student Name",
      cell: ({ row }) => (
        <div className="text-sm text-gray-900 dark:text-gray-100">
          {row.original.student_name}
        </div>
      ),
    },
    {
      accessorKey: "generated_at",
      header: "Generated At",
      cell: ({ row }) => (
        <div className="text-sm text-gray-600 dark:text-gray-300">
          {row.original.generated_at}
        </div>
      ),
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleDownload = async () => {
          try {
            setDownloadLoading(row.original.id);
            await downloadStudentDocument(row.original.id); // Use document ID, not file path
            setDownloadLoading(null);
            toast({
              title: "Success",
              description: "Document download started.",
            });
          } catch (error) {
            toast({
              title: "Error",
              description:
                error.response?.data?.detail ||
                error.message ||
                "Failed to download document.",
              variant: "destructive",
            });
            setDownloadLoading(null);
          }
        };

        return (
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleViewDocument(row.original.id)}
              className="h-8 w-8 p-0"
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleDownload}
              className="h-8 w-8 p-0"
            >
              {downloadLoading === row.original.id ? (
                <Spinner size={16} className="mx-auto" />
              ) : (
                <Download className="h-4 w-4" />
              )}
            </Button>
          </div>
        );
      },
    },
  ];

  const columns = [
    {
      accessorKey: "session_date",
      header: "Session Date",
      meta: {
        align: "left",
      },
      cell: ({ row }) => (
        <div className="font-medium text-left">{row.original.session_date}</div>
      ),
    },
    {
      accessorKey: "session_start_time",
      header: "Session Start Time",
      cell: ({ row }) => (
        <div className="text-sm text-gray-600 dark:text-gray-300">
          {row.original.session_start_time}
        </div>
      ),
    },
    {
      accessorKey: "pairs",
      header: "Students",
      cell: ({ row }) => renderSelectedAvatars(row.original.pairs),
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleEdit = () =>
          navigate(`/admin/driving-sessions/edit/${row.original.id}`);

        return (
          <div className="flex justify-start">
            <Button variant="outline" size="sm" onClick={handleEdit}>
              Edit
            </Button>
          </div>
        );
      },
    },
  ];

  const paymentColumns = [
    {
      accessorKey: "payment_date",
      header: "Payment Date",
      cell: ({ row }) =>
        format(new Date(row.original.payment_date), "yyyy-MM-dd"),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => `$${row.original.amount.toFixed(2)}`,
    },
    {
      accessorKey: "note",
      header: "Note",
      cell: ({ row }) => row.original.note || "N/A",
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleDelete = async () => {
          if (window.confirm("Are you sure you want to delete this payment?")) {
            try {
              await deleteInstructorPayment(row.original.id);
              setPayments(
                payments.filter((payment) => payment.id !== row.original.id),
              );
              toast({
                title: "Payment deleted",
                description: "The payment was deleted successfully.",
              });
            } catch (error) {
              toast({
                title: "Error",
                description: "Failed to delete payment.",
                variant: "destructive",
              });
            }
          }
        };
        return (
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => openEditPaymentModal(row.original)}
            >
              Edit
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

  const renderSelectedAvatars = (pairs) => {
    if (!pairs || pairs.length === 0) {
      return (
        <div className="flex items-center justify-center py-2">
          <span className="text-sm text-gray-500">No students</span>
        </div>
      );
    }

    const maxVisible = 4; // Reduced for better table fit
    const students = pairs.flatMap((pair) => {
      try {
        const result = [];
        // Django API structure: student1 and student2
        if (pair.student1) result.push(pair.student1);
        if (pair.student2) result.push(pair.student2);
        // Legacy structure support
        if (pair.student) result.push(pair.student);
        if (pair?.observing_student) result.push(pair.observing_student);
        return result;
      } catch (error) {
        console.error("Error processing student pairs:", error);
        return [];
      }
    });

    const uniqueStudents = [
      ...new Map(students.map((student) => [student.id, student])).values(),
    ];
    const visibleStudents = uniqueStudents.slice(0, maxVisible);
    const extraCount = uniqueStudents.length - maxVisible;

    return (
      <div className="flex items-center justify-start py-2">
        <div className="flex -space-x-1">
          {visibleStudents.map((student) => (
            <div
              key={student.id}
              className="h-8 w-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center shadow-sm"
              title={`${student.first_name} ${student.last_name}`}
            >
              <span className="text-xs font-semibold text-blue-800 uppercase">
                {student.first_name?.charAt(0) || "?"}
              </span>
            </div>
          ))}
          {extraCount > 0 && (
            <div className="h-8 w-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center shadow-sm">
              <span className="text-xs font-semibold text-gray-600">
                +{extraCount}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const handleGenerateReport = async () => {
    const [year, month] = selectedDate.split("-");
    if (
      window.confirm(
        "Are you sure you want to generate report for this instructor?",
      )
    ) {
      try {
        setDownloadLoading(true);
        const response = await generateMonthlyReport(month, year, id);
        console.log("📊 Monthly report response:", response);

        toast({
          title: "Report Generated Successfully",
          description: `Monthly report for ${response.instructor_name || "instructor"} has been generated.`,
        });

        // The API returns metadata about the generated report
        // If you need to download the file, you would need to make another API call
        // or the API should return a download URL
      } catch (error) {
        console.error("Failed to generate monthly report", error);
        toast({
          title: "Failed to Generate Report",
          description:
            error.response?.data?.error ||
            error.message ||
            "An error occurred while generating the report.",
          variant: "destructive",
        });
      } finally {
        setDownloadLoading(false);
        setOpenDialog(false);
      }
    }
  };

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6 max-w-full overflow-hidden">
          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4 w-full max-w-full">
            <Card x-chunk="dashboard-01-chunk-0">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Students
                </CardTitle>
                <UserRound className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {dashboardData.total_students}
                </div>
              </CardContent>
            </Card>
            <Card x-chunk="dashboard-01-chunk-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Driving Sessions
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {dashboardData.total_driving_sessions}
                </div>
              </CardContent>
            </Card>
            <Card x-chunk="dashboard-01-chunk-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Pending Students
                </CardTitle>
                <ParkingMeter className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {dashboardData.pending_students}
                </div>
              </CardContent>
            </Card>
            <Card x-chunk="dashboard-01-chunk-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Completed Students
                </CardTitle>
                <ParkingMeter className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {dashboardData.completed_students}
                </div>
              </CardContent>
            </Card>
            <Card x-chunk="dashboard-01-chunk-3">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Payments Sent This Month
                </CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${dashboardData.total_payments_month || 0}
                </div>
              </CardContent>
            </Card>
            <Card x-chunk="dashboard-01-chunk-4">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Payments Sent This Year
                </CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${dashboardData.total_payments_year || 0}
                </div>
              </CardContent>
            </Card>

            <Card className="xl:col-span-1">
              <div className="p-4 flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Filter Payments
                </CardTitle>
                <Button onClick={() => setIsModalOpen(true)} size="icon">
                  <Filter className="h-3 w-3" />
                </Button>
                <Modal
                  isOpen={isModalOpen}
                  onOpenChange={setIsModalOpen}
                  placement="top-center"
                >
                  <ModalContent>
                    <ModalHeader>
                      <h3>Filter Payments</h3>
                    </ModalHeader>
                    <ModalBody>
                      <div className="grid gap-4 py-4">
                        <div className="w-full">
                          <label htmlFor="month" className="col-span-1 mb-4">
                            Select A Month
                          </label>
                          <Input
                            id="month"
                            name="month"
                            type="month"
                            value={selectedMonth}
                            onChange={handleMonthChange}
                            className="col-span-3 mt-2"
                            placeholder="Select Month"
                          />
                        </div>
                      </div>
                      <div className="grid gap-4 py-4">
                        <div className="flex flex-col gap-4">
                          <label htmlFor="dateRange" className="col-span-1">
                            Select A Date Range
                          </label>
                          <DateRangePicker
                            label="Date range"
                            value={dateRange}
                            onChange={setDateRange}
                          />
                        </div>
                      </div>
                    </ModalBody>
                    <ModalFooter>
                      <Button
                        onClick={clearMonth}
                        variant="secondary"
                        className="mr-2"
                      >
                        Clear
                      </Button>
                      <Button
                        onClick={() => {
                          getData(selectedMonth, dateRange);
                        }}
                      >
                        Search
                      </Button>
                    </ModalFooter>
                  </ModalContent>
                </Modal>
              </div>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${filteredPaymentAmount || 0}
                </div>
              </CardContent>
            </Card>

            <Card className="xl:col-span-1">
              <div className="p-4 flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Filter Student Count
                </CardTitle>
                <Button
                  onClick={() => setIsStudentFilterModalOpen(true)}
                  size="icon"
                >
                  <Filter className="h-3 w-3" />
                </Button>
                <Modal
                  isOpen={isStudentFilterModalOpen}
                  onOpenChange={setIsStudentFilterModalOpen}
                  placement="top-center"
                >
                  <ModalContent>
                    <ModalHeader>
                      <h3>Filter Students</h3>
                    </ModalHeader>
                    <ModalBody>
                      <div className="grid gap-4 py-4">
                        <div className="w-full">
                          <label
                            htmlFor="studentMonth"
                            className="col-span-1 mb-4"
                          >
                            Select A Month
                          </label>
                          <Input
                            id="studentMonth"
                            name="studentMonth"
                            type="month"
                            value={selectedStudentMonth}
                            onChange={(e) =>
                              setSelectedStudentMonth(e.target.value)
                            }
                            className="col-span-3 mt-2"
                            placeholder="Select Month"
                          />
                        </div>
                      </div>
                      <div className="grid gap-4 py-4">
                        <div className="flex flex-col gap-4">
                          <label
                            htmlFor="studentDateRange"
                            className="col-span-1"
                          >
                            Select A Date Range
                          </label>
                          <DateRangePicker
                            label="Date range"
                            value={studentDateRange}
                            onChange={setStudentDateRange}
                          />
                        </div>
                      </div>
                    </ModalBody>
                    <ModalFooter>
                      <Button
                        onClick={clearStudentFilter}
                        variant="secondary"
                        className="mr-2"
                      >
                        Clear
                      </Button>
                      <Button onClick={handleFilterStudentCount}>Search</Button>
                    </ModalFooter>
                  </ModalContent>
                </Modal>
              </div>
              <CardContent>
                <div className="text-2xl font-bold">
                  {filteredStudentCounts.total_students}
                </div>
              </CardContent>
            </Card>

            <Card className="xl:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Instructor Rate Payments
                </CardTitle>
                <FilterInstructorRates
                  onFilter={handleFilterInstructorRates}
                  onClear={handleClearInstructorRates}
                />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${filteredRatePayment || 0}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="w-full max-w-full overflow-hidden">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Instructor Profile</CardTitle>
                  <CardDescription>View instructor details</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      type="text"
                      id="name"
                      value={
                        instructor.user
                          ? `${instructor.user.first_name || ""} ${instructor.user.last_name || ""}`.trim()
                          : "N/A"
                      }
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      type="email"
                      id="email"
                      value={instructor.user?.email || "N/A"}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone_number">Phone Number</Label>
                    <Input
                      type="text"
                      id="phone_number"
                      value={instructor.phone || "N/A"}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="plate_number">Plate Number</Label>
                    <Input
                      type="text"
                      id="plate_number"
                      value={instructor.plate_number || "N/A"}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="license_number">License Number</Label>
                    <Input
                      type="text"
                      id="license_number"
                      value={instructor.license_number || "N/A"}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="hourly_rate">Hourly Rate</Label>
                    <Input
                      type="text"
                      id="hourly_rate"
                      value={
                        instructor.hourly_rate
                          ? `$${instructor.hourly_rate}`
                          : "N/A"
                      }
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="payment_percentage">
                      Payment Percentage
                    </Label>
                    <Input
                      type="text"
                      id="payment_percentage"
                      value={
                        instructor.payment_percentage
                          ? `${instructor.payment_percentage}%`
                          : "N/A"
                      }
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="payment_type">Payment Type</Label>
                    <Input
                      type="text"
                      id="payment_type"
                      value={instructor.payment_type || "N/A"}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Input
                      type="text"
                      id="status"
                      value={
                        instructor.status ||
                        (instructor.user?.is_active ? "Active" : "Inactive")
                      }
                      disabled
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="w-full max-w-full overflow-hidden mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle>
                    {instructor.user
                      ? `${instructor.user.first_name} ${instructor.user.last_name}`
                      : "Instructor"}
                    's Students
                  </CardTitle>
                  <CardDescription className="hidden md:block">
                    Viewing all the students assigned to this instructor
                  </CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Input
                      type="text"
                      id="search-student"
                      placeholder="Search"
                      value={searchQuery}
                      onChange={handleSearchChange}
                    />
                  </div>
                  <Button asChild size="sm" className="gap-1 whitespace-nowrap">
                    <Link to={`/admin/students/create?instructor_id=${id}`}>
                      <BadgePlus className="h-4 w-4 mr-1" />
                      Create Student
                    </Link>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="overflow-hidden">
                <DataTable
                  link={`/verifications/`}
                  columns={studentColumns}
                  data={filteredStudents}
                  loading={loading}
                  filterColumn="first_name"
                  showFilter={true}
                />
              </CardContent>
            </Card>
          </div>

          <div className="w-full max-w-full overflow-hidden mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle>
                    {instructor.user
                      ? `${instructor.user.first_name} ${instructor.user.last_name}`
                      : "Instructor"}
                    's Documents
                  </CardTitle>
                  <CardDescription className="hidden md:block">
                    Viewing all the documents generated by this instructor
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-4">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="whitespace-nowrap">
                        Generate Monthly Report
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Monthly Report Setting</DialogTitle>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 items-center gap-4">
                          <Label htmlFor="month" className="col-span-1">
                            Month
                          </Label>
                          <div className="col-span-3 pr-10 justify-between flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:ring-offset-zinc-950 dark:placeholder:text-zinc-400 dark:focus-visible:ring-zinc-300">
                            <input
                              id="month"
                              type="month"
                              value={selectedDate}
                              onChange={(e) => setSelectedDate(e.target.value)}
                              className="w-full bg-transparent border-none focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          type="button"
                          className="bg-gray-700 text-white"
                          onClick={handleGenerateReport}
                          disabled={downloadLoading}
                        >
                          {downloadLoading ? (
                            <Spinner size={24} className="mx-auto" />
                          ) : (
                            "Generate Report"
                          )}
                        </Button>
                        <DialogClose asChild>
                          <Button type="button" variant="secondary">
                            Close
                          </Button>
                        </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>

              <CardContent className="overflow-hidden">
                <DataTable
                  link={`/verifications/`}
                  columns={documentColumns}
                  data={documentsData}
                  loading={loading}
                  // showFilter={true}
                />
              </CardContent>
            </Card>
          </div>

          <div className="w-full max-w-full overflow-hidden mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle>
                    {instructor.user
                      ? `${instructor.user.first_name} ${instructor.user.last_name}`
                      : "Instructor"}
                    's Driving Sessions
                  </CardTitle>
                  <CardDescription className="hidden md:block">
                    Manage driving sessions & their details
                  </CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <MultiSelect
                    options={students}
                    onValueChange={handleStudentFilterChange}
                    placeholder="Select students to filter"
                    defaultValue={selectedStudents}
                    className="w-full sm:w-[300px]"
                  />
                  <Button asChild size="sm" className="gap-1 whitespace-nowrap">
                    <Link to="/admin/driving-sessions/create">
                      <BadgePlus className="h-4 w-4 mr-1" />
                      Create Session
                    </Link>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="overflow-hidden">
                <DataTable
                  link={`/verifications/`}
                  columns={columns}
                  data={data}
                  loading={loading}
                  filterColumn="session_date"
                  showFilter={true}
                />
              </CardContent>
            </Card>
          </div>

          <div className="w-full max-w-full overflow-hidden mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle>
                    {instructor.user
                      ? `${instructor.user.first_name} ${instructor.user.last_name}`
                      : "Instructor"}
                    's Payments
                  </CardTitle>
                  <CardDescription className="hidden md:block">
                    Manage payments & their details
                  </CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <MultiSelect
                    options={students}
                    onValueChange={handleStudentFilterChange}
                    placeholder="Select students to filter"
                    defaultValue={selectedStudents}
                    className="w-full sm:w-[300px]"
                  />
                  <Button
                    size="sm"
                    className="gap-1 whitespace-nowrap"
                    onClick={openCreatePaymentModal}
                  >
                    <BadgePlus className="h-4 w-4 mr-1" />
                    Create Payment
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="overflow-hidden">
                <DataTable
                  link={`/verifications/`}
                  columns={paymentColumns}
                  data={payments}
                  loading={loading}
                  filterColumn="session_date"
                  showFilter={true}
                />
              </CardContent>
            </Card>
            <PaymentModal
              isOpen={isModalPaymentOpen}
              onClose={() => setIsModalPaymentOpen(false)}
              currentPayment={currentPayment}
              refreshPayments={refreshPayments}
              savePayment={(paymentData) =>
                addInstructorPayment(id, paymentData)
              }
              updatePayment={updateInstructorPayment}
            />
          </div>

          {/* Instructor Licenses */}
          <div className="w-full max-w-full overflow-hidden mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle>
                    {instructor.user
                      ? `${instructor.user.first_name} ${instructor.user.last_name}`
                      : "Instructor"}
                    's Licenses
                  </CardTitle>
                  <CardDescription className="hidden md:block">
                    Viewing all the licenses assigned to this instructor
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-4">
                  <Button
                    size="sm"
                    className="gap-1 whitespace-nowrap"
                    onClick={() => {
                      // TODO: Implement create license modal or navigation
                      console.log("Create license for instructor:", id);
                      toast({
                        title: "Feature Coming Soon",
                        description: "License creation will be available soon.",
                      });
                    }}
                  >
                    <BadgePlus className="h-4 w-4 mr-1" />
                    Create License
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="overflow-hidden">
                <ServerSideDataTable
                  link={`/verifications/`}
                  columns={instructorLicensesColumns}
                  data={instructorLicenses}
                  loading={instructorLicensesLoading}
                  totalPages={totalLicensePages}
                  currentPage={currentLicensePage}
                  onPageChange={handleLicensePageChange}
                  onPageSizeChange={handleLicensePageSizeChange}
                  pageSize={licensePageSize}
                  filterColumn="name"
                  showFilter={true}
                />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

export default ViewInstructor;
