import { BadgePlus, Trash2, Search, X, List } from "lucide-react";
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
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  getLicenseBundles,
  createLicenseBundle,
  deleteLicenseBundle,
} from "@/services/admin/licenseService";
import ServerSideDataTable from "../../../components/custom/dashboard/admin/ServerSideDatatable";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

export function LicensesBundles() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [bundles, setBundles] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [bundleToDelete, setBundleToDelete] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [bundleForm, setBundleForm] = useState({
    total_licenses: "",
    from: "",
    to: "",
  });
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Check for mobile view on resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch bundles on component mount
  useEffect(() => {
    fetchBundles();
  }, []);

  const fetchBundles = async () => {
    try {
      setIsLoading(true);
      const response = await getLicenseBundles();
      setBundles(response?.data || []);
    } catch (error) {
      console.error("Failed to fetch license bundles", error);
      toast({
        title: "Error",
        description: "Failed to load license bundles",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateBundle = async () => {
    try {
      // Basic validation
      if (
        !bundleForm.total_licenses ||
        parseInt(bundleForm.total_licenses) <= 0
      ) {
        toast({
          title: "Error",
          description: "Please enter a valid number of licenses",
          variant: "destructive",
        });
        return;
      }

      const bundleData = {
        ...bundleForm,
        total_licenses: bundleForm.total_licenses,
        from: bundleForm.from,
        to: bundleForm.to,
      };

      await createLicenseBundle(bundleData);

      toast({
        title: "Success",
        description: "License bundle created successfully",
      });

      // Close modal and refresh data
      setIsCreateModalOpen(false);
      resetBundleForm();
      fetchBundles();
    } catch (error) {
      console.error("Failed to create license bundle", error);

      // Error handling with try-catch as per user requirements
      toast({
        title: "Error",
        description:
          error.response?.data?.message || "Failed to create license bundle",
        variant: "destructive",
      });
    }
  };

  const confirmDeleteBundle = (bundle) => {
    setBundleToDelete(bundle);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteBundle = async () => {
    try {
      if (!bundleToDelete) return;

      await deleteLicenseBundle(bundleToDelete.id);

      toast({
        title: "Success",
        description: `Bundle #${bundleToDelete.id} has been deleted successfully`,
      });

      setIsDeleteModalOpen(false);
      fetchBundles();
    } catch (error) {
      console.error("Failed to delete bundle", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete bundle",
        variant: "destructive",
      });
    }
  };

  const resetBundleForm = () => {
    setBundleForm({
      total_licenses: "",
      from: "",
      to: "",
    });
  };

  const viewLicenseBatches = (bundleId) => {
    navigate(`/admin/license-bundles/${bundleId}`);
  };

  // Filter bundles based on search query
  const filteredBundles = searchQuery
    ? bundles.filter(
        (bundle) =>
          bundle.id.toString().includes(searchQuery) ||
          bundle.total_licenses.toString().includes(searchQuery)
      )
    : bundles;

  // Define columns for the bundles table - responsive design
  const bundleColumns = [
    {
      accessorKey: "id",
      header: "Bundle ID",
      cell: ({ row }) => (
        <div className="font-medium md:text-base text-sm">
          {row.original.id}
        </div>
      ),
    },
    {
      accessorKey: "from",
      header: "From",
      cell: ({ row }) => (
        <div className="md:text-base text-sm">{row.original.from}</div>
      ),
    },
    {
      accessorKey: "to",
      header: "To",
      cell: ({ row }) => (
        <div className="md:text-base text-sm">{row.original.to}</div>
      ),
    },
    {
      accessorKey: "total_licenses",
      header: "Total Licenses",
      cell: ({ row }) => (
        <div className="md:text-base text-sm">
          <Badge variant="outline" className="md:text-sm text-xs">
            {row.original.total_licenses}
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: "created_at",
      header: "Created At",
      cell: ({ row }) => (
        <div className="md:text-base text-sm text-muted-foreground">
          {new Date(row.original.created_at).toLocaleDateString()}
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        return (
          <div className={`flex ${isMobile ? "flex-col" : "flex-row"} gap-2`}>
            <Button
              variant="outline"
              size={isMobile ? "sm" : "default"}
              className={`${
                isMobile ? "text-xs py-1 h-8" : ""
              } whitespace-nowrap`}
              onClick={() => viewLicenseBatches(row.original.id)}
            >
              <List className={`${isMobile ? "h-3 w-3" : "h-4 w-4"} mr-1`} />
              {isMobile ? "Batches" : "View Batches"}
            </Button>
            <Button
              variant="destructive"
              size={isMobile ? "sm" : "default"}
              className={`${isMobile ? "text-xs py-1 h-8" : ""}`}
              onClick={() => confirmDeleteBundle(row.original)}
            >
              <Trash2 className={`${isMobile ? "h-3 w-3" : "h-4 w-4"} mr-1`} />
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] grid-cols-1">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-2 sm:p-4 lg:gap-6 lg:p-6">
          <Card className="shadow-sm">
            <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-3">
              <div>
                <CardTitle className="text-xl sm:text-2xl">
                  License Bundles
                </CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  Manage license bundles for your organization
                </CardDescription>
              </div>
              <Button
                size={isMobile ? "sm" : "default"}
                className="gap-1 whitespace-nowrap text-sm"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <BadgePlus
                  className={`${isMobile ? "h-3.5 w-3.5" : "h-4 w-4"} mr-1`}
                />
                Create Bundle
              </Button>
            </CardHeader>
            <CardContent>
              <div className="mb-4 sm:mb-6">
                <div className="flex gap-2 mb-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search bundles..."
                      className="pl-8 text-sm sm:text-base"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-9 w-9 p-0"
                        onClick={() => setSearchQuery("")}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              <div className="overflow-hidden rounded-md border">
                <ServerSideDataTable
                  data={filteredBundles}
                  columns={bundleColumns}
                  loading={isLoading}
                  pageSize={isMobile ? 5 : 10}
                  showFilter={false}
                  className="text-sm sm:text-base"
                />
              </div>
              {filteredBundles.length === 0 && !isLoading && (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <p className="text-sm sm:text-base text-muted-foreground">
                    No license bundles found
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsCreateModalOpen(true)}
                    className="mt-4"
                  >
                    Create your first bundle
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Create Bundle Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-md max-w-[95%] w-full p-4 sm:p-6">
          <DialogHeader className="mb-2 sm:mb-4">
            <DialogTitle className="text-lg sm:text-xl font-semibold">
              Create License Bundle
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="total_licenses"
                  className="text-sm sm:text-base font-medium"
                >
                  Total Licenses
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="from"
                    type="number"
                    placeholder="From"
                    value={bundleForm.from}
                    onChange={(e) => {
                      try {
                        const fromValue = e.target.value;
                        const toValue = bundleForm.to;

                        setBundleForm((prev) => {
                          const newForm = {
                            ...prev,
                            from: fromValue,
                          };

                          // Calculate total_licenses if both from and to have values
                          if (fromValue && toValue) {
                            const from = parseInt(fromValue);
                            const to = parseInt(toValue);
                            if (!isNaN(from) && !isNaN(to) && to >= from) {
                              newForm.total_licenses = (
                                to -
                                from +
                                1
                              ).toString();
                            }
                          }

                          return newForm;
                        });
                      } catch (error) {
                        console.error("Error updating from value:", error);
                      }
                    }}
                  />
                  <Input
                    id="to"
                    type="number"
                    placeholder="To"
                    value={bundleForm.to}
                    onChange={(e) => {
                      try {
                        const toValue = e.target.value;
                        const fromValue = bundleForm.from;

                        setBundleForm((prev) => {
                          const newForm = {
                            ...prev,
                            to: toValue,
                          };

                          // Calculate total_licenses if both from and to have values
                          if (fromValue && toValue) {
                            const from = parseInt(fromValue);
                            const to = parseInt(toValue);
                            if (!isNaN(from) && !isNaN(to) && to >= from) {
                              newForm.total_licenses = (
                                to -
                                from +
                                1
                              ).toString();
                            }
                          }

                          return newForm;
                        });
                      } catch (error) {
                        console.error("Error updating to value:", error);
                      }
                    }}
                  />
                </div>
                <Input
                  id="total_licenses"
                  type="number"
                  placeholder="Enter number of licenses"
                  value={bundleForm.total_licenses}
                  className="text-sm sm:text-base h-10 sm:h-12"
                  onChange={(e) => {
                    try {
                      const value = e.target.value;
                      setBundleForm({
                        ...bundleForm,
                        total_licenses: value,
                      });
                    } catch (error) {
                      console.error("Error updating total licenses:", error);
                    }
                  }}
                  readOnly={bundleForm.from && bundleForm.to}
                />
              </div>
            </div>
          </div>
          <DialogFooter className="sm:justify-end justify-between mt-2 sm:mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateModalOpen(false);
                resetBundleForm();
              }}
              className="text-sm sm:text-base h-10 sm:h-11 px-4 sm:px-5"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateBundle}
              className="text-sm sm:text-base"
            >
              Create Bundle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Bundle Confirmation Dialog */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-md max-w-[90%]">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl">
              Delete Bundle
            </DialogTitle>
            <DialogDescription className="text-sm sm:text-base pt-2">
              Are you sure you want to delete bundle #{bundleToDelete?.id}? This
              will permanently remove the bundle and cannot be undone.
              {bundleToDelete && (
                <div className="mt-3 p-3 bg-muted rounded-md text-sm">
                  <p className="mb-1">
                    <strong>Bundle ID:</strong> {bundleToDelete.id}
                  </p>
                  <p className="mb-1">
                    <strong>Total Licenses:</strong>{" "}
                    {bundleToDelete.total_licenses}
                  </p>
                  <p>
                    <strong>Created At:</strong>{" "}
                    {new Date(bundleToDelete.created_at).toLocaleDateString()}
                  </p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-end justify-between mt-4">
            <Button
              variant="outline"
              onClick={() => setIsDeleteModalOpen(false)}
              className="text-sm sm:text-base"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteBundle}
              className="text-sm sm:text-base"
            >
              Delete Bundle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default LicensesBundles;
