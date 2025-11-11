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
  fetchInstructorPayments, // Change to this
  addInstructorPayment, // Add these as needed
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
  const [preparerName, setPreparerName] = useState(null);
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
        console.log("Data", data);
        setInstructor(data.instructorProfile);

        const paymentsData = await fetchInstructorPayments(
          data.instructorProfile.user_id
        ); // Fetch payments
        console.log(paymentsData);
        setPayments(paymentsData);

        const uniqueStudents = [
          ...new Map(
            data.instructorProfile.driving_sessions.flatMap((item) =>
              item.pairs.flatMap((pair) => [
                [pair.student.id, pair.student],
                [pair.observing_student.id, pair.observing_student],
              ])
            )
          ).values(),
        ];
        setStudents(
          uniqueStudents.map((student) => ({
            value: student.id,
            label: `${student.first_name} ${student.last_name}`,
          }))
        );
        setStudentsData(data.students);
        const drivingSessionsData = data.instructorProfile.driving_sessions.map(
          (item) => ({
            id: item.id,
            session_date: item.session_date,
            session_start_time: item.session_start_time,
            instructor: item.instructor,
            pairs: item.pairs,
            payment_method: item.payment_method,
          })
        );
        setData(drivingSessionsData);
        const documentsData = data.student_documents.map((item) => ({
          id: item.id,
          document_name: item.document_name,
          document_type: documentTypeMapping[item.document_type] || "Unknown",
          student_name: item.student
            ? `${item.student.first_name} ${item.student.last_name}`
            : "N/A",
          file_path: item.unsigned_document_path,
          signed_document_path: item.signed_document_path,
          generated_at: format(new Date(item.created_at), "PPPpp"),
          instructor_id: item.instructor.id,
        }));
        setPreparerName(data.instructor_id);
        setDocumentsData(documentsData);
        setDashboardData({
          total_students: data.total_students,
          total_driving_sessions: data.total_driving_sessions,
          pending_students: data.pending_students,
          completed_students: data.completed_students,
          total_payments: data.total_payments,
          total_payments_month: data.total_payments_month,
          total_payments_year: data.total_payments_year,
          instructor_rate_payments: data.instructor_rate_payments,
        });
        setFilteredRatePayment(data.instructor_rate_payments || 0);

        setFilteredStudentCounts({
          total_students: data.total_students || 0,
          completed_students: data.completed_students || 0,
          pending_students: data.pending_students || 0,
        });

        // Fetch instructor licenses
        await fetchInstructorLicenses({
          instructor_id: data.instructorProfile.user_id,
        });
      } catch (error) {
        console.log(error);
        setError("Failed to fetch instructor details.");
        toast({
          title: "Error",
          description: "Failed to fetch instructor details.",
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

      if (filterData.dateRange && filterData.dateRange.start && filterData.dateRange.end) {
        const fromDate = new Date(
          filterData.dateRange.start.year,
          filterData.dateRange.start.month - 1, 
          filterData.dateRange.start.day
        );

        const toDate = new Date(
          filterData.dateRange.end.year,
          filterData.dateRange.end.month - 1,
          filterData.dateRange.end.day
        );

        formattedFromDate = formatISO(fromDate, { representation: "date" });
        formattedToDate = formatISO(toDate, { representation: "date" });
      } else if (filterData.dateRange && filterData.dateRange.from && filterData.dateRange.to) {
        formattedFromDate = formatISO(filterData.dateRange.from, {
          representation: "date",
        });
        formattedToDate = formatISO(filterData.dateRange.to, { representation: "date" });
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
          dateRange.start.day
        );

        const toDate = new Date(
          dateRange.end.year,
          dateRange.end.month - 1,
          dateRange.end.day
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
      .includes(searchQuery.toLowerCase())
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
      user_id: instructor.user_id,
    });
    setIsModalPaymentOpen(true);
  };

  const openEditPaymentModal = (payment) => {
    setCurrentPayment(payment);
    setIsModalPaymentOpen(true);
  };

  const handleStudentFilterChange = (selectedValues) => {
    setSelectedStudents(selectedValues);
    if (selectedValues.length > 0) {
      const filteredData = data.filter((session) =>
        session.pairs.some(
          (pair) =>
            selectedValues.includes(pair.student.id) ||
            selectedValues.includes(pair.observing_student.id)
        )
      );
      setData(filteredData);
    } else {
      // Fetch all sessions again if no students are selected
      fetchInstructor(id).then((result) => {
        const drivingSessionsData =
          result.instructorProfile.driving_sessions.map((item) => ({
            id: item.id,
            session_date: item.session_date,
            session_start_time: item.session_start_time,
            instructor: item.instructor,
            pairs: item.pairs,
          }));
        setData(drivingSessionsData);
      });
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
          studentDateRange.start.day
        );

        const toDate = new Date(
          studentDateRange.end.year,
          studentDateRange.end.month - 1,
          studentDateRange.end.day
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
      instructor_id: instructor.instructor_id,
    });
    setInstructorLicensesLoading(true);

    setInstructorLicensesLoading(false);
  };

  const handleLicensePageSizeChange = (newPageSize) => {
    setLicensePageSize(newPageSize);
    setCurrentLicensePage(1);
    fetchInstructorLicenses({
      page: 1,
      pageSize: newPageSize,
      instructor_id: instructor.instructor_id,
    });
    setInstructorLicensesLoading(true);

    setInstructorLicensesLoading(false);
  };

  // Add this new function to fetch instructor licenses
  const fetchInstructorLicenses = async (filters = {}) => {
    try {
      setInstructorLicensesLoading(true);
     
      const licenses = await getInstructorLicenses(
        instructor?.instructor_id || filters.instructor_id,
        filters
      );
      setTotalLicensePages(licenses.last_page || 1);
      setCurrentLicensePage(licenses.current_page || 1);
      setLicensePageSize(licenses.per_page || 10);
      setInstructorLicenses(
        licenses.data.map((item) => ({
          id: item.id,
          license_number: item.license_number,
          assignedTo: item.assigned_to,
          instructor: item.instructor.name,
          fromDate: item.from_date,
          toDate: item.to_date,
          status: item.status,
          license_batch_id: item.license_batch_id,
          createdAt: item.created_at,
          updatedAt: item.updated_at,
        }))
      );
    } catch (error) {
      console.error("Failed to fetch instructor licenses", error);
      toast({
        title: "Error",
        description: "Failed to fetch instructor licenses",
        variant: "destructive",
      });
    } finally {
      setInstructorLicensesLoading(false);
    }
  };

  // Add the columns definition for instructor licenses table
  const instructorLicensesColumns = [
    {
      accessorKey: "license_number",
      header: "License Number",
    },

    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        try {
          switch (row.original.status) {
            case 1:
              return <div className="text-green-600 font-medium">Active</div>;
            case 2:
              return <div className="text-blue-600 font-medium">Assigned</div>;
            case 3:
              return <div className="text-red-600 font-medium">Voided</div>;
            case 4:
              return <div className="text-orange-600 font-medium">Expired</div>;
            default:
              return <div className="text-gray-600">Unknown</div>;
          }
        } catch (error) {
          console.error("Error rendering license status", error);
          return <div>Error</div>;
        }
      },
    },
    {
      accessorKey: "createdAt",
      header: "Created At",
      cell: ({ row }) => {
        try {
          return (
            <div>
              {row.original.createdAt
                ? row.original.createdAt.split("T")[0]
                : "N/A"}
            </div>
          );
        } catch (error) {
          console.error("Error rendering created at date", error);
          return <div>Error</div>;
        }
      },
    },
    {
      accessorKey: "license_batch_id",
      header: "Batch",
      cell: ({ row }) => {
        try {
          return (
            <div>
              {row.original.license_batch_id ? (
                <Link
                  to={`/admin/license-batches/${row.original.license_batch_id}/detail`}
                >
                  <Button variant="primary" className="bg-primary text-white p-2 m-0">
                    View Batch Details
                  </Button>
                </Link>
              ) : (
                "N/A"
              )}
            </div>
          );
        } catch (error) {
          console.error("Error rendering batch link", error);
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
      const url = response.url;
      window.open(url, "_blank");
    } catch (error) {
      console.error("Failed to view document", error);
      toast({
        title: "Error",
        description: "Failed to view document.",
        status: "error",
      });
    }
  };

  const studentColumns = [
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
      header: "Phone Number",
    },
    {
      accessorKey: "payment_method",
      header: "Payment Method",
      cell: ({ row }) => {
        const paymentMethods = row.original.payment_method
          ? row.original.payment_method.split(",")
          : ["N/A"];

        return (
          <div className="flex flex-wrap gap-1">
            {paymentMethods.map((method, index) => (
              <Badge key={index} variant="success">
                {method}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      accessorKey: "certificate_number",
      header: "Certificate Number",
      cell: ({ row }) =>
        row.original.certificate_number
          ? row.original.certificate_number
          : " - ",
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
          <div className="flex space-x-2">
            <Button onClick={handleView}>View</Button>
            <Button variant="outline" onClick={handleEdit}>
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
    },
    {
      accessorKey: "document_type",
      header: "Document Type",
    },
    {
      accessorKey: "student_name",
      header: "Student Name",
    },
    {
      accessorKey: "generated_at",
      header: "Generated At",
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleDownload = async () => {
          try {
            setDownloadLoading(row.original.id);
            await downloadStudentDocument(row.original.file_path);
            setDownloadLoading(null);
          } catch (error) {
            toast({
              title: "Error",
              description: "Failed to download document.",
              status: "error",
            });
            setDownloadLoading(null);
          }
        };

        return (
          <div className="flex space-x-2">
            <Button
              size="icon"
              onClick={() => handleViewDocument(row.original.id)}
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button size="icon" onClick={handleDownload}>
              {downloadLoading === row.original.id ? (
                <Spinner size={24} className="mx-auto" />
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
    },
    {
      accessorKey: "session_start_time",
      header: "Session Start Time",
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
          <div className="flex space-x-2">
            <Button variant="outline" onClick={handleEdit}>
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
        const handleEdit = () =>
          navigate(`/admin/driving-sessions/edit/${row.original.id}`);
        const handleDelete = async () => {
          if (window.confirm("Are you sure you want to delete this payment?")) {
            try {
              await deleteInstructorPayment(row.original.id);
              setPayments(
                payments.filter((payment) => payment.id !== row.original.id)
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
    const maxVisible = 6;
    const students = pairs.flatMap((pair) => [
      pair.student,
      pair.observing_student,
    ]);
    const uniqueStudents = [
      ...new Map(students.map((student) => [student.id, student])).values(),
    ];
    const visibleStudents = uniqueStudents.slice(0, maxVisible);
    const extraCount = uniqueStudents.length - maxVisible;

    return (
      <div className="flex -space-x-0.5 h-auto">
        {visibleStudents.map((student) => (
          <div
            key={student.id}
            className="h-8 w-8 rounded-full bg-gray-300 ring-2 ring-white flex items-center justify-center"
          >
            <span className="text-sm font-semibold text-gray-900">
              {student.first_name.charAt(0)}
            </span>
          </div>
        ))}
        {extraCount > 0 && (
          <div className="h-8 w-8 rounded-full bg-gray-200 ring-2 ring-white flex items-center justify-center">
            <span className="text-sm font-semibold text-gray-900">
              +{extraCount} more
            </span>
          </div>
        )}
      </div>
    );
  };

  const handleGenerateReport = async () => {
    const [year, month] = selectedDate.split("-");
    if (
      window.confirm(
        "Are you sure you want to generate report for this student?"
      )
    ) {
      try {
        // setLoadingPDFId(studentId); // Start loading
        const response = await generateMonthlyReport(month, year, preparerName);
        console.log("PDF Response", response);
        toast({
          title: "PDF generated successfully",
          description: "PDF generated successfully.",
        });
        const blob = new Blob([response], { type: "application/pdf" });
        saveAs(blob, `monthly-report-${month}_${year}.pdf`);
      } catch (error) {
        console.error("Failed to generate PDF", error);
        toast({
          title: "Failed to generate PDF",
          description: "Failed to generate PDF.",
          variant: "error",
        });
      } finally {
        // setLoadingPDFId(null);
        setOpenDialog(false);
      }
    }
  };

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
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
                  <Filter className="h-3 w-3 text-white" />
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
                  <Filter className="h-3 w-3 text-white" />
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
                  $
                  {filteredRatePayment ||
                    0}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="w-full">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Instructor Profile</CardTitle>
                  <CardDescription>View instructor details</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      type="text"
                      id="name"
                      value={instructor.user.name}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      type="email"
                      id="email"
                      value={instructor.user.email}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone_number">Phone Number</Label>
                    <Input
                      type="text"
                      id="phone_number"
                      value={instructor.phone_number}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="plate_number">Plate Number</Label>
                    <Input
                      type="text"
                      id="plate_number"
                      value={instructor.plate_number}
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
                  <div className="col-12">
                    <Label htmlFor="city">City</Label>
                    <Input
                      className="w-full"
                      type="text"
                      id="city"
                      value={
                        instructor.city_names
                          ? Object.values(instructor.city_names).join(", ")
                          : "N/A"
                      }
                      disabled
                    />
                  </div>

                  <div>
                    <Label htmlFor="city">Student Type</Label>
                    <Input
                      type="text"
                      id="student_type"
                      value={
                        instructor?.student_type == 0 &&
                        instructor?.student_type == 1
                          ? "One on One, Behind the Wheel"
                          : instructor?.student_type == 0
                          ? "Behind the Wheel"
                          : instructor?.student_type == 1
                          ? "One on One"
                          : "N/A"
                      }
                      disabled
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="w-full mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle>{instructor.user.name}'s Students</CardTitle>
                  <CardDescription className="hidden md:block">
                    Viewing all the students assigned to this instructor
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Input
                      type="text"
                      id="search-student"
                      placeholder="Search"
                      value={searchQuery}
                      onChange={handleSearchChange}
                    />
                  </div>
                  <Button asChild size="sm" className="gap-1">
                    <Link to="/admin/students/create">
                      <BadgePlus className="h-4 w-4 mr-1" />
                      Create Student
                    </Link>
                  </Button>
                </div>
              </CardHeader>

              <CardContent>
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

          <div className="w-full mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle>{instructor.user.name}'s Documents</CardTitle>
                  <CardDescription className="hidden md:block">
                    Viewing all the documents generated by this instructor
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-4">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button>Generate Monthly Report</Button>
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
                        >
                          {downloadLoading === 1 ? ( // Check specific row
                            <Spinner size={24} className="mx-auto" />
                          ) : (
                            "Generate PDF"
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

              <CardContent>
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

          <div className="w-full mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle>
                    {instructor.user.name}'s Driving Sessions
                  </CardTitle>
                  <CardDescription className="hidden md:block">
                    Manage driving sessions & their details
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-4">
                  <MultiSelect
                    options={students}
                    onValueChange={handleStudentFilterChange}
                    placeholder="Select students to filter"
                    defaultValue={selectedStudents}
                    className="w-[300px]"
                  />
                  <Button asChild size="sm" className="gap-1">
                    <Link to="/admin/driving-sessions/create">
                      <BadgePlus className="h-4 w-4 mr-1" />
                      Create Session
                    </Link>
                  </Button>
                </div>
              </CardHeader>

              <CardContent>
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

          <div className="w-full mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle>{instructor.user.name}'s Payments</CardTitle>
                  <CardDescription className="hidden md:block">
                    Manage payments & their details
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-4">
                  <MultiSelect
                    options={students}
                    onValueChange={handleStudentFilterChange}
                    placeholder="Select students to filter"
                    defaultValue={selectedStudents}
                    className="w-[300px]"
                  />
                  <Button
                    size="sm"
                    className="ml-auto gap-1"
                    onClick={openCreatePaymentModal}
                  >
                    <BadgePlus className="h-4 w-4 mr-1" />
                    Create Payment
                  </Button>
                </div>
              </CardHeader>

              <CardContent>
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
          <div className="w-full mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle>{instructor.user.name}'s Licenses</CardTitle>
                  <CardDescription className="hidden md:block">
                    Viewing all the licenses assigned to this instructor
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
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
