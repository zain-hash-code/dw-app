import { Link, useNavigate } from "react-router-dom";
import { Eye, BadgePlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
import DataTable from "@/components/custom/dashboard/instructor/DataTable";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchPendingStudents,
  fetchPendingStudent,
  transferPendingStudent, // Import the transfer function
  archivePendingStudent,
} from "@/services/instructor/pendingStudentService";

export function PendingStudents() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]); // State for filtered data
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(""); // State for search input
  const { toast } = useToast();

  // Django uses string status values
  const statusMapping = {
    'PENDING': "Pending",
    'ACTIVE': "Active",
    'INACTIVE': "Inactive",
    'TRANSFERRED': "Transferred",
    'DELETED': "Deleted",
  };

  useEffect(() => {
    const getPendingStudents = async () => {
      try {
        setLoading(true);
        const result = await fetchPendingStudents();
        
        // Django API structure
        const pendingStudentsData = result.pending_students.map((item) => ({
          id: item.id,
          first_name: item.first_name,
          last_name: item.last_name,
          email: item.email || "N/A",
          phone: item.phone || "N/A",
          city: item.city || "N/A",
          status: item.status || "Pending",
          status_display: item.status_display || "Pending",
          // Django doesn't have a single 'package' field, it has packages array
          package: item.packages && item.packages.length > 0 
            ? item.packages.map(pkg => pkg.package_type_display || pkg.package_type).join(", ")
            : "N/A",
        }));
        setData(pendingStudentsData);
        setFilteredData(pendingStudentsData);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch pending students", error);
        toast({
          title: "Failed to fetch pending students",
          description: error.response?.data?.detail || error.message,
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    getPendingStudents();
  }, [toast]);

  useEffect(() => {
    // Filter data based on search input
    const filtered = data.filter(
      (student) =>
        student.first_name?.toLowerCase().includes(search.toLowerCase()) ||
        student.last_name?.toLowerCase().includes(search.toLowerCase()) ||
        student.city?.toLowerCase().includes(search.toLowerCase()) ||
        student.email?.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredData(filtered);
  }, [search, data]);

  const handleView = async (pendingStudentId) => {
    try {
      const pendingStudent = await fetchPendingStudent(pendingStudentId);
      navigate(`/instructor/pending-students/view/${pendingStudent.id}`, {
        state: { pendingStudent },
      });
    } catch (error) {
      console.error("Failed to fetch pending student details", error);
      toast({
        title: "Failed to fetch pending student details",
        status: "error",
      });
    }
  };

  const handleArchive = async (id) => {
    try {
      if (window.confirm("Are you sure you want to delete this student?")) {
        await archivePendingStudent(id);
        toast({
          title: "Success",
          description: "Student delete successfully.",
          status: "success",
        });

        setData(data.filter((student) => student.id !== id));
        setFilteredData(filteredData.filter((student) => student.id !== id));
      }
    } catch (error) {
      console.error("Failed to archive student", error);
      toast({
        title: "Failed to archive student",
        status: "error",
      });
    }
  };

  const handleTransfer = async (pendingStudentId) => {
    if (
      window.confirm(
        "Are you sure you want to transfer this student to your students?"
      )
    ) {
      try {
        await transferPendingStudent(pendingStudentId);
        toast({
          title: "Success",
          description: "Student transferred successfully.",
          status: "success",
        });

        // Remove the transferred student from the state
        setData(data.filter((student) => student.id !== pendingStudentId));
        setFilteredData(
          filteredData.filter((student) => student.id !== pendingStudentId)
        );
      } catch (error) {
        console.error("Failed to transfer student", error);
        toast({
          title: "Failed to transfer student",
          status: "error",
        });
      }
    }
  };

  const columns = [
    {
      accessorKey: "first_name",
      header: "Full Name",
      cell: ({ row }) => {
        return `${row.original.first_name} ${row.original.last_name}`;
      },
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "phone",
      header: "Phone",
    },
    {
      accessorKey: "city",
      header: "City",
    },
    {
      accessorKey: "package",
      header: "Package",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        const statusLabel = row.original.status_display || statusMapping[status] || status;
        return <Badge>{statusLabel}</Badge>;
      },
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        return (
          <div className="flex flex-wrap gap-1 md:flex-nowrap md:space-x-2 md:gap-0">
            <Button
              variant="secondary"
              onClick={() => handleTransfer(row.original.id)}
              title="Transfer to My Students"
              className="h-8 px-2 text-xs md:h-auto md:px-4 md:py-2 md:text-sm"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={16}
                height={16}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-circle-fading-arrow-up w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2"
              >
                <path d="M12 2a10 10 0 0 1 7.38 16.75" />
                <path d="m16 12-4-4-4 4" />
                <path d="M12 16V8" />
                <path d="M2.5 8.875a10 10 0 0 0-.5 3" />
                <path d="M2.83 16a10 10 0 0 0 2.43 3.4" />
                <path d="M4.636 5.235a10 10 0 0 1 .891-.857" />
                <path d="M8.644 21.42a10 10 0 0 0 7.631-.38" />
              </svg>
              <span className="hidden sm:inline">Transfer to My Students</span>
              <span className="sm:hidden">Transfer</span>
            </Button>
            <Button
              variant="danger"
              className="bg-destructive text-white h-8 px-2 text-xs md:h-auto md:px-4 md:py-2 md:text-sm"
              onClick={() => handleArchive(row.original.id)}
              title="Delete Student"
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
              <CardHeader className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
                <div className="grid gap-2">
                  <CardTitle>Pending Students</CardTitle>
                  <CardDescription className="md:block">
                    Manage pending students & their details
                  </CardDescription>
                </div>
                <div className="flex w-full lg:w-auto">
                  <Input
                    placeholder="Search by name or city"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full lg:w-72"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/instructor/pending-students`}
                  data={filteredData} // Use filtered data for the table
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

export default PendingStudents;
