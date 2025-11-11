import {
  BadgePlus,
  X,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  InfoIcon,
} from "lucide-react";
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
import { useEffect, useState, useRef } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  deleteLicenseRange,
  fetchLicenseBatches,
  getLicensesByBatch,
  getLicenseGroups,
  deleteBatch,
} from "@/services/admin/licenseService";
import { LicenseModal } from "./LicenseModal"; // Import LicenseModal
import { LicenseStatusModal } from "./LicenseStatusModal"; // Import LicenseStatusModal
import ServerSideDataTable from "../../../components/custom/dashboard/admin/ServerSideDatatable";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import InstructorPopover from "@/components/custom/admin/InstructorPopover";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Link, useParams } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function LicensesBatches() {
  const { toast } = useToast();
  const { id } = useParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [currentLicense, setCurrentLicense] = useState(null);
  const [selectedLicense, setSelectedLicense] = useState(null);
  const [isDeleteRangeModalOpen, setIsDeleteRangeModalOpen] = useState(false);
  const [deleteRange, setDeleteRange] = useState({
    from_range: "",
    to_range: "",
  });
  const [batches, setBatches] = useState([]);
  const [licenseGroups, setLicenseGroups] = useState([]);
  const [batchesLoading, setBatchesLoading] = useState(false);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [batchesTotalPages, setBatchesTotalPages] = useState(1);
  const [batchesCurrentPage, setBatchesCurrentPage] = useState(1);
  const [batchesPageSize, setBatchesPageSize] = useState(10);
  const [batchSearchQuery, setBatchSearchQuery] = useState("");
  const cardsContainerRef = useRef(null);
  const [availableYears, setAvailableYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState("all");

  // Delete batch confirmation dialog state
  const [isDeleteBatchModalOpen, setIsDeleteBatchModalOpen] = useState(false);
  const [batchToDelete, setBatchToDelete] = useState(null);

  // Batch detail modal state
  const [isBatchDetailModalOpen, setIsBatchDetailModalOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [batchLicenses, setBatchLicenses] = useState([]);
  const [batchLicensesLoading, setBatchLicensesLoading] = useState(false);
  const [batchLicensesTotalPages, setBatchLicensesTotalPages] = useState(1);
  const [batchLicensesCurrentPage, setBatchLicensesCurrentPage] = useState(1);

  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const [remainingLicenses, setRemainingLicenses] = useState(0);
  // Combined initialization effect - runs only once on component mount
  useEffect(() => {
    // Initial data fetch on component mount
    const initializeData = async () => {
      try {
        setBatchesLoading(true);
        setGroupsLoading(true);

        // Fetch license groups
        const groupsResponse = await getLicenseGroups(id);
        if (groupsResponse) {
          setLicenseGroups(groupsResponse || []);
        }

        // Fetch initial batches with year extraction
        const params = {
          page: batchesCurrentPage,
          per_page: batchesPageSize,
          search: batchSearchQuery,
          year: selectedYear === "all" ? "" : selectedYear,
        };

        const batchesResponse = await fetchLicenseBatches(id, params);
        if (batchesResponse) {
          setBatches(batchesResponse.batches.data || []);
          setBatchesTotalPages(batchesResponse.batches.last_page || 1);
          setBatchesCurrentPage(batchesResponse.batches.current_page || 1);
          setRemainingLicenses(batchesResponse.remaining_licenses || 0);
          // Extract years from batch data
          const years = batchesResponse.batches.data
            .map((batch) => new Date(batch.created_at).getFullYear())
            .filter((year, index, self) => self.indexOf(year) === index)
            .sort((a, b) => b - a);

          setAvailableYears(years);
        }
      } catch (error) {
        console.error("Failed to initialize data", error);
        toast({
          title: "Error",
          description: "Failed to load initial data",
          variant: "destructive",
        });
      } finally {
        setBatchesLoading(false);
        setGroupsLoading(false);
      }
    };

    initializeData();
    // Empty dependency array ensures this runs only once on mount
  }, []);

  // Effect for filter/pagination changes - separate from initial load
  useEffect(() => {
    // Skip on initial render since we already fetched data
    if (
      batchesCurrentPage !== 1 ||
      batchesPageSize !== 10 ||
      batchSearchQuery !== "" ||
      selectedYear !== "all"
    ) {
      fetchBatchesData({
        page: batchesCurrentPage,
        per_page: batchesPageSize,
        search: batchSearchQuery,
        year: selectedYear === "all" ? "" : selectedYear,
        instructor: selectedInstructor,
      });
    }
  }, [
    batchesCurrentPage,
    batchesPageSize,
    batchSearchQuery,
    selectedYear,
    selectedInstructor,
  ]);

  const fetchBatchesData = async (params = {}) => {
    try {
      setBatchesLoading(true);
      const response = await fetchLicenseBatches(id, params);

      if (response) {
        setBatches(response.batches.data || []);
        setBatchesTotalPages(response.batches.last_page || 1);
        setBatchesCurrentPage(response.batches.current_page || 1);
        setRemainingLicenses(response.remaining_licenses || 0);
        const years = response.batches.data
          .map((batch) => new Date(batch.created_at).getFullYear())
          .filter((year, index, self) => self.indexOf(year) === index) // Get unique years
          .sort((a, b) => b - a); // Sort descending (newest first)

        setAvailableYears(years);
      }

      setBatchesLoading(false);
    } catch (error) {
      console.error("Failed to fetch license batches", error);
      toast({
        title: "Failed to fetch license batches",
        description: "Could not load license batches",
        variant: "destructive",
      });
      setBatchesLoading(false);
    }
  };

  const fetchBatchLicenses = async (batchId, page = 1) => {
    try {
      setBatchLicensesLoading(true);
      const response = await getLicensesByBatch(batchId, {
        page: page,
        per_page: 10,
      });

      if (response) {
        setBatchLicenses(response.licenses.data || []);
        setBatchLicensesTotalPages(response.licenses.last_page || 1);
        setBatchLicensesCurrentPage(response.licenses.current_page || 1);
        setSelectedBatch(response.batch || null);
      }

      setBatchLicensesLoading(false);
    } catch (error) {
      console.error("Failed to fetch licenses for batch", error);
      toast({
        title: "Error",
        description: "Failed to fetch licenses for this batch",
        variant: "destructive",
      });
      setBatchLicensesLoading(false);
    }
  };

  const openBatchDetailModal = (batch) => {
    setSelectedBatch(batch);
    setBatchLicensesCurrentPage(1);
    fetchBatchLicenses(batch.id);
    setIsBatchDetailModalOpen(true);
  };

  const handleBatchLicensesPageChange = (page) => {
    setBatchLicensesCurrentPage(page);
    fetchBatchLicenses(selectedBatch.id, page);
  };

  const handleBatchPageChange = (page) => {
    setBatchesCurrentPage(page);
  };

  const handleBatchPageSizeChange = (newPageSize) => {
    setBatchesPageSize(newPageSize);
    setBatchesCurrentPage(1);
  };

  const handleBatchSearch = () => {
    setBatchesCurrentPage(1);
  };

  const clearBatchSearch = () => {
    setBatchSearchQuery("");
    setBatchesCurrentPage(1);
  };

  const handleYearChange = async (year) => {
    setSelectedYear(year);
    setBatchesCurrentPage(1);
  };

  const handleInstructorChange = (instructorId) => {
    setSelectedInstructor(instructorId);
    handleBatchSearch();
    fetchBatchesData({
      instructor: instructorId,
    });
    setBatchesCurrentPage(1);
  };

  const clearYearFilter = () => {
    setSelectedYear("all");
    setBatchesCurrentPage(1);
  };

  const scrollCards = (direction) => {
    if (cardsContainerRef.current) {
      const container = cardsContainerRef.current;
      const scrollAmount = 300; // Adjust as needed

      if (direction === "left") {
        container.scrollBy({ left: -scrollAmount, behavior: "smooth" });
      } else {
        container.scrollBy({ left: scrollAmount, behavior: "smooth" });
      }
    }
  };

  const openCreateModal = () => {
    setCurrentLicense(null);
    setIsModalOpen(true);
  };

  const openStatusModal = (license) => {
    setSelectedLicense(license);
    setIsStatusModalOpen(true);
  };

  const confirmDeleteBatch = (batch) => {
    // Check if batch has any licenses first
    if (!batch) return;

    setBatchToDelete(batch);
    setIsDeleteBatchModalOpen(true);
  };

  const handleDeleteBatch = async () => {
    try {
      if (!batchToDelete) return;

      // If no licenses, proceed with deletion
      await deleteBatch(batchToDelete.id);

      toast({
        title: "Success",
        description: `Batch #${batchToDelete.id} has been deleted successfully`,
      });

      setIsDeleteBatchModalOpen(false);
      refreshAll(); // Use the consolidated refresh function
    } catch (error) {
      console.error("Failed to delete batch", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete batch",
        variant: "destructive",
      });
    }
  };

  const handleDeleteRange = async () => {
    try {
      // Validate input
      if (!deleteRange.from_range || !deleteRange.to_range) {
        toast({
          title: "Error",
          description: "Please provide both from and to range values",
          variant: "destructive",
        });
        return;
      }

      if (parseInt(deleteRange.from_range) >= parseInt(deleteRange.to_range)) {
        toast({
          title: "Error",
          description: "From range must be less than to range",
          variant: "destructive",
        });
        return;
      }

      await deleteLicenseRange(0, deleteRange); // Using 0 as a placeholder ID since the backend uses the range values

      toast({
        title: "Licenses deleted successfully",
        description: `Licenses from ${deleteRange.from_range} to ${deleteRange.to_range} have been deleted.`,
      });

      // Close modal and refresh data
      setIsDeleteRangeModalOpen(false);
      refreshAll();
    } catch (error) {
      console.error("Failed to delete license range", error);
      toast({
        title: "Error",
        description:
          error.response?.data?.message || "Failed to delete license range",
        variant: "destructive",
      });
    }
  };


  const refreshAll = async () => {
    try {
      setBatchesLoading(true);
      setGroupsLoading(true);

      // Fetch license groups
      const groupsResponse = await getLicenseGroups(id);
      if (groupsResponse) {
        setLicenseGroups(groupsResponse || []);
      }

      // Fetch batches with current filters
      const params = {
        page: batchesCurrentPage,
        per_page: batchesPageSize,
        search: batchSearchQuery,
        year: selectedYear === "all" ? "" : selectedYear,
      };

      const batchesResponse = await fetchLicenseBatches(id, params);
      if (batchesResponse) {
        setBatches(batchesResponse.batches.data || []);
        setBatchesTotalPages(batchesResponse.batches.last_page || 1);
        setBatchesCurrentPage(batchesResponse.batches.current_page || 1);
        setRemainingLicenses(batchesResponse.remaining_licenses || 0);
        // Only update years if needed (could be skipped for performance)
        const years = batchesResponse.batches.data
          .map((batch) => new Date(batch.created_at).getFullYear())
          .filter((year, index, self) => self.indexOf(year) === index)
          .sort((a, b) => b - a);

        setAvailableYears(years);
      }

      toast({
        title: "Success",
        description: "License data refreshed successfully",
      });
    } catch (error) {
      console.error("Failed to refresh license data", error);
      toast({
        title: "Error",
        description: "Failed to refresh data",
        variant: "destructive",
      });
    } finally {
      setBatchesLoading(false);
      setGroupsLoading(false);
    }
  };

  // Define columns for the batch table
  const batchColumns = [
    {
      accessorKey: "id",
      header: "Batch ID",
    },
    {
      accessorKey: "from",
      header: "From",
    },
    {
      accessorKey: "to",
      header: "To",
    },
    {
      accessorKey: "count",
      header: "Count",
      cell: ({ row }) => {
        const batch = row.original;
        return <div>{parseInt(batch.to) - parseInt(batch.from) + 1}</div>;
      },
    },
    {
      accessorKey: "user",
      header: "Assigned To",
      cell: ({ row }) => {
        const batch = row.original;
        return <div>{batch.user?.name || "N/A"}</div>;
      },
    },
    {
      accessorKey: "created_at",
      header: "Created At",
      cell: ({ row }) => {
        return (
          <div>{new Date(row.original.created_at).toLocaleDateString()}</div>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        return (
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => openBatchDetailModal(row.original)}
            >
              <Eye className="h-4 w-4 mr-1" />
              View
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => confirmDeleteBatch(row.original)}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

  // License status mapping for the batch licenses modal
  const licenseStatusMap = {
    1: { label: "Active", variant: "default" },
    2: { label: "Assigned", variant: "outline" },
    3: { label: "Voided", variant: "secondary" },
    4: { label: "Expired", variant: "destructive" },
  };

  // Define columns for the batch licenses table
  const batchLicensesColumns = [
    {
      accessorKey: "id",
      header: "ID",
    },
    {
      accessorKey: "license_number",
      header: "License Number",
    },
    {
      accessorKey: "instructor",
      header: "Assigned To",
      cell: ({ row }) => {
        const instructor = row.original.instructor;
        return instructor ? instructor.name : "N/A";
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        const statusInfo = licenseStatusMap[status] || {
          label: "Unknown",
          variant: "outline",
        };
        return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
      },
    },
    {
      accessorKey: "created_at",
      header: "Created At",
      cell: ({ row }) => {
        return new Date(row.original.created_at).toLocaleDateString();
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        return (
          <div className="flex space-x-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                openStatusModal({
                  id: row.original.id,
                  status: row.original.status,
                  license_number: row.original.license_number,
                })
              }
            >
              Status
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
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="w-full">
            {/* Horizontally scrollable license group cards */}
            {licenseGroups.length > 0 ? (
              <div className="mb-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                  <h2 className="text-xl font-semibold">License Groups</h2>
                  <div className="flex gap-2 self-end sm:self-auto">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => scrollCards("left")}
                      className="h-8 w-8 sm:h-9 sm:w-9"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => scrollCards("right")}
                      className="h-8 w-8 sm:h-9 sm:w-9"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div
                  ref={cardsContainerRef}
                  className="flex overflow-x-auto pb-4 gap-4 hide-scrollbar"
                >
                  {groupsLoading ? (
                    <div className="flex justify-center items-center w-full p-6">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : licenseGroups.length > 0 ? (
                    licenseGroups.map((group) => (
                      <div
                        key={group.instructor_id}
                        className="w-[240px] sm:w-[280px] h-[160px] sm:h-[180px] bg-white rounded-xl shadow-lg cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-black overflow-hidden relative flex-shrink-0"
                      >
                        <div className="absolute top-0 right-0 w-24 sm:w-32 h-24 sm:h-32 bg-gradient-to-bl from-gray-50 to-transparent rounded-full -translate-y-16 translate-x-16"></div>

                        <div className="p-4 sm:p-6 h-full flex flex-col justify-between relative z-10">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="text-base sm:text-lg font-semibold text-black mb-1 line-clamp-2">
                                {group.instructor_name}
                              </h3>
                            </div>
                            <div className="flex items-center gap-2">
                              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <div className="flex flex-col">
                              <span className="text-xs sm:text-sm text-gray-700">
                                Total Licenses
                              </span>
                              <span className="text-lg sm:text-xl font-bold text-gray-900">
                                {group.total_licenses}
                              </span>
                            </div>
                          </div>

                          <Link
                            to={`/admin/instructor-licenses?id=${group.instructor_id}`}
                            className="absolute inset-0"
                            aria-label={`View licenses for ${group.instructor_name}`}
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex justify-center items-center w-full bg-gray-200 rounded-lg p-4 sm:p-6">
                      <p className="text-black text-sm sm:text-base">
                        No license groups found
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <></>
            )}

            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="grid gap-2">
                  <CardTitle>License Batches</CardTitle>
                  <CardDescription>
                    Manage license batches and their assigned licenses
                  </CardDescription>
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <div className="flex items-center  ">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1 bg-gray-100 rounded-md text-xs sm:text-sm whitespace-nowrap"
                    >
                      <InfoIcon className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                      Available: {remainingLicenses}
                    </Button>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1 text-xs sm:text-sm"
                    onClick={() => setIsDeleteRangeModalOpen(true)}
                  >
                    <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                    <span className="hidden sm:inline">Delete Range</span>
                    <span className="sm:hidden">Delete</span>
                  </Button>
                  <Button
                    size="sm"
                    className="gap-1 text-xs sm:text-sm"
                    onClick={openCreateModal}
                  >
                    <BadgePlus className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                    <span className="hidden sm:inline">Create License</span>
                    <span className="sm:hidden">Create</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-4 mb-4">
                  <div className="w-full md:w-1/2">
                    <Label htmlFor="batchSearch">Search</Label>
                    <div className="flex gap-2">
                      <div className="relative w-full">
                        <input
                          id="batchSearch"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 pr-8"
                          placeholder="Search by batch ID, range, or creator"
                          value={batchSearchQuery}
                          onChange={(e) => setBatchSearchQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleBatchSearch();
                            }
                          }}
                        />
                        {batchSearchQuery && (
                          <button
                            type="button"
                            onClick={clearBatchSearch}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <Button type="button" onClick={handleBatchSearch}>
                        Search
                      </Button>
                    </div>
                  </div>

                  <div className="w-full md:w-1/2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="instructorFilter" className="mb-2 block">Instructor</Label>
                        <div className="flex gap-2">
                          <InstructorPopover
                            selectedInstructor={selectedInstructor}
                            setSelectedInstructor={handleInstructorChange}
                          />
                          {selectedInstructor && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => handleInstructorChange(null)}
                              className="h-10 w-10"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                
                        <div>
                          <Label htmlFor="yearFilter" className="mb-2 block">Year</Label>
                        <div className="flex gap-2">
                          <Select
                            value={selectedYear}
                            onValueChange={handleYearChange}
                          >
                            <SelectTrigger id="yearFilter" className="w-full">
                              <SelectValue placeholder="Select Year">
                                {selectedYear === "all"
                                  ? "All Years"
                                  : selectedYear}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Years</SelectItem>
                              {availableYears.map((year) => (
                                <SelectItem key={year} value={year.toString()}>
                                  {year}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {selectedYear !== "all" && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={clearYearFilter}
                              className="h-10 w-10"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <ServerSideDataTable
                  data={batches}
                  columns={batchColumns}
                  loading={batchesLoading}
                  totalPages={batchesTotalPages}
                  currentPage={batchesCurrentPage}
                  onPageChange={handleBatchPageChange}
                  onPageSizeChange={handleBatchPageSizeChange}
                  pageSize={batchesPageSize}
                  filterColumn="id"
                  showFilter={false}
                />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <LicenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentLicense={currentLicense}
        refreshLicenses={refreshAll}
        bundleId={id}
        remainingLicenses={remainingLicenses}
      />
      <LicenseStatusModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        license={selectedLicense}
        refreshLicenses={refreshAll}
      />
      <Dialog
        open={isDeleteRangeModalOpen}
        onOpenChange={setIsDeleteRangeModalOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete License Range</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex flex-col md:flex-row md:items-center gap-2">
              <Label
                htmlFor="from_range"
                className="md:w-24 w-full text-right md:text-left"
              >
                From
              </Label>
              <Input
                id="from_range"
                type="number"
                value={deleteRange.from_range}
                onChange={(e) =>
                  setDeleteRange({ ...deleteRange, from_range: e.target.value })
                }
                className="flex-1"
                min={0}
                placeholder="Start number"
              />
            </div>
            <div className="flex flex-col md:flex-row md:items-center gap-2">
              <Label
                htmlFor="to_range"
                className="md:w-24 w-full text-right md:text-left"
              >
                To
              </Label>
              <Input
                id="to_range"
                type="number"
                value={deleteRange.to_range}
                onChange={(e) =>
                  setDeleteRange({ ...deleteRange, to_range: e.target.value })
                }
                className="flex-1"
                min={0}
                placeholder="End number"
              />
            </div>
          </div>
          <DialogFooter className="flex flex-row justify-end gap-2 mt-2">
            <Button
              variant="outline"
              onClick={() => setIsDeleteRangeModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteRange}>
              Delete Range
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Batch Confirmation Dialog */}
      <Dialog
        open={isDeleteBatchModalOpen}
        onOpenChange={setIsDeleteBatchModalOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Batch</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete batch #{batchToDelete?.id}? This
              will permanently remove the batch record.
              {batchToDelete && (
                <div className="mt-2 p-3 bg-muted rounded-md">
                  <p>
                    <strong>Batch ID:</strong> {batchToDelete.id}
                  </p>
                  <p>
                    <strong>Range:</strong> {batchToDelete.from} -{" "}
                    {batchToDelete.to}
                  </p>
                  <p>
                    <strong>Assigned To:</strong>{" "}
                    {batchToDelete.user?.name || "Unknown"}
                  </p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button
              variant="outline"
              onClick={() => setIsDeleteBatchModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteBatch}>
              Delete Batch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Batch Detail Modal */}
      <Dialog
        open={isBatchDetailModalOpen}
        onOpenChange={setIsBatchDetailModalOpen}
      >
        <DialogContent className="w-[95vw] max-w-4xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-xl sm:text-2xl">
              License Batch Details
            </DialogTitle>
            {selectedBatch && (
              <DialogDescription asChild>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 mt-4 text-left">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                      Batch ID
                    </p>
                    <p className="font-semibold text-base sm:text-lg">
                      {selectedBatch.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                      Range
                    </p>
                    <p className="font-semibold text-base sm:text-lg">
                      {selectedBatch.from} - {selectedBatch.to}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                      Count
                    </p>
                    <p className="font-semibold text-base sm:text-lg">
                      {parseInt(selectedBatch.to) -
                        parseInt(selectedBatch.from) +
                        1}
                    </p>
                  </div>
                </div>
              </DialogDescription>
            )}
          </DialogHeader>

          <div className="mt-6 pt-6 border-t">
            <h3 className="text-lg sm:text-xl font-semibold mb-4">
              Licenses in this batch
            </h3>

            {batchLicensesLoading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : batchLicenses.length > 0 ? (
              <div className="overflow-x-auto rounded-lg border">
                <ServerSideDataTable
                  data={batchLicenses}
                  columns={batchLicensesColumns}
                  loading={batchLicensesLoading}
                  totalPages={batchLicensesTotalPages}
                  currentPage={batchLicensesCurrentPage}
                  onPageChange={handleBatchLicensesPageChange}
                  pageSize={10}
                  filterColumn="license_number"
                  showFilter={false}
                />
              </div>
            ) : (
              <div className="text-center py-8 bg-muted rounded-md">
                <p className="text-muted-foreground">
                  No licenses found for this batch
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="flex flex-col sm:flex-row justify-between items-center gap-2 mt-6">
            <Button
              variant="destructive"
              onClick={() => {
                setIsBatchDetailModalOpen(false);
                confirmDeleteBatch(selectedBatch);
              }}
              className="w-full sm:w-auto"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Batch
            </Button>
            <Button
              onClick={() => setIsBatchDetailModalOpen(false)}
              className="w-full sm:w-auto"
              variant="outline"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default LicensesBatches;
