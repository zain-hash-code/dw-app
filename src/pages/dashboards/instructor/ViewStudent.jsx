import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Eye, Download } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
import { useToast } from "@/components/ui/use-toast";
import { fetchStudent } from "@/services/instructor/studentService";
import { fetchStudentContracts, downloadContract } from "@/services/instructor/signedContractsService";
import { fetchDocumentsForStudent, fetchDocumentUrl, downloadStudentDocument } from "@/services/instructor/documentService";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Spinner from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import DataTable from "@/components/custom/dashboard/instructor/DataTable";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export function ViewStudent() {
  const { id } = useParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState(null);
  const [error, setError] = useState(null);
  const [data, setData] = useState([]);
  const [oneOnOneData, setOneOnOneData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [contractData, setContractData] = useState([]);
  const [documentsData, setDocumentsData] = useState([]);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchStudent(id);
        setStudent(data);
        
        // Django API structure - these fields may not exist yet
        const drivingSessionsData = data.driving_sessions?.map((session) => ({
          id: session.id,
          session_date: session.session_date,
          session_start_time: session.session_start_time,
          instructor: session.instructor?.name || session.instructor_email || 'N/A',
        })) || [];
        setData(drivingSessionsData);
        
        const oneOnOneSessionsData = data.one_on_one_sessions?.map(
          (session) => ({
            id: session.id,
            session_date: session.session_date,
            session_start_time: session.session_start_time,
            session_end_time: session.session_end_time,
            instructor: session.instructor?.name || session.instructor_email || 'N/A',
          })
        ) || [];
        setOneOnOneData(oneOnOneSessionsData);

        const revenueData = data.revenue?.map((revenue) => ({
          id: revenue.id,
          date_added: revenue.date_added,
          amount: revenue.amount,
          method: revenue.method,
          notes: revenue.notes,
        })) || [];
        setRevenueData(revenueData);

        // Fetch contracts separately using the contracts API
        try {
          const contracts = await fetchStudentContracts(id);
          console.log('📋 Contracts received:', contracts);
          const contractdata = contracts.map((contract) => ({
            id: contract.id,
            created_at: contract.created ? format(new Date(contract.created), 'MMM dd, yyyy') : 'N/A',
            signed_at: contract.signed_at ? format(new Date(contract.signed_at), 'MMM dd, yyyy') : 'N/A',
            contract_type: contract.contract_type || 'standard',
            signer_email: contract.signer_email,
            file_path: contract.file_path,
          }));
          setContractData(contractdata);
        } catch (contractError) {
          console.error("Error fetching contracts:", contractError);
          // Don't fail the whole page if contracts fail to load
          setContractData([]);
        }

        // Fetch documents separately using the documents API
        try {
          const documents = await fetchDocumentsForStudent(id);
          console.log('📄 Documents received:', documents);
          const documentsdata = documents.map((document) => ({
            id: document.id,
            created_at: document.created ? format(new Date(document.created), 'MMM dd, yyyy') : 'N/A',
            doc_type: document.doc_type,
            doc_type_display: document.doc_type_display || document.doc_type,
            file_path: document.file_path,
          }));
          setDocumentsData(documentsdata);
        } catch (documentsError) {
          console.error("Error fetching documents:", documentsError);
          // Don't fail the whole page if documents fail to load
          setDocumentsData([]);
        }
      } catch (error) {
        console.log(error);
        setError("Failed to fetch student details.");
        toast({
          title: "Error",
          description: "Failed to fetch student details.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, toast]);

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

  const revenueColumns = [
    {
      accessorKey: "date_added",
      header: "Date Added",
    },
    {
      accessorKey: "amount",
      header: "Amount",
    },
    {
      accessorKey: "method",
      header: "Method",
    },
    {
      accessorKey: "notes",
      header: "Notes",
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
      accessorKey: "instructor",
      header: "Instructor",
    },
  ];

  const oneOnOneColumns = [
    {
      accessorKey: "session_date",
      header: "Session Date",
    },
    {
      accessorKey: "session_start_time",
      header: "Session Start Time",
    },
    {
      accessorKey: "session_end_time",
      header: "Session End Time",
    },
    {
      accessorKey: "instructor",
      header: "Instructor",
    },
  ];

  // Contract columns (keep existing)
  const contractColumns = [
    {
      accessorKey: "created_at", 
      header: "Date Created",
    },
    {
      accessorKey: "signed_at", 
      header: "Date Signed",
    },
    {
      accessorKey: "contract_type", 
      header: "Contract Type",
    },
    {
      accessorKey: "signer_email", 
      header: "Signer Email",
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleDownload = async () => {
          try {
            setDownloadingId(row.original.id);
            const response = await downloadContract(row.original.id);
            
            // Open the presigned URL in a new tab
            if (response.download_url) {
              window.open(response.download_url, '_blank');
            } else {
              throw new Error('No download URL received');
            }

          } catch (error) {
            console.error("Error downloading contract:", error);
            toast({
              title: "Error", 
              description: error.message || "Failed to download contract. Please try again.",
              variant: "destructive",
            });
          } finally {
            setDownloadingId(null);
          }
        };

        return (
          <Button 
            variant="outline"
            size="sm"
            onClick={handleDownload}
            disabled={downloadingId === row.original.id}
          >
            {downloadingId === row.original.id ? (
              <Spinner className="mr-2 h-4 w-4" />
            ) : null}
            Download
          </Button>
        );
      },
    },
  ];

  // Document columns (new)
  const documentColumns = [
    {
      accessorKey: "file_name", 
      header: "Document Name",
      cell: ({ row }) => {
        // Use the document type display name instead of filename
        return row.original.doc_type_display || row.original.doc_type || 'N/A';
      },
    },
    {
      accessorKey: "doc_type_display", 
      header: "Document Type",
    },
    {
      accessorKey: "student_name", 
      header: "Student Name",
      cell: ({ row }) => {
        return `${student?.first_name || ''} ${student?.last_name || ''}`.trim() || 'N/A';
      },
    },
    {
      accessorKey: "created_at", 
      header: "Generated At",
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleView = async () => {
          try {
            const response = await fetchDocumentUrl(row.original.id);
            if (response.download_url) {
              window.open(response.download_url, '_blank');
            } else {
              throw new Error('No download URL received');
            }
          } catch (error) {
            console.error("Error viewing document:", error);
            toast({
              title: "Error", 
              description: error.message || "Failed to view document. Please try again.",
              variant: "destructive",
            });
          }
        };

        const handleDownload = async () => {
          try {
            setDownloadingId(row.original.id);
            console.log('📥 Downloading document:', row.original.id);
            await downloadStudentDocument(row.original.id);
            toast({
              title: "Success",
              description: "Document download started.",
            });
          } catch (error) {
            console.error("Error downloading document:", error);
            toast({
              title: "Error", 
              description: error.response?.data?.detail || error.message || "Failed to download document. Please try again.",
              variant: "destructive",
            });
          } finally {
            setDownloadingId(null);
          }
        };

        return (
          <div className="flex flex-col gap-2 w-full md:flex-row md:w-auto md:space-x-2 md:gap-0">
            <Button
              variant="secondary"
              onClick={handleView}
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
              disabled={downloadingId === row.original.id}
            >
              {downloadingId === row.original.id ? (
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

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="w-full">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Student Profile</CardTitle>
                  <CardDescription>View student details</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="first_name">First Name</Label>
                    <Input
                      type="text"
                      id="first_name"
                      value={student.first_name}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input
                      type="text"
                      id="last_name"
                      value={student.last_name}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      type="email"
                      id="email"
                      value={student.email}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      type="text"
                      id="phone"
                      value={student.phone}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="date_of_birth">Date of Birth</Label>
                    <Input
                      type="text"
                      id="date_of_birth"
                      value={student.date_of_birth}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="certificate_number">
                      Certificate Number
                    </Label>
                    <Input
                      type="text"
                      id="certificate_number"
                      value={student.certificate_number || 'N/A'}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Input
                      type="text"
                      id="status"
                      value={student.status_display || student.status || 'N/A'}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="instructor">Instructor</Label>
                    <Input
                      type="text"
                      id="instructor"
                      value={student.instructor_email || 'N/A'}
                      disabled
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="w-full mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-row justify-between items-center">
                <div className="grid gap-2">
                  <CardTitle>Behind the Wheel (BTW) Sessions</CardTitle>
                  <CardDescription>
                    View behind the wheel sessions involving the student
                  </CardDescription>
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
              <CardHeader className="flex flex-row justify-between items-center">
                <div className="grid gap-2">
                  <CardTitle>One-on-One Sessions</CardTitle>
                  <CardDescription>
                    View one-on-one sessions involving the student
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/verifications/`}
                  columns={oneOnOneColumns}
                  data={oneOnOneData}
                  loading={loading}
                  filterColumn="session_date"
                  showFilter={true}
                />
              </CardContent>
            </Card>
          </div>

          <div className="w-full mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-row justify-between items-center">
                <div className="grid gap-2">
                  <CardTitle>Previous Payments</CardTitle>
                  <CardDescription>
                    Following are the payments made by the student
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/verifications/`}
                  columns={revenueColumns}
                  data={revenueData}
                  loading={loading}
                  filterColumn="session_date"
                  showFilter={true}
                />
              </CardContent>
            </Card>
          </div>

          <div className="w-full mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-row justify-between items-center">
                <div className="grid gap-2">
                  <CardTitle>Signed Contracts</CardTitle>
                  <CardDescription>
                    Signed contracts for this student
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/`}
                  columns={contractColumns}
                  data={contractData}
                  loading={loading}
                  filterColumn="created_at"
                  showFilter={true}
                />
              </CardContent>
            </Card>
          </div>

          <div className="w-full mt-4">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-row justify-between items-center">
                <div className="grid gap-2">
                  <CardTitle>Documents</CardTitle>
                  <CardDescription>
                    Generated documents for this student
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/`}
                  columns={documentColumns}
                  data={documentsData}
                  loading={loading}
                  filterColumn="doc_type_display"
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

export default ViewStudent;
