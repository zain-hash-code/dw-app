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
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchContractors,
  deleteContractor,
  enableContractor,
} from "@/services/admin/contractorService";
import { Button } from "@/components/ui/button";

export function Contractors() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const getContracts = async () => {
      try {
        setLoading(true);
        const result = await fetchContractors();
        console.log(result);

        const contractsData = result.map((item) => ({
          id: item.id,
          name: item.name,
          email: item.email,
          status: item.status,
          phone_number: item.instructor_profile?.phone_number || "N/A",
          plate_number: item.instructor_profile?.plate_number || "N/A",
          license_number: item.instructor_profile?.license_number || "N/A",
          user: item, // Assign the full user object here
        }));

        setData(contractsData);

        console.log(contractsData);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch contracts", error);
        toast({
          title: "Failed to fetch contractors",
          status: "error",
        });
      }
    };

    getContracts();
  }, []);

  const handleDelete = async (contractId) => {
    if (window.confirm("Are you sure you want to delete this contractor?")) {
      try {
        await deleteContractor(contractId);
        window.alert("Contractor disabled successfully");
        const updatedData = data.filter(
          (contract) => contract.id !== contractId
        );
        setData(updatedData);
        toast({
          title: "Contractor disabled successfully",
          description: "Contractor disabled successfully.",
          variant: "success",
        });
        window.location.reload();
      } catch (error) {
        console.error("Failed to disable contractor", error);
        window.alert("Failed to disable contractor");
      }
    }
  };

  const handleEnable = async (contractId) => {
    if (window.confirm("Are you sure you want to enable this contractor?")) {
      try {
        await enableContractor(contractId);
        window.alert("Contractor enabled successfully");
        const updatedData = data.filter(
          (contract) => contract.id !== contractId
        );
        setData(updatedData);
        toast({
          title: "Contractor enabled successfully",
          description: "Contractor enabled successfully.",
          variant: "success",
        });
        window.location.reload();
      } catch (error) {
        console.error("Failed to enable contractor", error);
        window.alert("Failed to enable contractor");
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
          navigate(`/admin/contractors/edit/${row.original.id}`);
        const handleDeleteClick = () => handleDelete(row.original.id);
        const handleEnableClick = () => handleEnable(row.original.id);
        const handleView = () =>
          navigate(`/admin/contractors/view/${row.original.id}`);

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
                  <CardTitle>Contractors</CardTitle>
                  <CardDescription>
                    Manage contractors & their details
                  </CardDescription>
                </div>
                <Button asChild size="sm" className="ml-auto gap-1">
                  <Link to="/admin/contractors/create">
                    <BadgePlus className="h-4 w-4 mr-1" />
                    Create Contractor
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

export default Contractors;
