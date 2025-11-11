import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BadgePlus } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Spinner from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import DataTable from "@/components/custom/dashboard/instructor/DataTable";
import { Skeleton } from "@/components/ui/skeleton";
import { downloadContract } from "../../../services/instructor/studentService";
import { Button } from "@/components/ui/button";

export function ViewStudent() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState(null);
  const [error, setError] = useState(null);
  const [data, setData] = useState([]);
  const [oneOnOneData, setOneOnOneData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [contractData, setContractData] = useState([]);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchStudent(id);
        setStudent(data);
        const drivingSessionsData = data.driving_sessions.map((session) => ({
          id: session.id,
          session_date: session.session_date,
          session_start_time: session.session_start_time,
          instructor: session.instructor.name,
        }));
        setData(drivingSessionsData);
        const oneOnOneSessionsData = data.one_on_one_sessions.map(
          (session) => ({
            id: session.id,
            session_date: session.session_date,
            session_start_time: session.session_start_time,
            session_end_time: session.session_end_time,
            instructor: session.instructor.name,
          })
        );

        setOneOnOneData(oneOnOneSessionsData);

        const revenueData = data.revenue.map((revenue) => ({
          id: revenue.id,
          date_added: revenue.date_added,
          amount: revenue.amount,
          method: revenue.method,
          notes: revenue.notes,
        }));
        setRevenueData(revenueData);

        const contractdata = data.signed_contracts?.map((contract) => ({
          id: contract.id,
          created_at: contract.created_at,
          document_path: contract.document_path,
          
        }));
        setContractData(contractdata);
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

  const contractColumns = [
    {
      accessorKey: "created_at", 
      header: "Date Added",
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const handleDownload = async () => {
          try {
            setDownloadingId(row.original.id);
            const response = await downloadContract(row.original.id);
            
            // If we get a URL back from the API, open in new tab
            if (response.url) {
              window.open(response.url, '_blank');
              return;
            }
            
            // Otherwise handle as blob download
            const blob = new Blob([response], { type: response.type });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `contract_${row.original.id}.pdf`);
            link.setAttribute('target', '_blank');
            
            document.body.appendChild(link);
            link.click();
            
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);

          } catch (error) {
            console.error("Error downloading contract:", error);
            toast({
              title: "Error", 
              description: "Failed to download contract. Please try again.",
              variant: "destructive",
            });
          } finally {
            setDownloadingId(null);
          }
        };

        return (
          <Button 
            variant="theme"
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
                    <Label htmlFor="learner_permit_number">
                      Learner Permit Number
                    </Label>
                    <Input
                      type="text"
                      id="learner_permit_number"
                      value={student.learner_permit_number}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="guardian_name">Guardian Name</Label>
                    <Input
                      type="text"
                      id="guardian_name"
                      value={student.guardian_name}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="middle_name">Middle Name</Label>
                    <Input
                      type="text"
                      id="middle_name"
                      value={student.middle_name}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="issue_date">Issue Date</Label>
                    <Input
                      type="text"
                      id="issue_date"
                      value={student.issue_date}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="payment_method">Payment Method</Label>
                    <Input
                      type="text"
                      id="payment_method"
                      value={student.payment_method}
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
                  <CardTitle>Driving Sessions</CardTitle>
                  <CardDescription>
                    View driving sessions involving the student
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
                    Following are the signed contracts made by the student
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
        </main>
      </div>
    </div>
  );
}

export default ViewStudent;
