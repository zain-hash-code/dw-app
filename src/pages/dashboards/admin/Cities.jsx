import { Link } from "react-router-dom";
import { BadgePlus, Filter } from "lucide-react";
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
import { fetchCities, deleteCity } from "@/services/admin/cityService";
import { Badge } from "@/components/ui/badge";
import { MultiSelect } from "@/components/ui/multi-select";
import { CityModal } from "./CityModal";

export function Cities() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCity, setCurrentCity] = useState(null);
  const [selectedStates, setSelectedStates] = useState([]);
  const [filters, setFilters] = useState({});

  // State options for filtering
  const stateOptions = [
    { value: "VA", label: "Virginia (VA)" },
    { value: "MD", label: "Maryland (MD)" },
    { value: "DC", label: "District of Columbia (DC)" },
    { value: "WV", label: "West Virginia (WV)" },
    { value: "PA", label: "Pennsylvania (PA)" },
  ];

  useEffect(() => {
    getCities();
  }, [filters]);

  const getCities = async () => {
    try {
      setLoading(true);
      
      // Build query parameters
      const queryParams = {
        ordering: 'name',
        ...filters
      };
      
      const result = await fetchCities(queryParams);
      console.log('✅ Cities fetched:', result);

      // Handle paginated response
      const cities = result.results || result;
      
      const citiesData = cities.map((item) => ({
        id: item.id,
        name: item.name,
        state: item.state,
        is_active: item.is_active,
        created: item.created,
        modified: item.modified,
      }));
      
      setData(citiesData);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch cities", error);
      toast({
        title: "Failed to fetch cities",
        description: error.response?.data?.detail || error.message || "Failed to fetch cities",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  const handleDelete = async (cityId) => {
    if (window.confirm("Are you sure you want to delete this city?")) {
      try {
        setLoading(true);
        await deleteCity(cityId);
        
        const updatedData = data.filter((city) => city.id !== cityId);
        setData(updatedData);
        
        toast({
          title: "Success",
          description: "City deleted successfully.",
          variant: "default",
        });
      } catch (error) {
        console.error("Failed to delete city", error);
        toast({
          title: "Error",
          description: error.response?.data?.detail || error.message || "Failed to delete city",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }
  };

  const refreshCities = async () => {
    await getCities();
  };

  const openCreateModal = () => {
    setCurrentCity(null);
    setIsModalOpen(true);
  };

  const openEditModal = (city) => {
    setCurrentCity(city);
    setIsModalOpen(true);
  };

  const handleStateFilterChange = (selectedValues) => {
    setSelectedStates(selectedValues);
    
    const newFilters = { ...filters };
    if (selectedValues.length > 0) {
      newFilters.state = selectedValues.join(',');
    } else {
      delete newFilters.state;
    }
    setFilters(newFilters);
  };

  const clearFilters = () => {
    setSelectedStates([]);
    setFilters({});
  };

  const columns = [
    {
      accessorKey: "name",
      header: "City Name",
      cell: ({ row }) => (
        <div className="font-medium dark:text-white">
          {row.original.name}
        </div>
      ),
    },
    {
      accessorKey: "state",
      header: "State",
      cell: ({ row }) => (
        <div className="font-medium dark:text-white">
          {row.original.state}
        </div>
      ),
    },
    {
      accessorKey: "is_active",
      header: "Status",
      cell: ({ row }) => (
        <Badge
          variant={row.original.is_active ? "default" : "secondary"}
          className={row.original.is_active ? "bg-green-600 dark:bg-green-700" : "bg-gray-500 dark:bg-gray-600"}
        >
          {row.original.is_active ? "Active" : "Inactive"}
        </Badge>
      ),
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
              className="dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white"
            >
              Edit
            </Button>
            <Button
              variant="destructive"
              onClick={() => handleDelete(row.original.id)}
              className="dark:bg-red-600 dark:hover:bg-red-700"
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
        <main className="flex flex-1 flex-col bg-muted/40 dark:bg-gray-950 gap-4 p-4 lg:gap-6 lg:p-6 transition-colors duration-200">
          <div className="w-full">
            <Card className="xl:col-span-2 dark:bg-gray-800 dark:border-gray-700">
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle className="dark:text-white">Cities</CardTitle>
                  <CardDescription className="hidden md:block dark:text-gray-400">
                    Manage cities for your organization
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {/* State Filter */}
                  <MultiSelect
                    options={stateOptions}
                    onValueChange={handleStateFilterChange}
                    placeholder="Filter by state"
                    defaultValue={selectedStates}
                    className="w-[200px]"
                  />
                  
                  {/* Clear Filters */}
                  {selectedStates.length > 0 && (
                    <Button variant="outline" onClick={clearFilters} className="dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-white">
                      <Filter className="h-4 w-4 mr-1" />
                      Clear Filters
                    </Button>
                  )}
                  
                  <Button
                    size="sm"
                    className="gap-1 dark:bg-blue-600 dark:hover:bg-blue-700"
                    onClick={openCreateModal}
                  >
                    <BadgePlus className="h-4 w-4 mr-1" />
                    Create City
                  </Button>
                </div>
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
