import { useEffect, useState } from "react";
import { BadgePlus, Calendar, FileDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import DataTable from "@/components/custom/dashboard/admin/DataTable";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchRevenues,
  deleteRevenue,
  createPayment,
  updatePaymentById,
  fetchAllPayments,
  deletePaymentById,
  generateReport,
} from "@/services/admin/bookkeepingService";

import { Button } from "@/components/ui/button";
import { RevenueModal } from "./RevenueModal";
import { PaymentModal } from "./PaymentModal";
import { format } from "date-fns";
import OverviewChart from "@/components/custom/admin/OverviewChart";
import LineChartCard from "@/components/custom/admin/LineChartCard";
import RevenueComparisonCard from "@/components/custom/admin/RevenueComparisonCard";
import { addDays } from "date-fns"; // Add this import at the top
import DateRangePickerComponent from "@/components/ui/DateRangePicker";
import { parseDate, getLocalTimeZone } from "@internationalized/date";
import { useDateFormatter } from "@react-aria/i18n";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
import { Label } from "@/components/ui/label"; // Add this import
import Spinner from "@/components/ui/spinner";
import { DateRangePicker } from "@nextui-org/date-picker";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@nextui-org/react";
import { formatISO } from "date-fns";
export function Bookkeeping() {
  const [data, setData] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    last7days: 0,
    last30days: 0,
    lastPayment: 0,
    todayPayment: 0,
    todayRevenue: 0,
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRevenue, setCurrentRevenue] = useState(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [currentPayment, setCurrentPayment] = useState(null);
  const [payments, setPayments] = useState([]);
  const [dateRange, setDateRange] = useState({
    from: addDays(new Date(), -30),
    to: new Date(),
  });
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const formatter = useDateFormatter({ dateStyle: "long" });
 
  useEffect(() => {
    const getRevenues = async () => {
      try {
        setLoading(true);
        const result = await fetchRevenues();
        const { revenues, cardData } = result;

        const revenuesData = revenues.map((item) => ({
          id: item.id,
          date_added: item.date_added,
          amount: item.amount,
          method: item.method,
          notes: item.notes,
          student_id: item.student ?  item.student.first_name + ' ' + item.student.last_name : 'N/A',
          studentId: item.student ? item.student_id : 0,
          pending_student_id: item?.pending_student?.id ? item.pending_student.first_name + " " + item.pending_student.last_name : "N/A",
        }));

        setData(revenuesData);
        setStats({
          total: cardData.total,
          last7days: cardData.last7days,
          last30days: cardData.last30days,
          lastPayment: cardData.lastPayment,
          todayRevenue: cardData.todayRevenue,
          todayPayment: cardData.todayPayment,
        });
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch revenues", error);
        toast({
          title: "Failed to fetch revenues",
          status: "error",
        });
      }
    };

    const getPayments = async () => {
      try {
        setLoading(true);
        const payments = await fetchAllPayments();
        const paymentData = payments.map((item) => ({
          id: item.id,
          amount: item.amount,
          note: item.note,
          payment_date: item.payment_date,
          // user: item.user, // Include user object
          payment_type: item.payment_type, // Include user object
          user: item.user?.name ?? "N/A", // Include user object
          user_id: item.user?.id ?? "N/A", // Include user object
        }));
        console.log(paymentData);
        setPayments(paymentData);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch payments", error);
        toast({
          title: "Failed to fetch payments",
          status: "error",
        });
      }
    };

    getRevenues();
    getPayments();
  }, []);

  const handleDelete = async (revenueId) => {
    if (window.confirm("Are you sure you want to delete this revenue?")) {
      try {
        await deleteRevenue(revenueId);
        toast({
          title: "Revenue deleted successfully",
          description: "Revenue has been deleted.",
        });
        refreshRevenues();
      } catch (error) {
        console.error("Failed to delete revenue", error);
        toast({
          title: "Failed to delete revenue",
          description: "There was an error deleting the revenue.",
          status: "error",
        });
      }
    }
  };

  const refreshRevenues = async () => {
    const result = await fetchRevenues();
    const { revenues, cardData } = result;

    setData(
      revenues.map((item) => ({
        id: item.id,
        amount: item.amount,
        method: item.method,
        notes: item.notes,
        date_added: item.date_added,
        student_id: item.student
          ? item.student.first_name + " " + item.student.last_name
          : "N/A",
        studentId: item.student ? item.student_id : null,
        pending_student_id: item?.pending_student_id?.id ? item.pending_student.first_name + " " + item.pending_student.last_name : "N/A",
      }))
    );

    setStats({
      total: cardData.total,
      last7days: cardData.last7days,
      last30days: cardData.last30days,
      lastPayment: cardData.lastPayment,
    });
  };

  const refreshPayments = async () => {
    const paymentsData = await fetchAllPayments();

    setPayments(
      paymentsData.map((payment) => ({
        id: payment.id,
        amount: payment.amount,
        note: payment.note,
        payment_date: payment.payment_date,
        payment_type: payment.payment_type,
        user: payment.user?.name ?? "N/A",
        user_id: payment.user?.id ?? "N/A",
      }))
    );
  };
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const openCreateModal = () => {
    setCurrentRevenue({ amount: "", method: "", notes: "" });
    setIsModalOpen(true);
  };

  const openCreatePaymentModal = () => {
    setCurrentPayment({
      amount: "",
      note: "",
      payment_date: "",
      payment_type: "",
      user_id: null,
    });
    setIsPaymentModalOpen(true);
  };

  const openEditModal = (revenue) => {
    setCurrentRevenue(revenue);
    setIsModalOpen(true);
  };
  const openEditPaymentModal = (payment) => {
    console.log(payment);
    setCurrentPayment(payment);
    setIsPaymentModalOpen(true);
  };

  const savePayment = async (paymentData) => {
    try {
      await createPayment(paymentData);
      toast({
        title: "Payment created successfully",
        description: "A new payment entry has been created.",
      });
      refreshPayments();
    } catch (error) {
      console.error("Failed to save payment", error);
      toast({
        title: "Failed to save payment",
        description: "There was an error saving the payment.",
        status: "error",
      });
    }
  };

  const updatePayment = async (id, paymentData) => {
    try {
      await updatePaymentById(id, paymentData);
      toast({
        title: "Payment updated successfully",
        description: "Payment details have been updated.",
      });
      refreshPayments();
    } catch (error) {
      console.error("Failed to update payment", error);
      toast({
        title: "Failed to update payment",
        description: "There was an error updating the payment.",
        status: "error",
      });
    }
  };

  const handlePaymentDelete = async (paymentId) => {
    if (window.confirm("Are you sure you want to delete this payment?")) {
      try {
        await deletePaymentById(paymentId);
        toast({
          title: "Payment deleted successfully",
          description: "Payment has been deleted.",
        });
        refreshPayments();
      } catch (error) {
        console.error("Failed to delete payment", error);
        toast({
          title: "Failed to delete payment",
          description: "There was an error deleting the payment.",
          status: "error",
        });
      }
    }
  };

  const handleGenerateReport = async () => {
    console.log(dateRange);
    try {
      // Convert dateRange.from and dateRange.to to JavaScript Date objects
      const fromDate = new Date(
        dateRange.start.year,
        dateRange.start.month - 1, // JavaScript months are 0-indexed
        dateRange.start.day
      );

      const toDate = new Date(
        dateRange.end.year,
        dateRange.end.month - 1, // JavaScript months are 0-indexed
        dateRange.end.day
      );
      // Format the dates using date-fns
      const formattedFromDate = formatISO(fromDate, { representation: "date" });
      const formattedToDate = formatISO(toDate, { representation: "date" });
      setIsGeneratingReport(true);
      await generateReport(
        formattedFromDate, // Now in YYYY-MM-DD format
        formattedToDate // Now in YYYY-MM-DD format
      );

      toast({
        title: "Report generated successfully",
        description: "The PDF has been downloaded.",
        status: "success",
      });
    } catch (error) {
      console.error("Failed to generate report", error);
      toast({
        title: "Failed to generate report",
        description: "There was an error generating the report.",
        status: "error",
      });
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const columns = [
    {
      accessorKey: "date_added",
      header: "Date Added",
    },
    {
      accessorKey: "amount",
      header: "Amount",
    },
    {
      accessorKey: "student_id",
      header: "Student"
    },
    {
      accessorKey: "pending_student_id",
      header: "Pending Student"
    },
    {
      accessorKey: "method",
      header: "Method",
    },
    {
      accessorKey: "notes",
      header: "Notes",
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex space-x-2">
          <Button variant="outline" onClick={() => openEditModal(row.original)}>
            Edit
          </Button>
          <Button
            variant="destructive"
            onClick={() => handleDelete(row.original.id)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const paymentColumns = [
    {
      accessorKey: "payment_date",
      header: "Payment Date",
      cell: ({ row }) => row.original.payment_date,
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
      accessorKey: "payment_type",
      header: "Payment Type",
      cell: ({ row }) =>
        row.original.payment_type === 0 ? "Recurring" : "One Time",
    },
    {
      accessorKey: "user",
      header: "User",
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={() => openEditPaymentModal(row.original)}
          >
            Edit
          </Button>
          <Button
            variant="destructive"
            onClick={() => handlePaymentDelete(row.original.id)}
          >
            Delete
          </Button>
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
          <div className="w-full space-y-6">
            <div>
              <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
                <div className="rounded-lg text-zinc-950  dark:bg-zinc-950 dark:text-zinc-50 hover:shadow-sm hover:bg-gray-50/20 transition-all h-full">
                  <LineChartCard
                    type="revenues"
                    title="Total Revenue"
                    unit="$"
                  />
                </div>
                <div className="rounded-lg text-zinc-950  dark:bg-zinc-950 dark:text-zinc-50 hover:shadow-sm hover:bg-gray-50/20 transition-all h-full">
                  <LineChartCard
                    type="payments"
                    title="Total Payments"
                    unit="$"
                  />
                </div>
                <div className="rounded-lg text-zinc-950  dark:bg-zinc-950 dark:text-zinc-50 hover:shadow-sm hover:bg-gray-50/20 transition-all h-full">
                  <RevenueComparisonCard />
                </div>
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle>Reports</CardTitle>
                      <div className="flex items-center gap-2">
                        <Button onClick={onOpen} color="primary" size="icon">
                          <FileDown className="h-4 w-4" />
                        </Button>
                        <Modal
                          isOpen={isOpen}
                          onOpenChange={onOpenChange}
                          placement="top-center"
                        >
                          <ModalContent>
                            {(onClose) => (
                              <>
                                <ModalHeader className="flex flex-col gap-1">
                                  Generate Income/Loss Report
                                </ModalHeader>
                                <ModalBody>
                                  <div className="grid gap-4 py-4">
                                    <div className="flex flex-col gap-4">
                                      <label
                                        htmlFor="dateRange"
                                        className="col-span-1"
                                      >
                                        Select a Date Range
                                      </label>
                                      <DateRangePicker
                                        label="Date range (controlled)"
                                        value={dateRange}
                                        onChange={setDateRange}
                                      />
                                      {/* <p className="text-default-500 text-sm">
                                        Selected date: {" "}
                                        {dateRange
                                          ? formatter.formatRange(
                                              dateRange.from,
                                              dateRange.to
                                            )
                                          : "--"}
                                      </p> */}
                                    </div>
                                  </div>
                                </ModalBody>
                                <ModalFooter>
                                  <Button
                                    color="danger"
                                    variant="flat"
                                    onClick={onClose}
                                  >
                                    Close
                                  </Button>
                                  <Button
                                    color="primary"
                                    onClick={handleGenerateReport}
                                    disabled={isGeneratingReport}
                                  >
                                    {isGeneratingReport ? (
                                      <Spinner size={24} className="mx-auto" />
                                    ) : (
                                      "Generate PDF"
                                    )}
                                  </Button>
                                </ModalFooter>
                              </>
                            )}
                          </ModalContent>
                        </Modal>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="mt-4">
                    <ul>
                      {/* List Item */}
                      <li className="py-2 grid grid-cols-2 justify-between items-center gap-x-4">
                        <div className="flex items-center">
                          <span className="shrink-0 size-2.5 inline-block bg-blue-600 rounded-sm me-2.5" />
                          <span className="text-sm text-gray-800 dark:text-neutral-200">
                            Payments Today
                          </span>
                        </div>
                        <div className="text-end">
                          <span className="text-sm text-gray-500 dark:text-neutral-500">
                            ${stats?.todayPayment?.toLocaleString() ?? "0"}
                          </span>
                        </div>
                      </li>
                      {/* End List Item */}
                      {/* List Item */}
                      <li className="py-2 grid grid-cols-2 justify-between items-center gap-x-4">
                        <div className="flex items-center">
                          <span className="shrink-0 size-2.5 inline-block bg-violet-500 rounded-sm me-2.5" />
                          <span className="text-sm text-gray-800 dark:text-neutral-200">
                            Revenue Today
                          </span>
                        </div>
                        <div className="text-end">
                          <span className="text-sm text-gray-500 dark:text-neutral-500">
                            ${stats?.todayRevenue?.toLocaleString() ?? "0"}
                          </span>
                        </div>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div>
              <OverviewChart />
            </div>

            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Revenues</CardTitle>
                  <CardDescription>
                    Manage revenues & their details
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  className="ml-auto gap-1"
                  onClick={openCreateModal}
                >
                  <BadgePlus className="h-4 w-4 mr-1" />
                  Create Revenue
                </Button>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/revenues/`}
                  columns={columns}
                  data={data}
                  loading={loading}
                  pageCount={3}
                />
              </CardContent>
            </Card>

            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Payments</CardTitle>
                  <CardDescription>
                    Manage payments & their details
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  className="ml-auto gap-1"
                  onClick={openCreatePaymentModal}
                >
                  <BadgePlus className="h-4 w-4 mr-1" />
                  Create Payment
                </Button>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/revenues/`}
                  columns={paymentColumns}
                  data={payments}
                  loading={loading}
                  pageCount={3}
                />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      <RevenueModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentRevenue={currentRevenue}
        refreshRevenues={refreshRevenues}
      />
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        currentPayment={currentPayment}
        refreshPayments={refreshPayments}
        savePayment={createPayment} // Ensure this function is defined in your component
        updatePayment={updatePayment} // Ensure this function is defined in your component
      />
    </div>
  );
}

export default Bookkeeping;
