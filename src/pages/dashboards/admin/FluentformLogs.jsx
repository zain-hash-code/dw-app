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
import { ChevronDown } from "lucide-react";

import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import DataTable from "@/components/custom/dashboard/admin/DataTable";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { fetchFluentformLogs } from "@/services/admin/fluentformLogService";

export function FluentformLogs() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [fullData, setFullData] = useState([]);
  const navigate = useNavigate();
  const [openItems, setOpenItems] = useState({});

  useEffect(() => {
    const getFluentformLogs = async () => {
      try {
        setLoading(true);
        const result = await fetchFluentformLogs();
        setFullData(result);
        setData(result);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch logs", error);
        toast({
          title: "Failed to fetch logs",
          description: error.message,
          variant: "destructive"
        });
      }
    };

    getFluentformLogs();
  }, []);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    const searchTerm = e.target.value.toLowerCase();
    const filtered = fullData.filter((log) =>
      log.name.toLowerCase().includes(searchTerm)
    );
    setData(filtered);
  };

  const getStatusBadgeVariant = (status) => {
    switch (status?.toLowerCase()) {
      case 'success':
        return 'default';
      case 'error':
        return 'destructive';
      case 'pending':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const toggleAccordion = (id) => {
    setOpenItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const columns = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => {
        const log = row.original;
        const isOpen = openItems[log.id] || false;

        return (
          <div className="w-full rounded-lg">
            <div
              className="p-4 flex items-center justify-between"
              onClick={() => toggleAccordion(log.id)}
            >
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                  {log.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{log.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {new Date(log.created_at).toLocaleString("en-US", {
                      month: "2-digit",
                      day: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true
                    })}
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`w-5 h-5 transition-transform duration-200 ${
                  isOpen ? "transform rotate-180" : ""
                }`}
              />
            </div>
            {isOpen && log.children.map((item) => (
              <div key={item.id} className="px-4 pb-4 pt-2 border-t w-full">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Message</span>
                  <Badge variant={getStatusBadgeVariant(item.status)}>
                    {item.status}
                  </Badge>
                </div>
                <p className="text-sm mb-4">{item.action}</p>
                {item.error && (
                  <div className="mb-4">
                    <span className="text-sm font-medium">Error</span>
                    <p className="text-sm text-destructive mt-1">{item.error}</p>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    Created at: {new Date(item.created_at).toLocaleString()}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/admin/fluentform-logs/${item.id}`)}
                  >
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        );
      },
    }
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
                  <CardTitle>FluentForm Logs</CardTitle>
                  <CardDescription>View FluentForm Logs</CardDescription>
                </div>
                <div className="w-72">
                  <Input
                    placeholder="Search logs..."
                    value={search}
                    onChange={handleSearchChange}
                    className="max-w-sm"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/admin/fluentform-logs`}
                  data={data}
                  columns={columns}
                  loading={loading}
                  filterColumn="name"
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

export default FluentformLogs;
