import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Download, Eye, Trash2, FileText, Plus, RefreshCw } from "lucide-react";
import { Label } from "@/components/ui/label";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import DataTable from "@/components/custom/dashboard/admin/DataTable";
import { useToast } from "@/components/ui/use-toast";
import { Trash } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  fetchStudentDocuments,
  downloadStudentDocument,
  generateMonthlyReport,
  fetchDocumentUrl,
  purgeDocuments,
} from "@/services/admin/documentService";
import { format, formatISO } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import Spinner from "@/components/ui/spinner";
import { saveAs } from "file-saver";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DateRangePicker } from "@nextui-org/date-picker";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@nextui-org/modal";
import { deleteStudentDocument } from "../../../services/admin/documentService";
import PropTypes from "prop-types";

const documentTypeMapping = {
  1: "DTS-14",
  2: "Final Road Test",
  3: "Monthly Report",
  4: "One-on-One Session Report",
};

export function Documents() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [viewLoading, setViewLoading] = useState(null);
  const [preparerName, setPreparerName] = useState(null);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [instructors, setInstructors] = useState([]);

  const [isPurgeModalOpen, setIsPurgeModalOpen] = useState(false);
  const [purgeDateRange, setPurgeDateRange] = useState({
    from: null,
    to: null,
  });

  // Empty state component
  const EmptyState = ({ onRefresh, onGenerateReport }) => (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-muted/50 mb-6">
        <FileText className="h-12 w-12 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold text-foreground mb-2">
        No Documents Found
      </h3>
      <p className="text-muted-foreground mb-6 max-w-md">
        There are no documents available at the moment. Documents will appear
        here once they are generated for students. If you&apos;re trying to
        generate a monthly report but getting &quot;No students found&quot;
        errors, try selecting a different month or instructor.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={onRefresh}
          variant="outline"
          className="flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
        <Button onClick={onGenerateReport} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Generate Report
        </Button>
      </div>
    </div>
  );

  // PropTypes for EmptyState
  EmptyState.propTypes = {
    onRefresh: PropTypes.func.isRequired,
    onGenerateReport: PropTypes.func.isRequired,
  };

  const handleRefresh = async () => {
    try {
      setLoading(true);
      const result = await fetchStudentDocuments();
      
      // Handle paginated response
      const documents = result.results || result.documents || [];
      
      if (result.instructors) {
        setInstructors(result.instructors);
      }

      const documentsData = documents.map((item) => ({
        id: item.id,
        document_name: item.student_name || "N/A",
        document_type: item.doc_type_display || documentTypeMapping[item.doc_type] || "Unknown",
        student_name: item.student_name || "N/A",
        file_path: item.file_path,
        generated_at: format(new Date(item.created || item.created_at), "PPPpp"),
      }));
      setData(documentsData);
      toast({
        title: "Success",
        description: "Documents refreshed successfully.",
      });
    } catch (error) {
      console.error("Failed to refresh documents", error);
      toast({
        title: "Error",
        description: "Failed to refresh documents.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePurgeDocuments = async () => {
    const fromDate = new Date(
      purgeDateRange.start.year,
      purgeDateRange.start.month - 1, // JavaScript months are 0-indexed
      purgeDateRange.start.day
    );

    const toDate = new Date(
      purgeDateRange.end.year,
      purgeDateRange.end.month - 1, // JavaScript months are 0-indexed
      purgeDateRange.end.day
    );
    // Format the dates using date-fns
    const formattedFromDate = formatISO(fromDate, { representation: "date" });
    const formattedToDate = formatISO(toDate, { representation: "date" });
    if (!formattedFromDate || !formattedToDate) {
      toast({
        title: "Error",
        description: "Please select a date range.",
        variant: "destructive",
      });
      return;
    }

    if (
      window.confirm(
        "Are you sure you want to purge documents within this date range? This action cannot be undone."
      )
    ) {
      try {
        setLoading(true);
        await purgeDocuments(formattedFromDate, formattedToDate);
        toast({
          title: "Success",
          description: "Documents purged successfully.",
        });
        setIsPurgeModalOpen(false);
        // Refresh the documents list
        await handleRefresh();
      } catch (error) {
        console.error("Failed to purge documents", error);
        toast({
          title: "Error",
          description: "Failed to purge documents.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const getDocuments = async () => {
      try {
        setLoading(true);
        const result = await fetchStudentDocuments();
        console.log("API response:", JSON.stringify(result));
        
        // Handle paginated response - the API returns { results, next, previous, count }
        const documents = result.results || result.documents || [];
        
        // Extract instructors if available (may not be in paginated response)
        if (result.instructors) {
          setInstructors(result.instructors);
        }

        const documentsData = documents.map((item) => ({
          id: item.id,
          document_name: item.student_name || "N/A",
          document_type: item.doc_type_display || documentTypeMapping[item.doc_type] || "Unknown",
          student_name: item.student_name || "N/A",
          file_path: item.file_path,
          generated_at: format(new Date(item.created || item.created_at), "PPPpp"), // Format date
        }));
        setData(documentsData);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch documents", error);
        toast({
          title: "Failed to fetch documents",
          status: "error",
        });
        setLoading(false);
      }
    };

    getDocuments();
  }, [toast]);

  const handleViewDocument = async (documentId) => {
    try {
      setViewLoading(documentId);
      const response = await fetchDocumentUrl(documentId);
      const url = response.download_url; // API returns download_url, not url
      window.open(url, "_blank");
      toast({
        title: "Document Opened",
        description: "Document opened in a new tab.",
        variant: "default",
      });
    } catch (error) {
      console.error("Failed to view document", error);
      toast({
        title: "Error",
        description: "Failed to view document.",
        variant: "destructive",
      });
    } finally {
      setViewLoading(null);
    }
  };

  const handleGenerateReport = async () => {
    // Validate inputs before proceeding
    if (!selectedDate || selectedDate.trim() === "") {
      toast({
        title: "Validation Error",
        description: "Please select a month and year for the report.",
        variant: "destructive",
      });
      return;
    }

    if (!preparerName) {
      toast({
        title: "Validation Error",
        description: "Please select a preparer for the report.",
        variant: "destructive",
      });
      return;
    }

    const [year, month] = selectedDate.split("-");

    // Validate that we have both year and month
    if (!year || !month) {
      toast({
        title: "Validation Error",
        description: "Please select a valid month and year for the report.",
        variant: "destructive",
      });
      return;
    }

    // Validate month is between 1-12
    const monthNum = parseInt(month, 10);
    if (monthNum < 1 || monthNum > 12) {
      toast({
        title: "Validation Error",
        description: "Please select a valid month (1-12).",
        variant: "destructive",
      });
      return;
    }

    if (
      window.confirm(
        `Are you sure you want to generate the monthly report for ${month}/${year}?`
      )
    ) {
      try {
        setDownloadLoading(true);
        const response = await generateMonthlyReport(month, year, preparerName);
        console.log("PDF Response", response);

        // Check if response is an error (JSON response)
        if (response && typeof response === "object" && response.message) {
          toast({
            title: "No Data Available",
            description: response.message,
            variant: "destructive",
          });
          return;
        }

        toast({
          title: "PDF Generated Successfully",
          description: `Monthly report for ${month}/${year} has been generated and downloaded.`,
        });

        const blob = new Blob([response], { type: "application/pdf" });
        saveAs(blob, `monthly-report-${month}-${year}.pdf`);

        // Auto-refetch documents after successful generation
        await handleRefresh();
      } catch (error) {
        console.error("Failed to generate PDF", error);

        let errorMessage =
          "An unexpected error occurred while generating the report.";

        if (error.response) {
          // Server responded with error status
          if (error.response.data && error.response.data.message) {
            // Handle specific error messages from server
            if (error.response.data.message.includes("No students found")) {
              errorMessage =
                "No students found for the selected instructor during the specified month. Please try a different month or instructor.";
            } else if (
              error.response.data.message.includes("month must be between")
            ) {
              errorMessage =
                "Invalid month selected. Please select a valid month and year.";
            } else {
              errorMessage = error.response.data.message;
            }
          } else if (error.response.status === 422) {
            errorMessage = "Invalid data provided. Please check your inputs.";
          } else if (error.response.status === 500) {
            errorMessage = "Server error occurred. Please try again later.";
          }
        } else if (error.request) {
          // Request was made but no response received
          errorMessage =
            "Unable to connect to the server. Please check your internet connection.";
        }

        toast({
          title: errorMessage.includes("No students found")
            ? "No Data Available"
            : "Failed to Generate PDF",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setDownloadLoading(false);
        setIsGenerateDialogOpen(false);
      }
    }
  };

  const handleOpenGenerateDialog = () => {
    // Reset form when opening dialog
    setSelectedDate("");
    setPreparerName(null);
    setIsGenerateDialogOpen(true);
  };

  const columns = [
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
            // Pass document ID instead of file_path
            await downloadStudentDocument(row.original.id);
            toast({
              title: "Success",
              description: "Document downloaded successfully.",
              variant: "default",
            });
          } catch (error) {
            toast({
              title: "Error",
              description: "Failed to download document.",
              variant: "destructive",
            });
          } finally {
            setDownloadLoading(null);
          }
        };

        const handleDelete = async () => {
          if (
            window.confirm("Are you sure you want to delete this document?")
          ) {
            try {
              setDeleteLoading(row.original.id);
              await deleteStudentDocument(row.original.id);
              toast({
                title: "Success",
                description: "Document deleted successfully.",
                variant: "default",
              });

              // Auto-refetch documents after successful deletion
              await handleRefresh();
            } catch (error) {
              toast({
                title: "Error",
                description: "Failed to delete document.",
                variant: "destructive",
              });
            } finally {
              setDeleteLoading(null);
            }
          }
        };

        return (
          <div className="flex space-x-2">
            <Button
              size="icon"
              onClick={() => handleViewDocument(row.original.id)}
              disabled={viewLoading === row.original.id}
            >
              {viewLoading === row.original.id ? (
                <Spinner size={16} className="mx-auto" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </Button>
            <Button
              size="icon"
              onClick={handleDownload}
              disabled={downloadLoading === row.original.id}
            >
              {downloadLoading === row.original.id ? (
                <Spinner size={16} className="mx-auto" />
              ) : (
                <Download className="h-4 w-4" />
              )}
            </Button>
            <Button
              size="icon"
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteLoading === row.original.id}
            >
              {deleteLoading === row.original.id ? (
                <Spinner size={16} className="mx-auto" />
              ) : (
                <Trash className="h-4 w-4" />
              )}
            </Button>
          </div>
        );
      },
    },
  ];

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
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="w-full">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-col space-y-4 lg:flex-row lg:justify-between md:space-y-0">
                <div className="grid gap-2">
                  <CardTitle>Documents</CardTitle>
                  <CardDescription className="hidden md:block">
                    Manage and download student documents
                  </CardDescription>
                </div>
                <div className="flex flex-col space-y-2 sm:flex-row sm:space-x-2 sm:space-y-0">
                  <Dialog
                    open={isGenerateDialogOpen}
                    onOpenChange={setIsGenerateDialogOpen}
                  >
                    <DialogTrigger asChild>
                      <Button className="w-full sm:w-auto">
                        Generate Monthly Report
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Generate Monthly Report</DialogTitle>
                        <p className="text-sm text-muted-foreground">
                          Select a month and year, then choose an instructor to
                          generate the monthly report.
                        </p>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 items-center gap-4">
                          <Label htmlFor="month" className="col-span-1">
                            Month & Year <span className="text-red-500">*</span>
                          </Label>
                          <div className="col-span-3 pr-10 justify-between flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:ring-offset-zinc-950 dark:placeholder:text-zinc-400 dark:focus-visible:ring-zinc-300">
                            <input
                              id="month"
                              type="month"
                              value={selectedDate}
                              onChange={(e) => setSelectedDate(e.target.value)}
                              className="w-full bg-transparent border-none focus:outline-none"
                              required
                            />
                          </div>
                        </div>
                        <div className="w-full items-center gap-4">
                          <Label htmlFor="preparerName" className="col-span-1">
                            Preparer Name{" "}
                            <span className="text-red-500">*</span>
                          </Label>
                          <Select
                            className="w-full"
                            value={preparerName || ""}
                            onValueChange={(value) => {
                              setPreparerName(value);
                            }}
                            required
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select an Instructor" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {instructors.map((instructor) => (
                                  <SelectItem
                                    key={instructor.id}
                                    value={instructor.id}
                                  >
                                    {instructor.name}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          <p>
                            * Required fields. The report will include all
                            students for the selected instructor during the
                            specified month.
                          </p>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          type="button"
                          className="bg-gray-700 text-white"
                          onClick={handleGenerateReport}
                          disabled={
                            downloadLoading || !selectedDate || !preparerName
                          }
                        >
                          {downloadLoading ? (
                            <>
                              <Spinner size={16} className="mr-2" />
                              Generating...
                            </>
                          ) : (
                            "Generate PDF"
                          )}
                        </Button>
                        <DialogClose asChild>
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={downloadLoading}
                          >
                            Close
                          </Button>
                        </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="destructive"
                    onClick={() => setIsPurgeModalOpen(true)}
                    className="w-full sm:w-auto"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Purge Documents
                  </Button>
                  <Modal
                    isOpen={isPurgeModalOpen}
                    onClose={() => setIsPurgeModalOpen(false)}
                  >
                    <ModalContent>
                      <ModalHeader>
                        <h2 className="text-lg font-semibold">
                          Purge Documents
                        </h2>
                      </ModalHeader>
                      <ModalBody>
                        <p className="text-sm text-gray-500">
                          Select a date range to purge documents. This action
                          cannot be undone.
                        </p>
                        <div className="mt-4">
                          <Label htmlFor="dateRange">Date Range</Label>
                          <DateRangePicker
                            className="w-full mt-1"
                            value={purgeDateRange}
                            onChange={setPurgeDateRange}
                          />
                        </div>
                      </ModalBody>
                      <ModalFooter>
                        <Button
                          variant="secondary"
                          onClick={() => setIsPurgeModalOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={handlePurgeDocuments}
                        >
                          Purge Documents
                        </Button>
                      </ModalFooter>
                    </ModalContent>
                  </Modal>
                </div>
              </CardHeader>
              <CardContent>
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
                  <EmptyState
                    onRefresh={handleRefresh}
                    onGenerateReport={handleOpenGenerateDialog}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Documents;
