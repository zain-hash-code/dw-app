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
import { fetchPackages, deletePackage } from "@/services/admin/packageService";
import { Button } from "@/components/ui/button";
import { PackageModal } from "./PackageModal";

export function Packages() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPackage, setCurrentPackage] = useState(null);

  useEffect(() => {
    const getPackages = async () => {
      try {
        setLoading(true);
        const result = await fetchPackages();
        console.log("📦 Packages fetched:", result);
        // Django API returns array directly (not paginated for packages)
        setData(result);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch packages", error);
        toast({
          title: "Failed to fetch packages",
          description: error.response?.data?.detail || error.message,
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    getPackages();
  }, [toast]);

  const handleDelete = async (packageId) => {
    if (window.confirm("Are you sure you want to delete this package?")) {
      try {
        await deletePackage(packageId);
        toast({
          title: "Package deleted successfully",
          description: "Package has been deleted.",
        });
        refreshPackages();
      } catch (error) {
        console.error("Failed to delete package", error);
        toast({
          title: "Failed to delete package",
          description: error.response?.data?.detail || error.message,
          variant: "destructive",
        });
      }
    }
  };

  const refreshPackages = async () => {
    try {
      const result = await fetchPackages();
      setData(result);
    } catch (error) {
      console.error("Failed to refresh packages", error);
    }
  };

  const openCreateModal = () => {
    setCurrentPackage({ name: "", price: "", type: "TeenBTW" });
    setIsModalOpen(true);
  };

  const openEditModal = (pkg) => {
    setCurrentPackage(pkg);
    setIsModalOpen(true);
  };

  const columns = [
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => {
        return `$${parseFloat(row.original.price).toFixed(2)}`;
      },
    },
    {
      accessorKey: "type_display",
      header: "Type",
      meta: { hideOnMobile: true }, // Hide on mobile
      cell: ({ row }) => {
        return row.original.type_display || row.original.type;
      },
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        return (
          <div className="flex space-x-2 lg:flex-nowrap flex-wrap">
            <Button
              size="sm"
              variant="outline"
              onClick={() => openEditModal(row.original)}
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => handleDelete(row.original.id)}
            >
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
              <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Packages</CardTitle>
                  <CardDescription className="hidden md:block">
                    Manage packages & their details
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  className="ml-auto gap-1"
                  onClick={openCreateModal}
                >
                  <BadgePlus className="h-4 w-4 mr-1" />
                  <span className="hidden sm:inline">Create Package</span>
                  <span className="sm:hidden">Create</span>
                </Button>
              </CardHeader>
              <CardContent>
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
      <PackageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentPackage={currentPackage}
        refreshPackages={refreshPackages}
      />
    </div>
  );
}

export default Packages;
