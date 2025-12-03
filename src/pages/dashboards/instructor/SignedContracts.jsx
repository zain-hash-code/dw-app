import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Download, RefreshCw } from "lucide-react";

import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
import DataTable from "@/components/custom/dashboard/admin/DataTable";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchSignedContracts,
  downloadContract,
  syncContract,
} from "@/services/instructor/signedContractsService";
import Spinner from "@/components/ui/spinner";

export function SignedContracts() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [fullData, setFullData] = useState([]);
  const navigate = useNavigate();
  const [downloadingId, setDownloadingId] = useState(null);
  const [syncingId, setSyncingId] = useState(null);

  useEffect(() => {
    const getSignedContracts = async () => {
      try {
        setLoading(true);
        const result = await fetchSignedContracts();
        
        // Django API returns object with 'signed' and 'unsigned' arrays
        // Only show signed contracts on this page
        let contractsData = [];
        if (result && typeof result === 'object') {
          if (result.signed && Array.isArray(result.signed)) {
            contractsData = result.signed;
          } else if (result.results && Array.isArray(result.results)) {
            // Fallback: if results array exists, filter for signed contracts
            contractsData = result.results.filter(contract => 
              contract.signed_at !== null && contract.signed_at !== undefined
            );
          } else if (Array.isArray(result)) {
            // Fallback: if it's an array, filter for signed contracts
            contractsData = result.filter(contract => 
              contract.signed_at !== null && contract.signed_at !== undefined
            );
          }
        } else if (Array.isArray(result)) {
          // Filter for signed contracts only
          contractsData = result.filter(contract => 
            contract.signed_at !== null && contract.signed_at !== undefined
          );
        }
        
        setFullData(contractsData);
        setData(contractsData);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch contracts", error);
        toast({
          title: "Failed to fetch contracts",
          description: error.response?.data?.detail || error.message,
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    getSignedContracts();
  }, [toast]);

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
      // downloadContract will auto-sync if file_path is empty
      const response = await downloadContract(contractId);

      // Django returns a presigned URL
      if (response.download_url) {
        window.open(response.download_url, "_blank");
        toast({
          title: "Success",
          description: "Contract opened in new tab.",
        });
        return;
      }

      // Fallback: if we get a URL property
      if (response.url) {
        window.open(response.url, "_blank");
        toast({
          title: "Success",
          description: "Contract opened in new tab.",
        });
        return;
      }

      toast({
        title: "Error",
        description: "No download URL available.",
        variant: "destructive",
      });
    } catch (error) {
      console.error("Error downloading contract:", error);
      const errorMessage = error.message || 
                          error.response?.data?.error || 
                          error.response?.data?.detail ||
                          "Failed to download contract.";
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSync = async (contractId) => {
    try {
      setSyncingId(contractId);
      const response = await syncContract(contractId);
      
      toast({
        title: "Sync completed",
        description: "Contract has been synced successfully.",
      });
      
      // Refresh the contracts list to show updated data
      const result = await fetchSignedContracts();
      
      // Only show signed contracts
      let contractsData = [];
      if (result && typeof result === 'object') {
        if (result.signed && Array.isArray(result.signed)) {
          contractsData = result.signed;
        } else if (result.results && Array.isArray(result.results)) {
          contractsData = result.results.filter(contract => 
            contract.signed_at !== null && contract.signed_at !== undefined
          );
        } else if (Array.isArray(result)) {
          contractsData = result.filter(contract => 
            contract.signed_at !== null && contract.signed_at !== undefined
          );
        }
      } else if (Array.isArray(result)) {
        contractsData = result.filter(contract => 
          contract.signed_at !== null && contract.signed_at !== undefined
        );
      }
      
      setFullData(contractsData);
      setData(contractsData);
    } catch (error) {
      console.error("Error syncing contract:", error);
      const errorMessage = error.message || 
                          error.response?.data?.error || 
                          error.response?.data?.detail ||
                          "Failed to sync contract from DocuSeal.";
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setSyncingId(null);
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
            navigate(`/instructor/students/view/${row.original.student?.id}`)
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
        const signedAt = row.original.signed_at || row.original.created_at || row.original.created;
        if (!signedAt) return "N/A";
        
        return new Date(signedAt).toLocaleString("en-US", {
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
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDownload(row.original.id)}
            disabled={downloadingId === row.original.id || syncingId === row.original.id}
            title="Download Contract"
            className="h-8 px-2 text-xs md:h-auto md:px-3 md:py-2 md:text-sm"
          >
            {downloadingId === row.original.id ? (
              <Spinner className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
            ) : (
              <Download className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
            )}
            <span className="hidden sm:inline">Download</span>
            <span className="sm:hidden">DL</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSync(row.original.id)}
            disabled={syncingId === row.original.id || downloadingId === row.original.id}
            title="Sync from DocuSeal"
            className="h-8 px-2 text-xs md:h-auto md:px-3 md:py-2 md:text-sm"
          >
            {syncingId === row.original.id ? (
              <Spinner className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
            ) : (
              <RefreshCw className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
            )}
            <span className="hidden sm:inline">Sync</span>
            <span className="sm:hidden">S</span>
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
