import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Download, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
import DataTable from "@/components/custom/dashboard/instructor/DataTable";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchStudentDocuments,
  downloadStudentDocument,
  generateMonthlyReport,
  fetchDocumentUrl,
  generateDTSReport,
  generateOneOnOneReport,
} from "@/services/instructor/documentService";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton"; // Import Skeleton
import Spinner from "@/components/ui/spinner";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import useUserStore from "@/services/stores/userStore";

export function Documents() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(null);
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState("");
  const [preparerName, setPreparerName] = useState(null);
  const [instructors, setInstructors] = useState([]);
  const [currentInstructor] = useUserStore((state) => [state.user]);
  const [openDialogId, setOpenDialogId] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState(null);

  // Filtering states
  const [filters, setFilters] = useState({
    student: "all",
    doc_type: "all",
    search: "",
  });

  const documentTypeMapping = {
    1: "DTS-14",
    2: "Final Road Test",
    3: "Monthly Report",
    4: "One-on-One Session Report",
  };

  const getDocuments = async (filterParams = {}) => {
    try {
      setLoading(true);
      const result = await fetchStudentDocuments(filterParams);
      setInstructors(result.instructors || []);

      // Django API structure
      const documentsData = result.documents.map((item) => ({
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
      setData(documentsData);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch documents", error);
      toast({
        title: "Failed to fetch documents",
        description: error.response?.data?.detail || error.message,
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  useEffect(() => {
    getDocuments();

    if (currentInstructor?.id) {
      setPreparerName(currentInstructor.id);
    }
  }, [toast, currentInstructor]);

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    // Build filter params for API
    const filterParams = {};
    if (newFilters.student && newFilters.student !== "all")
      filterParams.student = newFilters.student;
    if (newFilters.doc_type && newFilters.doc_type !== "all")
      filterParams.doc_type = newFilters.doc_type;
    if (newFilters.search) filterParams.search = newFilters.search;

    getDocuments(filterParams);
  };

  const columns = [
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
        <div className="text-sm">{row.original.student_name}</div>
      ),
    },
    {
      accessorKey: "generated_at",
      header: "Generated At",
      cell: ({ row }) => (
        <div className="text-sm text-muted-foreground">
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
            console.log("📥 Downloading document:", row.original.id);
            await downloadStudentDocument(row.original.id);
            setDownloadLoading(null);
            toast({
              title: "Success",
              description: "Document download started.",
            });
          } catch (error) {
            console.error("Failed to download document:", error);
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
          <div className="flex flex-col gap-2 w-full md:flex-row md:w-auto md:space-x-2 md:gap-0">
            <Button
              variant="secondary"
              onClick={() => handleViewDocument(row.original.id)}
              title="View Document"
              className="w-full md:w-10 h-10 md:p-0"
            >
              <Eye className="h-4 w-4 md:mr-0 mr-2" />
              <span className="md:hidden">View</span>
            </Button>
            <Button
              variant="secondary"
              onClick={handleDownload}
              title="Download Document"
              className="w-full md:w-10 h-10 md:p-0"
            >
              {downloadLoading === row.original.id ? (
                <Spinner size={16} className="mx-auto" />
              ) : (
                <>
                  <Download className="h-4 w-4 md:mr-0 mr-2" />
                  <span className="md:hidden">Download</span>
                </>
              )}
            </Button>
          </div>
        );
      },
    },
  ];

  const handleViewDocument = async (documentId) => {
    try {
      const response = await fetchDocumentUrl(documentId);
      console.log("📄 Document URL response:", response);
      const url = response.download_url; // Correct field name from API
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

  const handleGenerateReport = async () => {
    if (!selectedDate) {
      toast({
        title: "Error",
        description: "Please select a month and year.",
        variant: "destructive",
      });
      return;
    }

    const [year, month] = selectedDate.split("-");

    try {
      setDownloadLoading(1);
      const response = await generateMonthlyReport(
        month,
        year,
        preparerName,
        selectedInstructor,
      );
      console.log("Report Response", response);
      toast({
        title: "Success",
        description:
          response.message || "Monthly report generated successfully.",
      });

      // Django API opens the report in a new tab automatically
      // No need to download as blob
    } catch (error) {
      console.error("Failed to generate report", error);
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.detail ||
        error.message ||
        "Failed to generate report.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setDownloadLoading(null);
      setOpenDialog(false);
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

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] overflow-hidden">
      <Sidebar />
      <div className="flex flex-col min-w-0">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-2 md:p-4 lg:gap-6 lg:p-6">
          <div className="w-full max-w-full overflow-hidden">
            <Card className="xl:col-span-2 w-full">
              <CardHeader className="flex flex-col gap-4">
                <div className="grid gap-2">
                  <CardTitle>Documents</CardTitle>
                  <CardDescription className="hidden md:block">
                    Manage and download student documents
                  </CardDescription>
                </div>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="w-full md:w-auto">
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
              <CardContent className="p-3 md:p-6 overflow-hidden">
                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mb-6">
                  <div>
                    <Label htmlFor="docTypeFilter">
                      Filter by Document Type
                    </Label>
                    <Select
                      value={filters.doc_type}
                      onValueChange={(value) =>
                        handleFilterChange("doc_type", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All document types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All document types</SelectItem>
                        <SelectItem value="DTS-14">DTS-14</SelectItem>
                        <SelectItem value="ROAD_TEST">Road Test</SelectItem>
                        <SelectItem value="MONTHLY_REPORT">
                          Monthly Report
                        </SelectItem>
                        <SelectItem value="ONE_ON_ONE_REPORT">
                          One-on-One Report
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="searchFilter">Search</Label>
                    <Input
                      id="searchFilter"
                      placeholder="Search by student name..."
                      value={filters.search}
                      onChange={(e) =>
                        handleFilterChange("search", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="w-full overflow-x-auto">
                  {data.length > 0 ? (
                    <DataTable
                      link={`/verifications/`}
                      data={data}
                      columns={columns}
                      loading={loading}
                      filterColumn="document_name"
                      showFilter={true}
                    />
                  ) : (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>No Documents Found</AlertTitle>
                      <AlertDescription>
                        There are no documents available for the current
                        instructor.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Documents;
