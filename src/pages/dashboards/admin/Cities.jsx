import { Link } from "react-router-dom";
import { BadgePlus } from "lucide-react";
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
import DataTable from "@/components/custom/dashboard/admin/DataTable";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
// TODO: API endpoint not available yet - commenting out until backend is ready
// import { fetchCities, deleteCity } from "@/services/admin/cityService";
import { Badge } from "@/components/ui/badge";
import { CityModal } from "./CityModal"; // Import CityModal

export function Cities() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [fullData, setFullData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCity, setCurrentCity] = useState(null);

  useEffect(() => {
    // TODO: API endpoint not available yet - commenting out until backend is ready
    setLoading(false);
    setData([]);
    setFullData([]);
    // const getCities = async () => {
    //   try {
    //     setLoading(true);
    //     const result = await fetchCities();
    //     console.log(result);
    //     setFullData(result);
    //     const citiesData = result.map((item) => ({
    //       id: item.id,
    //       name: item.name,
    //     }));
    //     setData(citiesData);
    //     setLoading(false);
    //   } catch (error) {
    //     console.error("Failed to fetch cities", error);
    //     toast({
    //       title: "Failed to fetch cities",
    //       status: "error",
    //     });
    //   }
    // };

    // getCities();
  }, []);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    const searchTerm = e.target.value.toLowerCase();
    const filtered = fullData.filter((city) =>
      city.name.toLowerCase().includes(searchTerm)
    );
    setData(filtered);
  };

  const handleDelete = async (cityId) => {
    // TODO: API endpoint not available yet - commenting out until backend is ready
    toast({
      title: "City API not available",
      description: "City API endpoint is not available yet.",
      variant: "destructive",
    });
    // if (window.confirm("Are you sure you want to delete this city?")) {
    //   try {
    //     await deleteCity(cityId);
    //     window.alert("City deleted successfully");
    //     const updatedData = data.filter((city) => city.id !== cityId);
    //     setData(updatedData);
    //     toast({
    //       title: "City deleted successfully",
    //       description: "City deleted successfully.",
    //     });
    //     window.location.reload();
    //   } catch (error) {
    //     console.error("Failed to delete city", error);
    //     window.alert("Failed to delete city");
    //   }
    // }
  };

  const refreshCities = async () => {
    // TODO: API endpoint not available yet - commenting out until backend is ready
    // const result = await fetchCities();
    // setData(result);
    setData([]);
  };

  const openCreateModal = () => {
    setCurrentCity({ name: "" });
    setIsModalOpen(true);
  };

  const openEditModal = (city) => {
    setCurrentCity(city);
    setIsModalOpen(true);
  };

  const columns = [
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        return (
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => openEditModal(row.original)}
            >
              Edit
            </Button>
            <Button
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
              <CardHeader className="flex flex-row justify-between items-center">
                <div className="grid gap-2">
                  <CardTitle>Cities</CardTitle>
                  <CardDescription>Manage cities</CardDescription>
                </div>
                <Button
                  size="sm"
                  className="ml-auto gap-1"
                  onClick={openCreateModal}
                >
                  <BadgePlus className="h-4 w-4 mr-1" />
                  Create City
                </Button>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/verifications/`}
                  data={data}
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
      <CityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentCity={currentCity}
        refreshCities={refreshCities}
      />
    </div>
  );
}

export default Cities;
