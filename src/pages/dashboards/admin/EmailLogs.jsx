import { Link } from "react-router-dom";
import { BadgePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import DataTable from "@/components/custom/dashboard/admin/DataTable";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import {
  fetchEmailLogs,
  deleteEmailLog,
} from "@/services/admin/emailLogsService";
import { Badge } from "@/components/ui/badge";
export function EmailLogs() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [fullData, setFullData] = useState([]);
  useEffect(() => {
    const getEmailLogs = async () => {
      try {
        setLoading(true);
        const result = await fetchEmailLogs();
        console.log(result);
        setFullData(result);
        const emailLogsData = result.map((item) => ({
          id: item.id,
          recipient: item.recipient, // Match field name
          message_id: item.message_id, // Match field name
          purpose: item.purpose, // Match field name
          status: item.status, // Match field name
          error: item.error, // Match field name
          created_at: item.created_at, // Match field name
          // Add any other necessary fields
        }));
        setData(emailLogsData);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch email logs", error);
        toast({
          title: "Failed to fetch email logs",
          status: "error",
        });
      }
    };

    getEmailLogs();
  }, []);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    const searchTerm = e.target.value.toLowerCase();
    const filtered = fullData.filter(
      (emailLog) =>
        emailLog.recipient.toLowerCase().includes(searchTerm) ||
        emailLog.purpose.toLowerCase().includes(searchTerm)
    );
    setData(filtered);
  };

  const handleDelete = async (emailLogId) => {
    if (window.confirm("Are you sure you want to delete this email log?")) {
      try {
        await deleteEmailLog(emailLogId);
        window.alert("Email log deleted successfully");
        const updatedData = data.filter(
          (emailLog) => emailLog.id !== emailLogId
        );
        setData(updatedData);
        toast({
          title: "Email log deleted successfully",
          description: "Email log deleted successfully.",
        });
        window.location.reload();
      } catch (error) {
        console.error("Failed to delete email log", error);
        window.alert("Failed to delete email log");
      }
    }
  };

  const columns = [
    {
      accessorKey: "recipient",
      header: "Recipient",
    },

    {
      accessorKey: "purpose",
      header: "Purpose",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <Badge variant={status === 1 ? "success" : "destructive"}>
            {status === 1 ? "Success" : "Failed"}
          </Badge>
        );
      },
    },
    {
      accessorKey: "created_at",
      header: "Created At",
      cell: ({ row }) => {
        const createdAt = row.original.created_at;
        return <span>{new Date(createdAt).toLocaleString()}</span>;
      },
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleDeleteClick = () => handleDelete(row.original.id);
        return (
          <div className="flex space-x-2">
            <Button variant="destructive" onClick={handleDeleteClick}>
              Delete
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
              <CardHeader className="flex flex-row justify-between items-center">
                <div className="grid gap-2">
                  <CardTitle>Email Logs</CardTitle>
                  <CardDescription>Manage email logs</CardDescription>
                </div>
                <div className="flex items-center gap-x-2">
                  <Input
                    placeholder="Search by recipient or purpose"
                    value={search}
                    onChange={handleSearchChange}
                    className="w-72"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/verifications/`}
                  data={data}
                  columns={columns}
                  loading={loading}
                  filterColumn="recipient" // Updated filter column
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

export default EmailLogs;
