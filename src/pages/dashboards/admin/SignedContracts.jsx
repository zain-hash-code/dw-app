import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Download } from "lucide-react";

import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import DataTable from "@/components/custom/dashboard/admin/DataTable";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchSignedContracts,
  downloadContract,
  deleteContract,
} from "@/services/admin/signedContractsService";
import Spinner from "@/components/ui/spinner";

export function SignedContracts() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [fullData, setFullData] = useState([]);
  const navigate = useNavigate();
  const [downloadingId, setDownloadingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const getSignedContracts = async () => {
      try {
        setLoading(true);
        const result = await fetchSignedContracts();
        setFullData(result);
        setData(result);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch contracts", error);
        toast({
          title: "Failed to fetch contracts",
          description: error.message,
          variant: "destructive",
        });
      }
    };

    getSignedContracts();
  }, []);

  useEffect(() => {
    if (search) {
      const searchTerm = search.toLowerCase();
      const filtered = fullData.filter((contract) => {
        const studentName = `${contract.student?.first_name} ${
          contract.student?.middle_name || ""
        } ${contract.student?.last_name}`.toLowerCase();
        return studentName.includes(searchTerm);
      });
      setData(filtered);
    } else {
      setData(fullData);
    }
  }, [search, fullData]);

  const handleDelete = async (contractId) => {
    try {
      await deleteContract(contractId);
      setData(data.filter((contract) => contract.id !== contractId));
      toast({
        title: "Success",
        description: "Contract deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting contract:", error);
      toast({
        title: "Error",
        description: "Failed to delete contract. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const getStatusBadgeVariant = (status) => {
    switch (status?.toLowerCase()) {
      case "signed":
        return "default";
      case "pending":
        return "secondary";
      case "expired":
        return "destructive";
      default:
        return "outline";
    }
  };

  const handleDownload = async (contractId) => {
    try {
      setDownloadingId(contractId);
      const response = await downloadContract(contractId);

      // If we get a URL back from the API, open in new tab
      if (response.url) {
        window.open(response.url, "_blank");
        return;
      }

      // Otherwise handle as blob download
      const blob = new Blob([response], { type: response.type });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `contract_${contractId}.pdf`);
      link.setAttribute("target", "_blank");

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

  const columns = [
    {
      accessorKey: "student_name",
      header: "Student Name",
      cell: ({ row }) => (
        <Button
          variant="link"
          className="p-0 h-auto font-normal text-blue"
          onClick={() =>
            navigate(`/admin/students/view/${row.original.student_id}`)
          }
        >
          <span className="text-blue">
            {" "}
            {row.original.student?.first_name}{" "}
            {row.original.student?.middle_name}{" "}
            {row.original.student?.last_name}{" "}
          </span>
          <ArrowUpRight className="h-4 w-4 inline-block ml-1" />
        </Button>
      ),
    },

    {
      accessorKey: "signed_date",
      header: "Signed Date",
      cell: ({ row }) => {
        return new Date(row.original.created_at).toLocaleString("en-US", {
          month: "2-digit",
          day: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });
      },
    },
    // {
    //   accessorKey: "status",
    //   header: "Status",
    //   cell: ({ row }) => (
    //     <Badge variant={getStatusBadgeVariant(row.original.status)}>
    //       {row.original.status}
    //     </Badge>
    //   )
    // },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDownload(row.original.id)}
            disabled={downloadingId === row.original.id}
          >
            {downloadingId === row.original.id ? (
              <Spinner className="mr-2 h-4 w-4" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Download
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="ml-2"
            onClick={async () => {
              try {
                if (confirm("Are you sure you want to delete this contract?")) {
                  setDeletingId(row.original.id);
                  await deleteContract(row.original.id);
                  setData(
                    data.filter((contract) => contract.id !== row.original.id)
                  );
                  toast({
                    title: "Success",
                    description: "Contract deleted successfully",
                  });
                }
              } catch (error) {
                toast({
                  title: "Error",
                  description: error.message || "An unexpected error occurred",
                  variant: "destructive",
                });
              } finally {
                setDeletingId(null);
              }
            }}
            disabled={deletingId === row.original.id}
          >
            {deletingId === row.original.id ? (
              <Spinner className="mr-2 h-4 w-4" />
            ) : (
              <span className="text-red-500">Delete</span>
            )}
          </Button>
        </>
      ),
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
              <CardHeader className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
                <div className="grid gap-2">
                  <CardTitle>Signed Contracts</CardTitle>
                  <CardDescription>View all signed contracts</CardDescription>
                </div>
                <div className="flex w-full lg:w-auto">
                  <Input
                    placeholder="Search by student name..."
                    value={search}
                    onChange={handleSearchChange}
                    className="w-full lg:w-72"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/admin/signed-contracts`}
                  data={data}
                  columns={columns}
                  loading={loading}
                  filterColumn="student_name"
                  showFilter={false}
                />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

export default SignedContracts;
