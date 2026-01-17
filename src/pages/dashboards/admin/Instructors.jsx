import { Link, useNavigate } from "react-router-dom";
import { BadgePlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import DataTable from "@/components/custom/dashboard/admin/DataTable";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchInstructors,
  deleteInstructor,
  enableInstructor,
  disableInstructor,
} from "@/services/admin/instructorService";
import { Button } from "@/components/ui/button";

export function Instructors() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [statusAction, setStatusAction] = useState(null); // 'activate' or 'deactivate'

  useEffect(() => {
    const getInstructors = async () => {
      try {
        setLoading(true);
        const result = await fetchInstructors({ ordering: "-created" });
        console.log("📋 Instructors API response:", result);

        // Django API returns paginated response with results array
        const instructors = result.results || result;

        const instructorsData = instructors.map((item) => ({
          id: item.id,
          name:
            `${item.user?.first_name || ""} ${item.user?.last_name || ""}`.trim() ||
            "N/A",
          email: item.user?.email || "N/A",
          status: item.status || "Active",
          is_active:
            item.user?.is_active !== undefined ? item.user.is_active : true,
          phone_number: item.phone || item.user?.phone || "N/A",
          plate_number: item.plate_number || "N/A",
          license_number: item.license_number || "N/A",
          hourly_rate: item.hourly_rate || "0.00",
          payment_percentage: item.payment_percentage || "0.00",
          payment_type: item.payment_type || "N/A",
          user: item.user,
        }));
        setData(instructorsData);

        console.log("✅ Processed instructors data:", instructorsData);
        setLoading(false);
      } catch (error) {
        console.error("❌ Failed to fetch instructors", error);
        toast({
          title: "Failed to fetch instructors",
          description: error.response?.data?.detail || error.message,
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    getInstructors();
  }, [toast]);

  const handleDelete = async (instructorId) => {
    if (window.confirm("Are you sure you want to delete this instructor?")) {
      try {
        await deleteInstructor(instructorId);
        toast({
          title: "Instructor deleted successfully",
          description: "The instructor has been removed from the system.",
        });
        // Refresh the list
        const result = await fetchInstructors({ ordering: "-created" });
        const instructors = result.results || result;
        const instructorsData = instructors.map((item) => ({
          id: item.id,
          name:
            `${item.user?.first_name || ""} ${item.user?.last_name || ""}`.trim() ||
            "N/A",
          email: item.user?.email || "N/A",
          status: item.status || "Active",
          is_active:
            item.user?.is_active !== undefined ? item.user.is_active : true,
          phone_number: item.phone || item.user?.phone || "N/A",
          plate_number: item.plate_number || "N/A",
          license_number: item.license_number || "N/A",
          hourly_rate: item.hourly_rate || "0.00",
          payment_percentage: item.payment_percentage || "0.00",
          payment_type: item.payment_type || "N/A",
          user: item.user,
        }));
        setData(instructorsData);
      } catch (error) {
        console.error("Failed to delete instructor", error);
        const errorMessage =
          error.response?.data?.error ||
          error.response?.data?.detail ||
          error.message ||
          "Failed to delete instructor";
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    }
  };

  const handleEnable = async (instructorId) => {
    setSelectedInstructor(instructorId);
    setStatusAction("activate");
    setStatusModalOpen(true);
  };

  const handleDisable = async (instructorId) => {
    setSelectedInstructor(instructorId);
    setStatusAction("deactivate");
    setStatusModalOpen(true);
  };

  const confirmStatusChange = async () => {
    try {
      if (statusAction === "activate") {
        await enableInstructor(selectedInstructor);
        toast({
          title: "Instructor activated successfully",
          description: "The instructor has been activated.",
        });
      } else {
        await disableInstructor(selectedInstructor);
        toast({
          title: "Instructor deactivated successfully",
          description: "The instructor has been deactivated.",
        });
      }

      // Refresh the list
      const result = await fetchInstructors({ ordering: "-created" });
      const instructors = result.results || result;
      const instructorsData = instructors.map((item) => ({
        id: item.id,
        name:
          `${item.user?.first_name || ""} ${item.user?.last_name || ""}`.trim() ||
          "N/A",
        email: item.user?.email || "N/A",
        status: item.status || "Active",
        is_active:
          item.user?.is_active !== undefined ? item.user.is_active : true,
        phone_number: item.phone || item.user?.phone || "N/A",
        plate_number: item.plate_number || "N/A",
        license_number: item.license_number || "N/A",
        hourly_rate: item.hourly_rate || "0.00",
        payment_percentage: item.payment_percentage || "0.00",
        payment_type: item.payment_type || "N/A",
        user: item.user,
      }));
      setData(instructorsData);
    } catch (error) {
      console.error(`Failed to ${statusAction} instructor`, error);
      toast({
        title: "Error",
        description:
          error.response?.data?.detail ||
          error.message ||
          `Failed to ${statusAction} instructor`,
        variant: "destructive",
      });
    } finally {
      setStatusModalOpen(false);
      setSelectedInstructor(null);
      setStatusAction(null);
    }
  };

  const columns = [
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "email",
      header: "Email",
      meta: { hideOnMobile: true },
    },
    {
      accessorKey: "phone_number",
      header: "Phone",
    },
    {
      accessorKey: "plate_number",
      header: "Plate Number",
      meta: { hideOnMobile: true },
    },
    {
      accessorKey: "license_number",
      header: "License Number",
      meta: { hideOnMobile: true },
    },
    {
      accessorKey: "status",
      header: "Status",
      meta: { align: "center" },
      cell: ({ row }) => {
        const status = row.original.status;
        const isActive = row.original.is_active;

        // Determine display status
        let displayStatus = "Unknown";
        let variant = "secondary";

        if (status === "Active" && isActive) {
          displayStatus = "Active";
          variant = "default";
        } else if (
          status === "Inactive" ||
          status === "Disabled" ||
          !isActive
        ) {
          displayStatus = "Inactive";
          variant = "secondary";
        } else if (status === "Suspended") {
          displayStatus = "Suspended";
          variant = "destructive";
        }

        return (
          <div className="flex justify-start md:justify-center">
            <Badge variant={variant}>{displayStatus}</Badge>
          </div>
        );
      },
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleEdit = () =>
          navigate(`/admin/instructors/edit/${row.original.id}`);
        const handleView = () =>
          navigate(`/admin/instructors/view/${row.original.id}`);

        const isActive = row.original.is_active;
        const status = row.original.status;
        const instructorId = row.original.id;

        // Determine if instructor is currently active
        const isCurrentlyActive = status === "Active" && isActive;

        const handleStatusToggle = () => {
          if (isCurrentlyActive) {
            handleDisable(instructorId);
          } else {
            handleEnable(instructorId);
          }
        };

        return (
          <div className="flex space-x-2 lg:flex-nowrap flex-wrap">
            <Button size="sm" onClick={handleView}>
              View
            </Button>
            <Button size="sm" variant="outline" onClick={handleEdit}>
              Edit
            </Button>
            <Button
              size="sm"
              variant={isCurrentlyActive ? "destructive" : "default"}
              onClick={handleStatusToggle}
            >
              {isCurrentlyActive ? "Disable" : "Enable"}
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
          <div className="w-full max-w-full overflow-hidden">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Instructors</CardTitle>
                  <CardDescription>
                    Manage instructors & their details
                  </CardDescription>
                </div>
                <Button asChild size="sm" className="ml-auto gap-1">
                  <Link to="/admin/instructors/create">
                    <BadgePlus className="h-4 w-4 mr-1" />
                    Create Instructor
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="overflow-hidden">
                <DataTable
                  link={`/verifications/`}
                  columns={columns}
                  data={data}
                  loading={loading}
                  filterColumn="name"
                  showFilter={true}
                />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Status Change Confirmation Modal */}
      <AlertDialog open={statusModalOpen} onOpenChange={setStatusModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {statusAction === "activate"
                ? "Activate Instructor"
                : "Deactivate Instructor"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {statusAction === "activate"
                ? "Are you sure you want to activate this instructor? They will be able to access the system and manage students."
                : "Are you sure you want to deactivate this instructor? They will no longer be able to access the system."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmStatusChange}>
              {statusAction === "activate" ? "Activate" : "Deactivate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default Instructors;
