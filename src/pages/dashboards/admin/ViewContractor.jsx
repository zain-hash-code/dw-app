import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  BadgePlus,
  UserRound,
  Users,
  ParkingMeter,
  Eye,
  Download,
  CreditCard,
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
  fetchContractor,
  addContractorPayment,
  updateContractorPayment,
} from "@/services/admin/contractorService";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Spinner from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/custom/dashboard/admin/DataTable";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import {
  deleteContractorPayment,
  fetchContractorPayments,
} from "@/services/admin/contractorService";
import { PaymentModal } from "@/pages/dashboards/admin/PaymentModal";
export function ViewContractor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [contractor, setContractor] = useState(null);
  const [error, setError] = useState(null);
  const [data, setData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [studentsData, setStudentsData] = useState([]);
  const [documentsData, setDocumentsData] = useState([]);
  const [dashboardData, setDashboardData] = useState({});
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [preparerName, setPreparerName] = useState(null);
  const [payments, setPayments] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [currentPayment, setCurrentPayment] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchContractor(id);
        setContractor(data.contractor);

        const paymentsData = await fetchContractorPayments(id);
        setPayments(paymentsData);

        console.log("Contractor Data", data.contractor);
        setStudents(data.contractor.student);
        setStudentsData(data.contractor.students);
        setPreparerName(data.contractor.contractor_id);
        setDashboardData({
          total_students: data.total_students,
          total_payments: data.total_payments,
          total_payments_month: data.total_payments_month,
          total_payments_year: data.total_payments_year,
          total_pending_students: data.total_pending_students,
        });
      } catch (error) {
        console.log(error);
        setError("Failed to fetch contractor details.");
        toast({
          title: "Error",
          description: "Failed to fetch contractor details.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleCreatePayment = () => {
    setCurrentPayment(null); // Ensure no payment is set for creation
    setModalOpen(true); // Open the modal
  };

  const handleEditPayment = (payment) => {
    console.log(payment);
    setCurrentPayment(payment); // Set the payment to be edited
    setModalOpen(true); // Open the modal
  };

  const refreshPayments = async () => {
    const updatedPayments = await fetchContractorPayments(id);
    setPayments(updatedPayments);
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };
  const filteredStudents = studentsData
    ? studentsData.filter((student) =>
        `${student.first_name} ${student.last_name}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      )
    : [];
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
      fetchContractor(id).then((result) => {
        const drivingSessionsData = result.driving_sessions.map((item) => ({
          id: item.id,
          session_date: item.session_date,
          session_start_time: item.session_start_time,
          contractor: item.contractor,
          pairs: item.pairs,
        }));
        setData(drivingSessionsData);
      });
    }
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
          navigate(`/admin/payments/edit/${row.original.id}`);
        const handleDelete = async () => {
          if (window.confirm("Are you sure you want to delete this payment?")) {
            try {
              await deleteContractorPayment(row.original.id);
              setPayments(
                payments.filter((payment) => payment.id !== row.original.id)
              );
              toast({
                title: "Payment deleted",
                description: "The payment was deleted successfully.",
                variant: "success",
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
              onClick={() => handleEditPayment(row.original)}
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

  const pendingStudentColumns = [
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
      accessorKey: "city",
      header: "City",
    },
  ];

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
                  Total Payments
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${dashboardData.total_payments}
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
                  ${dashboardData.total_payments_month}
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
            <Card x-chunk="dashboard-01-chunk-5">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Pending Students
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {dashboardData.total_pending_students || 0}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="w-full">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Contractor Profile</CardTitle>
                  <CardDescription>View contractor details</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      type="text"
                      id="name"
                      value={contractor.name} // Directly from the user object
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      type="email"
                      id="email"
                      value={contractor.email}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone_number">Phone Number</Label>
                    <Input
                      type="text"
                      id="phone_number"
                      value={
                        contractor.instructor_profile?.phone_number || "N/A"
                      }
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="plate_number">Plate Number</Label>
                    <Input
                      type="text"
                      id="plate_number"
                      value={
                        contractor.instructor_profile?.plate_number || "N/A"
                      }
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="license_number">License Number</Label>
                    <Input
                      type="text"
                      id="license_number"
                      value={
                        contractor.instructor_profile?.license_number || "N/A"
                      }
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      type="text"
                      id="city"
                      value={contractor.instructor_profile?.city || "N/A"}
                      disabled
                    />
                  </div>

                  <div>
                    <Label htmlFor="city">Student Type</Label>
                    <Input
                      type="text"
                      id="student_type"
                      value={
                        contractor.instructor_profile.student_type == 1
                          ? "One on One"
                          : "Behind the Wheel"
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
                  <CardTitle>{contractor.name}'s Students</CardTitle>
                  <CardDescription className="hidden md:block">
                    Viewing all the students assigned to this contractor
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
                  <CardTitle>{contractor.name}'s Payments</CardTitle>
                  <CardDescription className="hidden md:block">
                    Viewing all the payments made to this contractor
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="grid w-full max-w-sm items-center gap-1.5"></div>
                  <Button
                    size="sm"
                    className="ml-auto gap-1"
                    onClick={handleCreatePayment}
                  >
                    <BadgePlus className="h-4 w-4 mr-1" />
                    Create Record
                  </Button>
                </div>
              </CardHeader>

              <CardContent>
                <DataTable
                  columns={paymentColumns}
                  data={payments}
                  loading={loading}
                  filterColumn="payment_date"
                  showFilter={true}
                />
              </CardContent>
            </Card>
          </div>

          <div className="w-full mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle>{contractor.name}'s Pending Students</CardTitle>
                  <CardDescription className="hidden md:block">
                    Students waiting to be approved
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent>
                <DataTable
                  columns={pendingStudentColumns}
                  data={contractor.pending_students || []}
                  loading={loading}
                  filterColumn="first_name"
                  showFilter={true}
                />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <PaymentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        currentPayment={currentPayment}
        refreshPayments={refreshPayments}
        savePayment={(paymentData) => addContractorPayment(id, paymentData)} // Add contractor payment
        updatePayment={updateContractorPayment}
      />
    </div>
  );
}

export default ViewContractor;
