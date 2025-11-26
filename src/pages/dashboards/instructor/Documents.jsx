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
import { AlertCircle, Download, Eye, Upload } from "lucide-react";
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
  uploadDocument,
} from "@/services/instructor/documentService";
import { fetchStudents } from "@/services/instructor/studentService";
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
  
  // Upload states
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [uploadForm, setUploadForm] = useState({
    student_id: "",
    doc_type: "",
    file: null,
  });
  const [uploading, setUploading] = useState(false);

  const documentTypeMapping = {
    1: "DTS-14",
    2: "Final Road Test",
    3: "Monthly Report",
    4: "One-on-One Session Report",
  };

  useEffect(() => {
    const getDocuments = async () => {
      try {
        setLoading(true);
        const result = await fetchStudentDocuments();
        setInstructors(result.instructors || []);
        
        // Django API structure
        const documentsData = result.documents.map((item) => ({
          id: item.id,
          document_name: item.doc_type_display || item.doc_type || "Document",
          document_type: item.doc_type_display || item.doc_type || "Unknown",
          student_name: item.student_name || 
            (item.student ? `${item.student.first_name} ${item.student.last_name}` : "N/A"),
          student_id: item.student_id || item.student?.id,
          file_path: item.file_path,
          generated_at: item.created ? format(new Date(item.created), "PPPpp") : "N/A",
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

    getDocuments();

    if (currentInstructor?.id) {
      setPreparerName(currentInstructor.id);
    }
  }, [toast, currentInstructor]);

  const loadStudents = async () => {
    try {
      const response = await fetchStudents({ page_size: 1000 });
      setStudents(response.data || []);
    } catch (error) {
      console.error("Error loading students:", error);
    }
  };

  const handleUploadDocument = async () => {
    if (!uploadForm.student_id || !uploadForm.doc_type || !uploadForm.file) {
      toast({
        title: "Validation Error",
        description: "Please fill all fields and select a file",
        variant: "destructive",
      });
      return;
    }

    try {
      setUploading(true);
      await uploadDocument(
        uploadForm.student_id,
        uploadForm.doc_type,
        uploadForm.file
      );
      
      toast({
        title: "Success",
        description: "Document uploaded successfully",
      });
      
      // Reset form and close dialog
      setUploadForm({ student_id: "", doc_type: "", file: null });
      setUploadDialogOpen(false);
      
      // Reload documents
      const result = await fetchStudentDocuments();
      const documentsData = result.documents.map((item) => ({
        id: item.id,
        document_name: item.doc_type_display || item.doc_type || "Document",
        document_type: item.doc_type_display || item.doc_type || "Unknown",
        student_name: item.student_name || 
          (item.student ? `${item.student.first_name} ${item.student.last_name}` : "N/A"),
        student_id: item.student_id || item.student?.id,
        file_path: item.file_path,
        generated_at: item.created ? format(new Date(item.created), "PPPpp") : "N/A",
      }));
      setData(documentsData);
    } catch (error) {
      console.error("Error uploading document:", error);
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to upload document",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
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
            await downloadStudentDocument(row.original.id);
            setDownloadLoading(null);
          } catch (error) {
            toast({
              title: "Error",
              description: "Failed to download document.",
              variant: "destructive",
            });
            setDownloadLoading(null);
          }
        };

        return (
          <div className="flex flex-wrap gap-1 md:flex-nowrap md:space-x-2 md:gap-0">
            <Button
              size="icon"
              onClick={() => handleViewDocument(row.original.id)}
              title="View Document"
              className="h-8 w-8 md:h-10 md:w-10"
            >
              <Eye className="h-3 w-3 md:h-4 md:w-4" />
            </Button>
            <Button 
              size="icon" 
              onClick={handleDownload}
              title="Download Document"
              className="h-8 w-8 md:h-10 md:w-10"
            >
              {downloadLoading === row.original.id ? (
                <Spinner size={16} className="mx-auto md:size-6" />
              ) : (
                <Download className="h-3 w-3 md:h-4 md:w-4" />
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
    
    if (
      window.confirm(
        "Are you sure you want to generate the monthly report?"
      )
    ) {
      try {
        setDownloadLoading(1);
        const response = await generateMonthlyReport(
          month,
          year,
          preparerName,
          selectedInstructor
        );
        console.log("Report Response", response);
        toast({
          title: "Success",
          description: response.message || "Monthly report generated successfully.",
        });
        
        // Django API opens the report in a new tab automatically
        // No need to download as blob
      } catch (error) {
        console.error("Failed to generate report", error);
        const errorMessage = error.response?.data?.error || 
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
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="w-full">
            <Card className="xl:col-span-2">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="md:grid gap-2">
                  <CardTitle>Documents</CardTitle>
                  <CardDescription className="hidden md:block">
                    Manage and download student documents
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Dialog open={uploadDialogOpen} onOpenChange={(open) => {
                    setUploadDialogOpen(open);
                    if (open) loadStudents();
                  }}>
                    <DialogTrigger asChild>
                      <Button variant="outline">
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Document
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Upload Document</DialogTitle>
                        <DialogDescription>
                          Upload a document for a student
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                          <Label htmlFor="student">Student</Label>
                          <Select
                            value={uploadForm.student_id}
                            onValueChange={(value) =>
                              setUploadForm({ ...uploadForm, student_id: value })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a student" />
                            </SelectTrigger>
                            <SelectContent>
                              {students.map((student) => (
                                <SelectItem key={student.id} value={student.id}>
                                  {student.first_name} {student.last_name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="docType">Document Type</Label>
                          <Select
                            value={uploadForm.doc_type}
                            onValueChange={(value) =>
                              setUploadForm({ ...uploadForm, doc_type: value })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select document type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Permit">Permit</SelectItem>
                              <SelectItem value="License">License</SelectItem>
                              <SelectItem value="Insurance">Insurance</SelectItem>
                              <SelectItem value="Registration">Registration</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="file">File (PDF only)</Label>
                          <Input
                            id="file"
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={(e) =>
                              setUploadForm({
                                ...uploadForm,
                                file: e.target.files[0],
                              })
                            }
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          type="button"
                          onClick={handleUploadDocument}
                          disabled={uploading}
                        >
                          {uploading ? (
                            <>
                              <Spinner size={16} className="mr-2" />
                              Uploading...
                            </>
                          ) : (
                            "Upload"
                          )}
                        </Button>
                        <DialogClose asChild>
                          <Button type="button" variant="secondary">
                            Cancel
                          </Button>
                        </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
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
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Documents;
