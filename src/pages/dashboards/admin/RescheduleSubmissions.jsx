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
import { fetchRescheduleSubmissions } from "@/services/admin/rescheduleSubmission";
import Spinner from "@/components/ui/spinner";

export function RescheduleSubmissions() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [fullData, setFullData] = useState([]);
  const navigate = useNavigate();
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    const getRescheduleSubmissions = async () => {
      try {
        setLoading(true);
        const result = await fetchRescheduleSubmissions();
        setFullData(result.data);
        setData(result.data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch reschedule submissions", error);
        toast({
          title: "Failed to fetch reschedule submissions",
          description: error.message,
          variant: "destructive",
        });
      }
    };

    getRescheduleSubmissions();
  }, []);

  useEffect(() => {
    if (search) {
      const searchTerm = search.toLowerCase();
      const filtered = fullData.filter((submission) => {
        const fullName =
          `${submission.first_name} ${submission.last_name}`.toLowerCase();
        return fullName.includes(searchTerm);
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
      accessorKey: "full_name",
      header: "Student Name",
      cell: ({ row }) => (
        <div>
          {row.original.first_name} {row.original.last_name}
        </div>
      ),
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
      accessorKey: "session_date",
      header: "Session Date",
      cell: ({ row }) => (
        <div>{new Date(row.original.session_date).toLocaleDateString()}</div>
      ),
    },
    {
      accessorKey: "package_name",
      header: "Package",
      cell: ({ row }) => (
        <div>
          <Badge variant="outline">{row.original?.package_name || "N/A"}</Badge>
        </div>
      ),
    },
    {
      accessorKey: "session_start_time",
      header: "Session Time",
      cell: ({ row }) => (
        <div>
          {row.original.session_start_time} - {row.original.session_end_time}
        </div>
      ),
    },
    {
      accessorKey: "payment_status",
      header: "Payment Status",
      cell: ({ row }) => {
        if (!row.original.requires_payment) {
          return <Badge variant="outline">N/A</Badge>;
        }
        return (
          <Badge
            variant={row.original.is_payment_completed ? "success" : "warning"}
          >
            {row.original.is_payment_completed ? "Completed" : "Pending"}
          </Badge>
        );
      },
    },
    {
      accessorKey: "created_at",
      header: "Submitted On",
      cell: ({ row }) => (
        <div>
          {new Date(row.original.created_at).toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })}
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
                  <CardTitle>Reschedule Submissions</CardTitle>
                  <CardDescription>
                    View all reschedule form submissions
                  </CardDescription>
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
                  data={data}
                  columns={columns}
                  loading={loading}
                  filterColumn="full_name"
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

export default RescheduleSubmissions;
