import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { X, Trash2 } from "lucide-react";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import ServerSideDataTable from "@/components/custom/dashboard/admin/ServerSideDatatable";
import { useToast } from "@/components/ui/use-toast";
import {
  getInstructorLicenses,
  deleteLicense,
} from "@/services/admin/licenseService";
import { useParams, useSearchParams } from "react-router-dom";
import { LicenseStatusModal } from "./LicenseStatusModal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { StudentDetailsModal } from "../instructor/StudentDetailsModal";

export function InstructorLicenses() {
  const { toast } = useToast();
  const { instructorId } = useParams();
  const [searchParams] = useSearchParams();
  const idFromQuery = searchParams.get("id");

  const [searchQuery, setSearchQuery] = useState("");
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [instructorInfo, setInstructorInfo] = useState(null);

  // Status modal state
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState(null);

  // Delete confirmation dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [licenseToDelete, setLicenseToDelete] = useState(null);

  // Student modal state
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Get the instructor ID from either params or query
  const currentInstructorId = instructorId || idFromQuery;

  useEffect(() => {
    if (currentInstructorId) {
      fetchInstructorLicenses();
    } else {
      setLicenses([]);
      setTotalPages(0);
    }
  }, [currentInstructorId, currentPage, pageSize]);

  const fetchInstructorLicenses = async () => {
    try {
      if (!currentInstructorId) return;

      setLoading(true);
      const filters = {
        search: searchQuery,
        page: currentPage,
        per_page: pageSize,
      };

      const response = await getInstructorLicenses(
        currentInstructorId,
        filters
      );

      setTotalPages(response.last_page || 1);
      setCurrentPage(response.current_page || 1);

      // Store instructor info if available
      if (response.data.length > 0 && response.data[0].instructor) {
        setInstructorInfo(response.data[0].instructor);
      }

      const licensesData = response.data.map((item) => ({
        id: item.id,
        license_number: item.license_number,
        assigned_to: item.assigned_to,
        instructor: item.instructor,
        status: item.status,
        created_at: item.created_at,
        updated_at: item.updated_at,
        student: item.student,
      }));

      setLicenses(licensesData);
    } catch (error) {
      console.error("Failed to fetch instructor licenses", error);
      toast({
        title: "Error",
        description: "Failed to fetch instructor licenses",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newPageSize) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchInstructorLicenses();
  };

  const clearSearch = () => {
    setSearchQuery("");
    setCurrentPage(1);
    fetchInstructorLicenses();
  };

  const openStatusModal = (license) => {
    setSelectedLicense(license);
    setIsStatusModalOpen(true);
  };

  const confirmDeleteLicense = (license) => {
    setLicenseToDelete(license);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteLicense = async () => {
    try {
      if (!licenseToDelete) return;

      await deleteLicense(licenseToDelete.id);

      toast({
        title: "Success",
        description: `License ${licenseToDelete.license_number} has been deleted`,
      });

      setIsDeleteDialogOpen(false);
      fetchInstructorLicenses(); // Refresh licenses
    } catch (error) {
      console.error("Failed to delete license", error);
      toast({
        title: "Error",
        description: "Failed to delete license",
        variant: "destructive",
      });
    }
  };

  // Define license status mapping
  const licenseStatusMap = {
    1: { label: "Active", class: "text-green-600 font-medium" },
    2: { label: "Assigned", class: "text-blue-600 font-medium" },
    3: { label: "Voided", class: "text-red-600 font-medium" },
    4: { label: "Expired", class: "text-orange-600 font-medium" },
  };

  // Define columns for the licenses table
  const columns = [
    {
      accessorKey: "license_number",
      header: "License Number",
    },
    {
      accessorKey: "assigned_to",
      header: "Assigned To",
      cell: ({ row }) => {
        return <div>{row.original?.instructor?.name || "N/A"}</div>;
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        try {
          const status = row.original.status;
          const statusInfo = licenseStatusMap[status] || {
            label: "Unknown",
            class: "text-gray-600",
          };
          return <div className={statusInfo.class}>{statusInfo.label}</div>;
        } catch (error) {
          console.error("Error rendering license status", error);
          return <div>Error</div>;
        }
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
      accessorKey: "updated_at",
      header: "Updated At",
      cell: ({ row }) => {
        return (
          <div>{new Date(row.original.updated_at).toLocaleDateString()}</div>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const license = row.original;
        return (
          <div className="flex space-x-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                openStatusModal({
                  id: license.id,
                  status: license.status,
                  license_number: license.license_number,
                })
              }
            >
              Status
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => confirmDeleteLicense(license)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            {/* View Student Button */}
            {license.student && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedStudent(license.student);
                  setIsStudentModalOpen(true);
                }}
              >
                View Student
              </Button>
            )}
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
              <CardHeader>
                <CardTitle>
                  {instructorInfo
                    ? `Licenses for ${instructorInfo.name}`
                    : "Instructor Licenses"}
                </CardTitle>
                <CardDescription>
                  {instructorInfo
                    ? `Viewing licenses assigned to ${instructorInfo.name}`
                    : "View licenses assigned to instructors"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <div className="w-full md:w-1/2">
                    <div className="flex gap-2">
                      <div className="relative w-full">
                        <Input
                          id="search"
                          className="w-full"
                          placeholder="Search by license number"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleSearch();
                            }
                          }}
                        />
                        {searchQuery && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6"
                            onClick={clearSearch}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <Button type="button" onClick={handleSearch}>
                        Search
                      </Button>
                    </div>
                  </div>
                </div>

                {currentInstructorId ? (
                  <ServerSideDataTable
                    data={licenses}
                    columns={columns}
                    loading={loading}
                    totalPages={totalPages}
                    currentPage={currentPage}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                    pageSize={pageSize}
                    filterColumn="license_number"
                    showFilter={false}
                  />
                ) : (
                  <div className="flex justify-center items-center h-64 bg-muted/50 rounded-md">
                    <p className="text-muted-foreground">
                      No instructor selected. Please select an instructor from
                      the license groups page.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* License Status Modal */}
      <LicenseStatusModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        license={selectedLicense}
        refreshLicenses={fetchInstructorLicenses}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete License</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete license{" "}
              {licenseToDelete?.license_number}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteLicense}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <StudentDetailsModal
        isOpen={isStudentModalOpen}
        onClose={() => setIsStudentModalOpen(false)}
        student={selectedStudent}
      />
    </div>
  );
}

export default InstructorLicenses;
