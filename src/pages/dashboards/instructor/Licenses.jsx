import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Trash2 } from "lucide-react";
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchLicenses,
  deleteLicense,
} from "@/services/instructor/licenseService";
import { LicenseStatusModal } from "./LicenseStatusModal"; // Import LicenseStatusModal
import ServerSideDataTable from "../../../components/custom/dashboard/admin/ServerSideDatatable";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { StudentDetailsModal } from "./StudentDetailsModal";

export function Licenses() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  // Delete confirmation dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [licenseToDelete, setLicenseToDelete] = useState(null);

  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [isNotesDialogOpen, setIsNotesDialogOpen] = useState(false);
  const [notesToShow, setNotesToShow] = useState("");

  useEffect(() => {
    getLicenses();
  }, [currentPage, pageSize]);

  const getLicenses = async (filter = {}) => {
    try {
      setLoading(true);

      // Merge search query with other filters
      const filters = {
        ...filter,
        search: searchQuery || filter.search,
        page: filter.page || currentPage,
        per_page: filter.per_page || pageSize,
      };

      const result = await fetchLicenses(filters);
      setTotalPages(result.last_page);
      setCurrentPage(result.current_page);
      setPageSize(result.per_page);

      // Django API structure
      const licensesData = result.data.map((item) => ({
        id: item.id,
        license_number: item.number || item.license_number,
        assignedTo: item.assigned_to || item.instructor_id,
        instructor: item.instructor?.name || item.instructor?.email || 'N/A',
        fromDate: item.issued_at || item.from_date,
        student: item.student,
        toDate: item.expires_at || item.to_date,
        status: item.status,
        createdAt: item.created || item.created_at,
        updatedAt: item.modified || item.updated_at,
        notes: item.notes || '',
      }));
      setData(licensesData);
    } catch (error) {
      console.error("Failed to fetch licenses", error);
      toast({
        title: "Failed to fetch licenses",
        description: "Could not load license data.",
        variant: "destructive",
      });
      setCurrentPage(1);
      setPageSize(10);
      setTotalPages(0);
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
    getLicenses({ page: 1 });
  };

  const clearSearch = () => {
    setSearchQuery("");
    setCurrentPage(1);
    getLicenses({ page: 1, search: "" });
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
        description: `License ${
          licenseToDelete.license_number || licenseToDelete.id
        } has been deleted`,
      });

      setIsDeleteDialogOpen(false);
      getLicenses(); // Refresh licenses
    } catch (error) {
      console.error("Failed to delete license", error);
      toast({
        title: "Error",
        description: "Failed to delete license",
        variant: "destructive",
      });
    }
  };

  const openStatusModal = (license) => {
    setSelectedLicense(license);
    setIsStatusModalOpen(true);
  };

  // Django license status mapping
  const licenseStatusMap = {
    'Active': { label: "Active", class: "text-green-600 font-medium" },
    'Assigned': { label: "Assigned", class: "text-blue-600 font-medium" },
    'Voided': { label: "Voided", class: "text-red-600 font-medium" },
    'Expired': { label: "Expired", class: "text-orange-600 font-medium" },
    // Legacy numeric values for backward compatibility
    1: { label: "Active", class: "text-green-600 font-medium" },
    2: { label: "Assigned", class: "text-blue-600 font-medium" },
    3: { label: "Voided", class: "text-red-600 font-medium" },
    4: { label: "Expired", class: "text-orange-600 font-medium" },
  };

  const columns = [
    {
      accessorKey: "license_number",
      header: "License Number",
    },
    {
      accessorKey: "instructor",
      header: "Assigned To",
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
      accessorKey: "createdAt",
      header: "Created At",
      cell: ({ row }) => {
        return <div>{row.original.createdAt.split("T")[0]}</div>;
      },
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const license = row.original;
        console.log(license);
        return (
          <div className="flex flex-wrap gap-1 md:flex-nowrap md:space-x-2 md:gap-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => openStatusModal(license)}
              title="View Status"
              className="h-8 px-2 text-xs md:h-auto md:px-3 md:py-2 md:text-sm"
            >
              Status
            </Button>
            {license.student && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedStudent(license.student);
                  setIsStudentModalOpen(true);
                }}
                title="View Student Details"
                className="h-8 px-2 text-xs md:h-auto md:px-3 md:py-2 md:text-sm"
              >
                <span className="hidden sm:inline">View Student</span>
                <span className="sm:hidden">Student</span>
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setNotesToShow(license.notes || "");
                setIsNotesDialogOpen(true);
              }}
              title="View Notes"
              className="h-8 px-2 text-xs md:h-auto md:px-3 md:py-2 md:text-sm"
            >
              Notes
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
                  <CardTitle>Licenses</CardTitle>
                  <CardDescription>Manage licenses</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <div className="w-full lg:w-1/2">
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

                <ServerSideDataTable
                  data={data}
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
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <LicenseStatusModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        license={selectedLicense}
        refreshLicenses={() => getLicenses()}
      />

      <StudentDetailsModal
        isOpen={isStudentModalOpen}
        onClose={() => setIsStudentModalOpen(false)}
        student={selectedStudent}
      />

      {/* Notes Dialog */}
      <Dialog open={isNotesDialogOpen} onOpenChange={setIsNotesDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>License Notes</DialogTitle>
            <DialogDescription>
              Notes for this license (read-only)
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <textarea
              className="w-full min-h-[120px] p-2 border rounded bg-muted text-muted-foreground resize-none"
              value={notesToShow}
              disabled
              readOnly
            />
          </div>
          <DialogFooter>
            <Button onClick={() => setIsNotesDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete License</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete license{" "}
              {licenseToDelete?.license_number || licenseToDelete?.id}? This
              action cannot be undone.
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
    </div>
  );
}

export default Licenses;
