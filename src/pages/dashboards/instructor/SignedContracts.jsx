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
  const [signedContracts, setSignedContracts] = useState([]);
  const [unsignedContracts, setUnsignedContracts] = useState([]);
  const [activeTab, setActiveTab] = useState("signed");
  const navigate = useNavigate();
  const [downloadingId, setDownloadingId] = useState(null);
  const [syncingId, setSyncingId] = useState(null);

  useEffect(() => {
    const getContracts = async () => {
      try {
        setLoading(true);
        const result = await fetchSignedContracts();
        
        // Django API returns object with 'signed' and 'unsigned' arrays
        let signedData = [];
        let unsignedData = [];
        
        if (result && typeof result === 'object') {
          if (result.signed && Array.isArray(result.signed)) {
            signedData = result.signed;
          }
          if (result.unsigned && Array.isArray(result.unsigned)) {
            unsignedData = result.unsigned;
          }
          
          // Fallback: if results array exists, filter manually
          if (result.results && Array.isArray(result.results)) {
            signedData = result.results.filter(contract => 
              contract.signed_at !== null && contract.signed_at !== undefined
            );
            unsignedData = result.results.filter(contract => 
              contract.signed_at === null || contract.signed_at === undefined
            );
          }
        } else if (Array.isArray(result)) {
          // Fallback: if it's an array, filter manually
          signedData = result.filter(contract => 
            contract.signed_at !== null && contract.signed_at !== undefined
          );
          unsignedData = result.filter(contract => 
            contract.signed_at === null || contract.signed_at === undefined
          );
        }
        
        setSignedContracts(signedData);
        setUnsignedContracts(unsignedData);
        
        // Set initial data based on active tab
        if (activeTab === "signed") {
          setFullData(signedData);
          setData(signedData);
        } else {
          setFullData(unsignedData);
          setData(unsignedData);
        }
        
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

    getContracts();
  }, [toast]);

  // Handle tab change
  useEffect(() => {
    const currentData = activeTab === "signed" ? signedContracts : unsignedContracts;
    setFullData(currentData);
    setData(currentData);
    setSearch(""); // Clear search when switching tabs
  }, [activeTab, signedContracts, unsignedContracts]);

  // Handle search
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
      
      let signedData = [];
      let unsignedData = [];
      
      if (result && typeof result === 'object') {
        if (result.signed && Array.isArray(result.signed)) {
          signedData = result.signed;
        }
        if (result.unsigned && Array.isArray(result.unsigned)) {
          unsignedData = result.unsigned;
        }
        
        if (result.results && Array.isArray(result.results)) {
          signedData = result.results.filter(contract => 
            contract.signed_at !== null && contract.signed_at !== undefined
          );
          unsignedData = result.results.filter(contract => 
            contract.signed_at === null || contract.signed_at === undefined
          );
        }
      } else if (Array.isArray(result)) {
        signedData = result.filter(contract => 
          contract.signed_at !== null && contract.signed_at !== undefined
        );
        unsignedData = result.filter(contract => 
          contract.signed_at === null || contract.signed_at === undefined
        );
      }
      
      setSignedContracts(signedData);
      setUnsignedContracts(unsignedData);
      
      // Update current view
      const currentData = activeTab === "signed" ? signedData : unsignedData;
      setFullData(currentData);
      setData(currentData);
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

  const signedColumns = [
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

  const unsignedColumns = [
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
            {row.original.student?.first_name}{" "}
            {row.original.student?.middle_name}{" "}
            {row.original.student?.last_name}
          </span>
          <ArrowUpRight className="h-4 w-4 inline-block ml-1" />
        </Button>
      ),
    },
    {
      accessorKey: "signer_email",
      header: "Signer Email",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.signer_email || "N/A"}
        </span>
      ),
    },
    {
      accessorKey: "created_date",
      header: "Created Date",
      cell: ({ row }) => {
        const createdAt = row.original.created_at || row.original.created;
        if (!createdAt) return "N/A";
        
        return new Date(createdAt).toLocaleString("en-US", {
          month: "2-digit",
          day: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });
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
              <CardHeader className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
                <div className="grid gap-2">
                  <CardTitle>Contracts</CardTitle>
                  <CardDescription>View signed and unsigned contracts</CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
                  <div className="inline-flex rounded-md shadow-sm" role="group">
                    <Button
                      type="button"
                      variant={activeTab === "signed" ? "default" : "outline"}
                      onClick={() => setActiveTab("signed")}
                      className="rounded-r-none"
                    >
                      Signed ({signedContracts.length})
                    </Button>
                    <Button
                      type="button"
                      variant={activeTab === "unsigned" ? "default" : "outline"}
                      onClick={() => setActiveTab("unsigned")}
                      className="rounded-l-none"
                    >
                      Unsigned ({unsignedContracts.length})
                    </Button>
                  </div>
                  <Input
                    placeholder="Search by student name..."
                    value={search}
                    onChange={handleSearchChange}
                    className="w-full sm:w-72"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/instructor/signed-contracts`}
                  data={data}
                  columns={activeTab === "signed" ? signedColumns : unsignedColumns}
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
