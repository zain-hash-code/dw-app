import { Link } from "react-router-dom";
import {
  Bell,
  CircleUser,
  Home,
  LineChart,
  Menu,
  Package,
  Package2,
  DollarSign,
  CreditCard,
  Activity,
  Users,
  ParkingMeter,
  UserRound,
  Filter,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import { useEffect, useState } from "react";
import { fetchDashboardData, fetchInstructorStats } from "@/services/admin/dashboardService";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DateRangePicker } from "@nextui-org/date-picker";
import { addDays, formatISO } from "date-fns";
import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from "@nextui-org/modal";
export function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState({});
  const [instructorStats, setInstructorStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
 const [dateRange, setDateRange] = useState({
   from: "",
   to: "",
 });
  const getData = async (month = "") => {
    try {
      // Convert dateRange.from and dateRange.to to JavaScript Date objects
       let formattedFromDate, formattedToDate;

       if (dateRange && dateRange.start && dateRange.end) {
         // If dateRange has start and end properties
         const fromDate = new Date(
           dateRange.start.year,
           dateRange.start.month - 1,
           dateRange.start.day
         );

         const toDate = new Date(
           dateRange.end.year,
           dateRange.end.month - 1,
           dateRange.end.day
         );

         formattedFromDate = formatISO(fromDate, { representation: "date" });
         formattedToDate = formatISO(toDate, { representation: "date" });
       } else if (dateRange && dateRange.from && dateRange.to) {
         // If dateRange has from and to properties
         formattedFromDate = formatISO(dateRange.from, {
           representation: "date",
         });
         formattedToDate = formatISO(dateRange.to, { representation: "date" });
       } else {
         // Fallback to default date range if dateRange is not properly structured
        //  do not use dateRange if it is not properly structured, empty it or null

        //  const defaultFromDate = addDays(new Date(), -30);
        //  const defaultToDate = new Date();
         formattedFromDate = null;
         formattedToDate = null;
       }

      // Fetch both dashboard data and instructor stats
      const [data, stats] = await Promise.all([
        fetchDashboardData(month, formattedFromDate, formattedToDate),
        fetchInstructorStats()
      ]);
      
      setDashboardData(data);
      setInstructorStats(stats);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    getData(selectedMonth, dateRange);
  }, [selectedMonth, dateRange]);

  const handleMonthChange = (event) => {
    setSelectedMonth(event.target.value);
  };
  const clearMonth = () => {
    setSelectedMonth("");
    setDateRange({ from: "", to: "" });
    getData("", dateRange); // Fetch data without any month filter
  };
  if (loading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] ">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold md:text-2xl">
                Hello, <span className="font-bold">Admin</span>!
              </h1>
            </div>

            <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
              <Card x-chunk="dashboard-01-chunk-3">
                <CardHeader className="pb-3">
                  <CardTitle>Daily Logs</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    <Skeleton className="h-4 w-3/4" />
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <Skeleton className="h-8 w-1/2 rounded-full" />
                </CardFooter>
              </Card>
              <Card x-chunk="dashboard-01-chunk-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Students
                  </CardTitle>
                  <Skeleton className="h-4 w-4 rounded-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-1/2" />
                  <p className="text-xs text-muted-foreground">
                    <Skeleton className="h-4 w-1/4" />
                  </p>
                </CardContent>
              </Card>
              <Card x-chunk="dashboard-01-chunk-1">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Instructors
                  </CardTitle>
                  <Skeleton className="h-4 w-4 rounded-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-1/2" />
                  <p className="text-xs text-muted-foreground">
                    <Skeleton className="h-4 w-1/4" />
                  </p>
                </CardContent>
              </Card>
              <Card x-chunk="dashboard-01-chunk-2">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Sessions in Last 14 Days
                  </CardTitle>
                  <Skeleton className="h-4 w-4 rounded-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-1/2" />
                  <p className="text-xs text-muted-foreground">
                    <Skeleton className="h-4 w-1/4" />
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
              <div className="col-span-3">
                <Card>
                  <CardHeader className="px-7">
                    <CardTitle>Driving Sessions </CardTitle>
                    <CardDescription>
                      <Skeleton className="h-4 w-3/4" />
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Instructor</TableHead>
                          <TableHead className="hidden sm:table-cell">
                            Session Date
                          </TableHead>
                          <TableHead className="hidden sm:table-cell">
                            Session Time
                          </TableHead>
                          <TableHead className="text-right">Students</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Array.from({ length: 4 }).map((_, index) => (
                          <TableRow key={index} className="bg-secondary/30">
                            <TableCell>
                              <Skeleton className="h-4 w-1/2" />
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <Skeleton className="h-4 w-1/2" />
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <Skeleton className="h-4 w-1/2" />
                            </TableCell>
                            <TableCell className="text-center">
                              <Skeleton className="h-8 w-8 rounded-full" />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>
              <div className="col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Students</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-8">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <div key={index} className="flex items-center gap-4">
                        <Skeleton className="h-9 w-9 rounded-full" />
                        <div className="grid gap-1">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-4 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const renderSelectedAvatars = (pairs) => {
    try {
      const maxVisible = 6;
      // Filter out null students/observing_students first
      const students = pairs.flatMap((pair) => {
        const result = [];
        if (pair.student) result.push(pair.student);
        if (pair.observing_student) result.push(pair.observing_student);
        return result;
      }).filter(student => student != null);
      
      // Create a map of unique students by ID
      const uniqueStudents = students.length > 0 ? 
        [...new Map(students.map(student => [student.id, student])).values()] : [];
      const visibleStudents = uniqueStudents.slice(0, maxVisible);
      const extraCount = uniqueStudents.length - maxVisible;

      return (
        <div className="flex -space-x-0.5 h-auto">
          {visibleStudents.map((student) => (
            <div
              key={student.id}
              className="h-8 w-8 rounded-full bg-gray-300 ring-2 ring-white flex items-center justify-center"
            >
              <span className="text-sm font-semibold text-gray-900">
                {student.first_name.charAt(0)}
              </span>
            </div>
          ))}
          {extraCount > 0 && (
            <div className="h-8 w-8 rounded-full bg-gray-200 ring-2 ring-white flex items-center justify-center">
              <span className="text-sm font-semibold text-gray-900">
                +{extraCount} more
              </span>
            </div>
          )}
        </div>
      );
    } catch (error) {
      console.error("Error rendering avatars:", error);
      return <div className="flex -space-x-0.5 h-auto"></div>;
    }
  };

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 dark:bg-gray-950 gap-4 p-4 lg:gap-6 lg:p-6 transition-colors duration-200">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold md:text-2xl text-gray-900 dark:text-white">
              Hello, <span className="font-bold">Admin</span>!
            </h1>
          </div>

          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            <Card x-chunk="dashboard-01-chunk-3" className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader className="pb-3">
                <CardTitle className="dark:text-white">Daily Logs</CardTitle>
                <CardDescription className="max-w-lg text-balance leading-relaxed dark:text-gray-400">
                  You can now log daily driving session!
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <Button className="dark:bg-blue-600 dark:hover:bg-blue-700">
                  <Link to="/admin/driving-sessions/create">
                    Log a Driving Session
                  </Link>
                </Button>
              </CardFooter>
            </Card>
            <a href="/admin/students" className="block">
              <div className="rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 hover:shadow-sm hover:bg-gray-50/20 transition-all h-full">
                <div className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
                  <h3 className="text-sm font-medium">Total Students</h3>
                  <UserRound className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="p-6 pt-0">
                  <div className="text-2xl font-bold">
                    {instructorStats.total_students_assigned || dashboardData.total_students || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {instructorStats.avg_students_per_instructor ? `${instructorStats.avg_students_per_instructor} avg per instructor` : ''}
                  </p>
                </div>
              </div>
            </a>
            <a href="/admin/instructors" className="block">
              <div
                className="rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-sm
               dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 hover:shadow-sm hover:bg-gray-50/20 transition-all h-full"
              >
                <div className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
                  <h3 className="text-sm font-medium">Total Instructors</h3>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="p-6 pt-0">
                  <div className="text-2xl font-bold">
                    {instructorStats.total_instructors || dashboardData.total_instructors}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {instructorStats.active_instructors || 0} active
                  </p>
                </div>
              </div>
            </a>

            <div
              className="rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-sm
                dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 hover:shadow-sm hover:bg-gray-50/20 transition-all h-full"
            >
              <div className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
                <h3 className="text-sm font-medium">Revenue</h3>
                <Button onClick={() => setIsModalOpen(true)}>
                  <Filter className="w-5 h-5" />
                </Button>
                <Modal
                  isOpen={isModalOpen}
                  onOpenChange={() => setIsModalOpen(false)}
                  placement="top-center"
                >
                  <ModalContent>
                    <ModalHeader>
                      <h3>Filter Revenue</h3>
                    </ModalHeader>
                    <ModalBody>
                      <div className="grid gap-4 py-4">
                        <div className="w-full">
                          <label htmlFor="month" className="col-span-1 mb-4">
                            Select A Month
                          </label>
                          <Input
                            id="month"
                            name="month"
                            type="month"
                            value={selectedMonth}
                            onChange={handleMonthChange}
                            className="col-span-3 mt-2"
                            placeholder="Select Month"
                          />
                        </div>
                      </div>
                      <div className="grid gap-4 py-4">
                        <div className="flex flex-col gap-4">
                          <label htmlFor="dateRange" className="col-span-1">
                            Select A Date Range
                          </label>
                          <DateRangePicker
                            label="Date range (controlled)"
                            value={dateRange}
                            onChange={setDateRange}
                          />
                        </div>
                      </div>
                    </ModalBody>
                    <ModalFooter>
                      <Button
                        onClick={() => {
                          clearMonth();
                        }}
                        variant="secondary"
                      >
                        Clear
                      </Button>
                      <Button
                        onClick={() => {
                          setIsModalOpen(false);
                          getData(selectedMonth, dateRange);
                        }}
                      >
                        Search
                      </Button>
                    </ModalFooter>
                  </ModalContent>
                </Modal>
              </div>
              <div className="p-6 pt-0">
                <div className="text-2xl font-bold">
                  ${instructorStats.total_payments_amount || dashboardData.total_package_price || "0.00"}
                </div>
                <p className="text-xs text-muted-foreground">
                  ${instructorStats.payments_this_month || "0.00"} this month
                </p>
              </div>
            </div>
          </div>

          {/* Additional Instructor Statistics */}
          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            <a href="/admin/driving-sessions" className="block">
              <div className="rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 hover:shadow-sm hover:bg-gray-50/20 transition-all h-full">
                <div className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
                  <h3 className="text-sm font-medium">Driving Sessions</h3>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="p-6 pt-0">
                  <div className="text-2xl font-bold">
                    {instructorStats.total_driving_sessions || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {instructorStats.driving_sessions_this_month || 0} this month
                  </p>
                </div>
              </div>
            </a>

            <div className="rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 hover:shadow-sm hover:bg-gray-50/20 transition-all h-full">
              <div className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
                <h3 className="text-sm font-medium">One-on-One Sessions</h3>
                <UserRound className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="p-6 pt-0">
                <div className="text-2xl font-bold">
                  {instructorStats.total_one_on_one_sessions || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  {instructorStats.one_on_one_sessions_this_month || 0} this month
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 hover:shadow-sm hover:bg-gray-50/20 transition-all h-full">
              <div className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
                <h3 className="text-sm font-medium">Total Payments</h3>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="p-6 pt-0">
                <div className="text-2xl font-bold">
                  ${instructorStats.total_payments_amount || "0.00"}
                </div>
                <p className="text-xs text-muted-foreground">
                  ${instructorStats.payments_this_month || "0.00"} this month
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 hover:shadow-sm hover:bg-gray-50/20 transition-all h-full">
              <div className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
                <h3 className="text-sm font-medium">Active Licenses</h3>
                <Package className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="p-6 pt-0">
                <div className="text-2xl font-bold">
                  {instructorStats.active_licenses || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  {instructorStats.total_licenses || 0} total licenses
                </p>
              </div>
            </div>
          </div>

          {/* Top Performers Section */}
          {instructorStats.top_instructors_by_students && instructorStats.top_instructors_by_students.length > 0 && (
            <div className="grid gap-4 md:grid-cols-3 md:gap-8">
              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="dark:text-white">Top by Students</CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Instructors with most assigned students
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {instructorStats.top_instructors_by_students.slice(0, 5).map((instructor, index) => (
                    <div key={instructor.id} className="flex items-center gap-4">
                      <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                        <span className="text-sm font-semibold text-blue-800 dark:text-blue-200">
                          #{index + 1}
                        </span>
                      </div>
                      <div className="grid gap-1 flex-1">
                        <p className="text-sm font-medium leading-none dark:text-white">
                          {instructor.name}
                        </p>
                        <p className="text-sm text-muted-foreground dark:text-gray-400">
                          {instructor.student_count} students
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="dark:text-white">Top by Sessions</CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Instructors with most sessions conducted
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {instructorStats.top_instructors_by_sessions && instructorStats.top_instructors_by_sessions.slice(0, 5).map((instructor, index) => (
                    <div key={instructor.id} className="flex items-center gap-4">
                      <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                        <span className="text-sm font-semibold text-green-800 dark:text-green-200">
                          #{index + 1}
                        </span>
                      </div>
                      <div className="grid gap-1 flex-1">
                        <p className="text-sm font-medium leading-none dark:text-white">
                          {instructor.name}
                        </p>
                        <p className="text-sm text-muted-foreground dark:text-gray-400">
                          {instructor.session_count} sessions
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
                    Instructors with highest payment amounts
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {instructorStats.top_instructors_by_payments && instructorStats.top_instructors_by_payments.slice(0, 5).map((instructor, index) => (
                    <div key={instructor.id} className="flex items-center gap-4">
                      <div className="h-8 w-8 rounded-full bg-yellow-100 dark:bg-yellow-900 flex items-center justify-center">
                        <span className="text-sm font-semibold text-yellow-800 dark:text-yellow-200">
                          #{index + 1}
                        </span>
                      </div>
                      <div className="grid gap-1 flex-1">
                        <p className="text-sm font-medium leading-none dark:text-white">
                          {instructor.name}
                        </p>
                        <p className="text-sm text-muted-foreground dark:text-gray-400">
                          ${instructor.total_amount}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            <div className="col-span-3">
              <Card>
                <CardHeader className="px-7">
                  <CardTitle>Driving Sessions </CardTitle>
                  <CardDescription>
                    Recent driving sessions for Drive Well.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Instructor</TableHead>
                        <TableHead className="hidden sm:table-cell">
                          Session Date
                        </TableHead>
                        <TableHead className="hidden sm:table-cell">
                          Session Time
                        </TableHead>
                        <TableHead className="text-right">Students</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dashboardData.last_4_driving_sessions && dashboardData.last_4_driving_sessions.length > 0 ? (
                        dashboardData.last_4_driving_sessions.map((session) => (
                          <TableRow key={session.id} className="bg-secondary/30">
                            <TableCell>
                              <div className="font-medium">
                                {session.instructor.name}
                              </div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              {session.session_date}
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              {session.session_start_time}
                            </TableCell>
                            <TableCell className="text-center">
                              {renderSelectedAvatars(session.pairs)}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                            No recent driving sessions found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
            <div className="col-span-1 md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Students</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-8">
                  {dashboardData.recently_added_students && dashboardData.recently_added_students.length > 0 ? (
                    dashboardData.recently_added_students.map((student) => (
                      <div key={student.id} className="flex items-center gap-4">
                        <Avatar className="hidden h-9 w-9 sm:flex">
                          <AvatarImage src="/avatars/01.png" alt="Avatar" />
                          <AvatarFallback>
                            {student.first_name.charAt(0)}
                            {student.last_name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="grid gap-1">
                          <p className="text-sm font-medium leading-none">
                            {student.first_name} {student.last_name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {student.email}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No recent students found
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
