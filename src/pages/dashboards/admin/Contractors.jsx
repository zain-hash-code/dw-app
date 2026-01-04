import { Link, useNavigate } from "react-router-dom";
import { BadgePlus, Users, DollarSign, Activity, TrendingUp } from "lucide-react";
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
  fetchContractorStats,
} from "@/services/admin/contractorService";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function Contractors() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [contractorStats, setContractorStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const getContractors = async () => {
      try {
        setLoading(true);
        const result = await fetchContractors();
        console.log('📥 Contractors data:', result);

        // Handle paginated response
        const contractors = result.results || result;
        
        const contractorsData = contractors.map((item) => ({
          id: item.id,
          name: item.user ? `${item.user.first_name} ${item.user.last_name}` : 'N/A',
          email: item.user?.email || 'N/A',
          phone: item.phone || item.user?.phone || 'N/A',
          hourly_rate: item.hourly_rate || '0.00',
          payment_percentage: item.payment_percentage || '0.00',
          payment_type: item.payment_type || 'N/A',
          student_type: item.student_type || [],
          is_active: item.is_active,
          status: item.status || (item.is_active ? 'Active' : 'Inactive'),
          created: item.created,
          user: item.user, // Keep full user object for actions
        }));

        setData(contractorsData);
        console.log('✅ Processed contractors data:', contractorsData);
        setLoading(false);
      } catch (error) {
        console.error("❌ Failed to fetch contractors", error);
        setLoading(false);
        toast({
          title: "Failed to fetch contractors",
          description: error.response?.data?.detail || error.message || "An error occurred",
          variant: "destructive",
        });
      }
    };

    const getContractorStats = async () => {
      try {
        setStatsLoading(true);
        const stats = await fetchContractorStats();
        console.log('📊 Contractor stats:', stats);
        setContractorStats(stats);
        setStatsLoading(false);
      } catch (error) {
        console.error("❌ Failed to fetch contractor stats", error);
        setStatsLoading(false);
        // Don't show error toast for stats as it's not critical
      }
    };

    getContractors();
    getContractorStats();
  }, [toast]);

  const handleDelete = async (contractorId) => {
    if (window.confirm("Are you sure you want to delete this contractor?")) {
      try {
        await deleteContractor(contractorId);
        const updatedData = data.filter(
          (contractor) => contractor.id !== contractorId
        );
        setData(updatedData);
        toast({
          title: "Contractor deleted successfully",
          description: "The contractor has been removed from the system.",
          variant: "success",
        });
      } catch (error) {
        console.error("❌ Failed to delete contractor", error);
        toast({
          title: "Failed to delete contractor",
          description: error.response?.data?.detail || error.message || "An error occurred",
          variant: "destructive",
        });
      }
    }
  };

  const handleEnable = async (contractorId) => {
    if (window.confirm("Are you sure you want to activate this contractor?")) {
      try {
        await enableContractor(contractorId);
        // Refresh the data
        const result = await fetchContractors();
        const contractors = result.results || result;
        const contractorsData = contractors.map((item) => ({
          id: item.id,
          name: item.user ? `${item.user.first_name} ${item.user.last_name}` : 'N/A',
          email: item.user?.email || 'N/A',
          phone: item.phone || item.user?.phone || 'N/A',
          hourly_rate: item.hourly_rate || '0.00',
          payment_percentage: item.payment_percentage || '0.00',
          payment_type: item.payment_type || 'N/A',
          student_type: item.student_type || [],
          is_active: item.is_active,
          status: item.status || (item.is_active ? 'Active' : 'Inactive'),
          created: item.created,
          user: item.user,
        }));
        setData(contractorsData);
        
        toast({
          title: "Contractor activated successfully",
          description: "The contractor is now active in the system.",
          variant: "success",
        });
      } catch (error) {
        console.error("❌ Failed to activate contractor", error);
        toast({
          title: "Failed to activate contractor",
          description: error.response?.data?.detail || error.message || "An error occurred",
          variant: "destructive",
        });
      }
    }
  };

  const columns = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <div className="font-medium text-left">
          {row.original.name}
        </div>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <div className="text-sm text-gray-600 dark:text-gray-300">
          {row.original.email}
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => (
        <div className="text-sm text-gray-600 dark:text-gray-300">
          {row.original.phone}
        </div>
      ),
    },
    {
      accessorKey: "hourly_rate",
      header: "Hourly Rate",
      cell: ({ row }) => (
        <div className="text-sm font-medium">
          ${row.original.hourly_rate}
        </div>
      ),
    },
    {
      accessorKey: "payment_type",
      header: "Payment Type",
      cell: ({ row }) => (
        <Badge variant="outline" className="text-xs">
          {row.original.payment_type}
        </Badge>
      ),
    },
    {
      accessorKey: "student_type",
      header: "Student Types",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.student_type.map((type, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {type.replace('_', ' ')}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const isActive = row.original.is_active;
        return (
          <Badge variant={isActive ? "default" : "secondary"}>
            {isActive ? "Active" : "Inactive"}
          </Badge>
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
            <Button size="sm" onClick={handleView}>View</Button>
            <Button size="sm" variant="outline" onClick={handleEdit}>
              Edit
            </Button>
            {!row.original.is_active ? (
              <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600" onClick={handleEnableClick}>
                Activate
              </Button>
            ) : (
              <Button size="sm" variant="destructive" onClick={handleDeleteClick}>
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
        <main className="flex flex-1 flex-col bg-muted/40 dark:bg-gray-950 gap-4 p-4 lg:gap-6 lg:p-6 max-w-full overflow-hidden">
          
          {/* Statistics Cards */}
          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium dark:text-white">Total Contractors</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <>
                    <div className="text-2xl font-bold dark:text-white">
                      {contractorStats.total_contractors || 0}
                    </div>
                    <p className="text-xs text-muted-foreground dark:text-gray-400">
                      {contractorStats.active_contractors || 0} active
                    </p>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium dark:text-white">Students Assigned</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <>
                    <div className="text-2xl font-bold dark:text-white">
                      {contractorStats.total_students_assigned || 0}
                    </div>
                    <p className="text-xs text-muted-foreground dark:text-gray-400">
                      {contractorStats.avg_students_per_contractor || 0} avg per contractor
                    </p>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium dark:text-white">Total Payments</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <>
                    <div className="text-2xl font-bold dark:text-white">
                      ${contractorStats.total_payments_amount || "0.00"}
                    </div>
                    <p className="text-xs text-muted-foreground dark:text-gray-400">
                      ${contractorStats.payments_this_month || "0.00"} this month
                    </p>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium dark:text-white">Avg Hourly Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <>
                    <div className="text-2xl font-bold dark:text-white">
                      ${contractorStats.avg_hourly_rate || "0.00"}
                    </div>
                    <p className="text-xs text-muted-foreground dark:text-gray-400">
                      Range: ${contractorStats.min_hourly_rate || "0.00"} - ${contractorStats.max_hourly_rate || "0.00"}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Top Performers Section */}
          {contractorStats.top_contractors_by_students && contractorStats.top_contractors_by_students.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="dark:text-white">Top by Students</CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Contractors with most assigned students
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {contractorStats.top_contractors_by_students.slice(0, 5).map((contractor, index) => (
                    <div key={contractor.id} className="flex items-center gap-4">
                      <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                        <span className="text-sm font-semibold text-blue-800 dark:text-blue-200">
                          #{index + 1}
                        </span>
                      </div>
                      <div className="grid gap-1 flex-1">
                        <p className="text-sm font-medium leading-none dark:text-white">
                          {contractor.name}
                        </p>
                        <p className="text-sm text-muted-foreground dark:text-gray-400">
                          {contractor.student_count} students
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="dark:text-white">Top by Payments</CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Contractors with highest payment amounts
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {contractorStats.top_contractors_by_payments && contractorStats.top_contractors_by_payments.slice(0, 5).map((contractor, index) => (
                    <div key={contractor.id} className="flex items-center gap-4">
                      <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                        <span className="text-sm font-semibold text-green-800 dark:text-green-200">
                          #{index + 1}
                        </span>
                      </div>
                      <div className="grid gap-1 flex-1">
                        <p className="text-sm font-medium leading-none dark:text-white">
                          {contractor.name}
                        </p>
                        <p className="text-sm text-muted-foreground dark:text-gray-400">
                          ${contractor.total_amount}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="dark:text-white">Top by Rate</CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Contractors with highest hourly rates
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {contractorStats.top_contractors_by_hourly_rate && contractorStats.top_contractors_by_hourly_rate.slice(0, 5).map((contractor, index) => (
                    <div key={contractor.id} className="flex items-center gap-4">
                      <div className="h-8 w-8 rounded-full bg-yellow-100 dark:bg-yellow-900 flex items-center justify-center">
                        <span className="text-sm font-semibold text-yellow-800 dark:text-yellow-200">
                          #{index + 1}
                        </span>
                      </div>
                      <div className="grid gap-1 flex-1">
                        <p className="text-sm font-medium leading-none dark:text-white">
                          {contractor.name}
                        </p>
                        <p className="text-sm text-muted-foreground dark:text-gray-400">
                          ${contractor.hourly_rate}/hr
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Main Contractors Table */}
          <div className="w-full max-w-full overflow-hidden">
            <Card className="xl:col-span-2 max-w-full overflow-hidden dark:bg-gray-800 dark:border-gray-700">
              <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 max-w-full overflow-hidden">
                <div className="grid gap-2">
                  <CardTitle className="dark:text-white">Contractors</CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Manage contractors & their details
                  </CardDescription>
                </div>
                <Button asChild size="sm" className="gap-1 whitespace-nowrap">
                  <Link to="/admin/contractors/create">
                    <BadgePlus className="h-4 w-4 mr-1" />
                    Create Contractor
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="max-w-full overflow-hidden">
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
