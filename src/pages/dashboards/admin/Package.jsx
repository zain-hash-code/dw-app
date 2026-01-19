import { Link, useNavigate } from "react-router-dom";
import { BadgePlus, Package as PackageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Packages() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPackage, setCurrentPackage] = useState(null);
  const [viewMode, setViewMode] = useState("categorized"); // "categorized" or "table"
  const [categorizedData, setCategorizedData] = useState({});

  useEffect(() => {
    const getPackages = async () => {
      try {
        setLoading(true);
        const result = await fetchPackages();
        console.log("📦 Packages fetched:", result);
        // Django API returns array directly (not paginated for packages)
        setData(result);

        // Group packages by type_display
        const grouped = result.reduce((acc, pkg) => {
          const category = pkg.type_display || pkg.type || "Other";
          if (!acc[category]) {
            acc[category] = [];
          }
          acc[category].push(pkg);
          return acc;
        }, {});

        setCategorizedData(grouped);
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

      // Re-group packages
      const grouped = result.reduce((acc, pkg) => {
        const category = pkg.type_display || pkg.type || "Other";
        if (!acc[category]) {
          acc[category] = [];
        }
        acc[category].push(pkg);
        return acc;
      }, {});

      setCategorizedData(grouped);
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
                <div className="ml-auto flex gap-2">
                  <Button
                    size="sm"
                    variant={viewMode === "categorized" ? "default" : "outline"}
                    onClick={() => setViewMode("categorized")}
                  >
                    <PackageIcon className="h-4 w-4 mr-1" />
                    <span className="hidden sm:inline">Categories</span>
                  </Button>
                  <Button
                    size="sm"
                    variant={viewMode === "table" ? "default" : "outline"}
                    onClick={() => setViewMode("table")}
                  >
                    <span className="hidden sm:inline">Table View</span>
                    <span className="sm:hidden">Table</span>
                  </Button>
                  <Button size="sm" className="gap-1" onClick={openCreateModal}>
                    <BadgePlus className="h-4 w-4 mr-1" />
                    <span className="hidden sm:inline">Create Package</span>
                    <span className="sm:hidden">Create</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {viewMode === "categorized" ? (
                  <div className="space-y-4">
                    {loading ? (
                      <div className="text-center py-8">
                        Loading packages...
                      </div>
                    ) : (
                      <Accordion
                        type="multiple"
                        defaultValue={Object.keys(categorizedData)}
                        className="w-full"
                      >
                        {Object.entries(categorizedData).map(
                          ([category, packages]) => (
                            <AccordionItem key={category} value={category}>
                              <AccordionTrigger className="text-lg font-semibold">
                                <div className="flex items-center gap-2">
                                  <PackageIcon className="h-5 w-5" />
                                  {category}
                                  <Badge variant="secondary">
                                    {packages.length}
                                  </Badge>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
                                  {packages.map((pkg) => (
                                    <Card
                                      key={pkg.id}
                                      className="hover:shadow-md transition-shadow"
                                    >
                                      <CardHeader className="pb-3">
                                        <CardTitle className="text-base">
                                          {pkg.name}
                                        </CardTitle>
                                        <CardDescription className="text-2xl font-bold text-primary">
                                          ${parseFloat(pkg.price).toFixed(2)}
                                        </CardDescription>
                                      </CardHeader>
                                      <CardContent className="pt-0">
                                        <div className="flex gap-2">
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="flex-1"
                                            onClick={() => openEditModal(pkg)}
                                          >
                                            Edit
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="destructive"
                                            className="flex-1"
                                            onClick={() => handleDelete(pkg.id)}
                                          >
                                            Delete
                                          </Button>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  ))}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          ),
                        )}
                      </Accordion>
                    )}
                  </div>
                ) : (
                  <DataTable
                    link={`/verifications/`}
                    columns={columns}
                    data={data}
                    loading={loading}
                    filterColumn="name"
                    showFilter={true}
                  />
                )}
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
