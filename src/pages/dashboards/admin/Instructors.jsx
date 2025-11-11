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
import {
  fetchInstructors,
  deleteInstructor,
  enableInstructor,
} from "@/services/admin/instructorService";
import { Button } from "@/components/ui/button";

export function Instructors() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const getInstructors = async () => {
      try {
        setLoading(true);
        const result = await fetchInstructors();
        console.log(result);

        const instructorsData = result.map((item) => ({
          id: item.id,
          name: item.user.name,
          email: item.user.email,
          status: item.user.status,
          phone_number: item.phone_number || "N/A",
          plate_number: item.plate_number || "N/A",
          license_number: item.license_number || "N/A",
          user: item.user,
        }));
        setData(instructorsData);

        console.log(instructorsData);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch instructors", error);
        toast({
          title: "Failed to fetch instructors",
          status: "error",
        });
      }
    };

    getInstructors();
  }, []);

  const handleDelete = async (instructorId) => {
    if (window.confirm("Are you sure you want to delete this instructor?")) {
      try {
        await deleteInstructor(instructorId);
        window.alert("Instructor disabled successfully");
        const updatedData = data.filter(
          (instructor) => instructor.id !== instructorId
        );
        setData(updatedData);
        toast({
          title: "Instructor disabled successfully",
          description: "Instructor disabled successfully.",
          variant: "success",
        });
        window.location.reload();
      } catch (error) {
        console.error("Failed to disable instructor", error);
        window.alert("Failed to disable instructor");
      }
    }
  };

  const handleEnable = async (instructorId) => {
    if (window.confirm("Are you sure you want to enable this instructor?")) {
      try {
        await enableInstructor(instructorId);
        window.alert("Instructor enabled successfully");
        const updatedData = data.filter(
          (instructor) => instructor.id !== instructorId
        );
        setData(updatedData);
        toast({
          title: "Instructor enabled successfully",
          description: "Instructor enabled successfully.",
          variant: "success",
        });
        window.location.reload();
      } catch (error) {
        console.error("Failed to enable instructor", error);
        window.alert("Failed to enable instructor");
      }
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
    },
    {
      accessorKey: "phone_number",
      header: "Phone",
    },
    {
      accessorKey: "plate_number",
      header: "Plate Number",
    },
    {
      accessorKey: "license_number",
      header: "License Number",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        return (
          <div className="flex space-x-2">
            <Badge variant="secondary">
              {row.original.status == 1 ? "Active" : "Disabled"}
            </Badge>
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
        const handleDeleteClick = () => handleDelete(row.original.id);
        const handleEnableClick = () => handleEnable(row.original.id);
        const handleView = () =>
          navigate(`/admin/instructors/view/${row.original.id}`);

        return (
          <div className="flex space-x-2">
            <Button onClick={handleView}>View</Button>
            <Button variant="outline" onClick={handleEdit}>
              Edit
            </Button>
            {row.original.user.status === 0 && (
              <Button className="bg-emerald-500" onClick={handleEnableClick}>
                Enable
              </Button>
            )}
            {row.original.user.status === 1 && (
              <Button variant="destructive" onClick={handleDeleteClick}>
                Delete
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
    </div>
  );
}

export default Instructors;
