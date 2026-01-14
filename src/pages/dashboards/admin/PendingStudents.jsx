import { Link, useNavigate } from "react-router-dom";
import {
  BadgePlus,
  Download,
  FileSignature,
  Copy,
  Loader2,
  MoreHorizontal,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import ServerSideDataTable from "../../../components/custom/dashboard/admin/ServerSideDatatable";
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
import { Input } from "@/components/ui/input";

import {
  fetchPendingStudents,
  deleteStudent,
  exportStudents,
} from "@/services/admin/studentService";
import { format } from "date-fns";

export function PendingStudents() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    getStudents();
  }, []);

  const getStudents = async (filters = {}) => {
    try {
      setLoading(true);
      // Call pending students API without any params
      const result = await fetchPendingStudents(filters);
      setTotalPages(result.last_page);
      setCurrentPage(result.current_page);
      setPageSize(result.per_page);
      const studentsData = result.data.map((item) => ({
        id: item.id,
        first_name: item.first_name,
        last_name: item.last_name,
        email: item.email,
        phone: item.phone || "N/A",
        date_of_birth: item.date_of_birth
          ? format(new Date(item.date_of_birth), "yyyy-dd-MM")
          : "N/A",
        payment_methods: item.payment_methods || [],
        guardian_name: item.guardian_name,
        learner_permit_number: item.learner_permit_number,
        certificate_date: item.certificate_date || "N/A",
        permit_expiration_date: item.permit_expiration_date || "N/A",
        zip_code: item.zip_code || "N/A",
        middle_name: item.middle_name || "N/A",
        certificate_number: item.certificate_number || "N/A",
        city: item.city || "N/A",
        instructor: item.instructor || "N/A",
        status: item.status,
        status_display: item.status_display,
      }));
      setData(studentsData);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch pending students", error);
      toast({
        title: "Failed to fetch pending students",
        status: "error",
      });
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchFilteredData({
      page,
      pageSize,
    });
  };

  const fetchFilteredData = (filters) => {
    const filterParams = {
      search: search || undefined,
      page: filters.page || currentPage,
      per_page: filters.pageSize || pageSize,
    };

    Object.keys(filterParams).forEach(
      (key) => filterParams[key] === undefined && delete filterParams[key],
    );

    getStudents(filterParams);
  };

  const handlePageSizeChange = (newPageSize) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
    fetchFilteredData({
      page: 1,
      pageSize: newPageSize,
    });
  };

  const handleSearchChange = (e) => {
    const searchTerm = e.target.value;
    setSearch(searchTerm);
    setCurrentPage(1);
    fetchFilteredData({
      search: searchTerm,
      page: 1,
      pageSize,
    });
  };

  const handleDelete = async (studentId) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        await deleteStudent(studentId);
        toast({
          title: "Student deleted successfully",
          description: "Student deleted successfully.",
        });
        setData((prevData) =>
          prevData.filter((student) => student.id !== studentId),
        );
        getStudents({ page: currentPage, per_page: pageSize, search });
      } catch (error) {
        console.error("Failed to delete student", error);
        toast({
          title: "Failed to delete student",
          description: "Failed to delete student.",
          variant: "error",
        });
      }
    }
  };

  const handleExportStudents = async () => {
    try {
      const response = await exportStudents();
      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "pending-students.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast({
        title: "Export Successful",
        description: "Pending students data has been exported successfully.",
      });
    } catch (error) {
      console.error("Failed to export students", error);
      toast({
        title: "Failed to Export Students",
        description: "There was an error exporting the students data.",
        variant: "error",
      });
    }
  };

  const columns = [
    {
      accessorKey: "first_name",
      header: "First Name",
    },
    {
      accessorKey: "last_name",
      header: "Last Name",
    },
    {
      accessorKey: "email",
      header: "Email",
      meta: { hideOnMobile: true },
    },
    {
      accessorKey: "phone",
      header: "Phone",
    },
    {
      accessorKey: "payment_methods",
      header: "Payment Method",
      meta: { hideOnMobile: true, align: "left" },
      cell: ({ row }) => {
        const paymentMethods = row.original.payment_methods || [];

        return (
          <div className="flex flex-wrap gap-1">
            {paymentMethods.length > 0 ? (
              paymentMethods.map((method, index) => (
                <Badge key={index} variant="success">
                  {method}
                </Badge>
              ))
            ) : (
              <span className="text-gray-500">N/A</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "status_display",
      header: "Status",
      cell: ({ row }) => {
        return (
          <Badge variant="warning">
            {row.original.status_display || "Pending"}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleView = () =>
          navigate(`/admin/students/view/${row.original.id}`);
        const handleEdit = () =>
          navigate(`/admin/students/edit/${row.original.id}`);
        const handleDeleteClick = () => handleDelete(row.original.id);

        return (
          <div className="flex space-x-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Student Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={handleView}>View</DropdownMenuItem>
                  <DropdownMenuItem onClick={handleEdit}>Edit</DropdownMenuItem>
                  <DropdownMenuItem onClick={handleDeleteClick}>
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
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
              <CardHeader className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
                <div className="grid gap-2">
                  <CardTitle>Pending Students</CardTitle>
                  <CardDescription className="md:block">
                    Manage pending students & their details
                  </CardDescription>
                </div>
                <div className="flex flex-col md:flex-row gap-3 w-full lg:w-auto">
                  <Input
                    placeholder="Search by name or permit number"
                    value={search}
                    onChange={handleSearchChange}
                    className="w-full lg:w-72"
                  />
                  <div className="flex gap-2 w-full md:w-auto">
                    <Button
                      size="sm"
                      className="flex-1 md:flex-none gap-1"
                      onClick={handleExportStudents}
                    >
                      <Download className="h-4 w-4 mr-1" /> Export to CSV
                    </Button>
                    <Button size="sm" className="flex-1 md:flex-none gap-1">
                      <Link
                        to="/admin/students/create"
                        className="flex items-center gap-x-2"
                      >
                        <BadgePlus className="h-4 w-4 mr-1" />
                        Create Student
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ServerSideDataTable
                  link={`/verifications/`}
                  data={data}
                  columns={columns}
                  loading={loading}
                  totalPages={totalPages}
                  currentPage={currentPage}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                  pageSize={pageSize}
                />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

export default PendingStudents;
