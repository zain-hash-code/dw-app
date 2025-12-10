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
  MoveDiagonal,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
import { useEffect, useState } from "react";
import { fetchDashboardData } from "@/services/instructor/dashboardService";
import { fetchProfile } from "@/services/instructor/profileService";
import { Skeleton } from "@/components/ui/skeleton";
import SignatureAlert from "@/components/custom/dashboard/instructor/SignatureAlert";
import CalendarWidget from "@/components/custom/dashboard/instructor/CalendarWidget";
import useUserStore from "@/services/stores/userStore";
import useSessionCountStore from "@/services/stores/sessionCountStore";
import { fetchStudents } from "@/services/instructor/studentService";
export function InstructorDashboard() {
  const [dashboardData, setDashboardData] = useState({});
  const [loading, setLoading] = useState(true);
  const [hasSignature, setHasSignature] = useState(false);
  const [checkingSignature, setCheckingSignature] = useState(true);
  const [user] = useUserStore((state) => [state.user]);
  const [dateFilter, setDateFilter] = useState("all"); // "all", "week", "month", "year"
  
  // Session count store
  const { setSessionCounts, setLoading: setSessionCountLoading, isLoaded: sessionCountsLoaded } = useSessionCountStore();

  useEffect(() => {
    const getData = async () => {
      try {
        setLoading(true);
        const data = await fetchDashboardData(dateFilter);
        setDashboardData(data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
        setLoading(false);
      }
    };
    console.log(user);
    getData();
  }, [dateFilter]);

  // Load session counts on dashboard mount (only once)
  useEffect(() => {
    const loadSessionCounts = async () => {
      if (sessionCountsLoaded) {
        console.log('📊 Session counts already loaded, skipping...');
        return;
      }

      try {
        console.log('📊 Loading session counts for instructor...');
        setSessionCountLoading(true);
        
        // Fetch ALL students with their driving sessions (this API includes driving_sessions array)
        const studentsResponse = await fetchStudents({ 
          page_size: 1000  // Large number to get all students
        });
        
        console.log('📊 Fetched students with sessions:', studentsResponse);
        
        // Count driving sessions per student
        const sessionCounts = new Map();
        
        if (studentsResponse.data && Array.isArray(studentsResponse.data)) {
          studentsResponse.data.forEach(student => {
            if (student.driving_sessions && Array.isArray(student.driving_sessions)) {
              // Each entry in driving_sessions array represents one session participation
              const sessionCount = student.driving_sessions.length;
              sessionCounts.set(student.id, sessionCount);
              console.log(`📊 Student ${student.first_name} ${student.last_name} (${student.id}): ${sessionCount} sessions`);
            } else {
              // Student has no driving sessions
              sessionCounts.set(student.id, 0);
            }
          });
        }
        
        console.log('📊 Calculated session counts:', sessionCounts);
        
        // Store in Zustand
        setSessionCounts(sessionCounts);
        
      } catch (error) {
        console.error('❌ Failed to load session counts:', error);
        setSessionCountLoading(false);
      }
    };

    loadSessionCounts();
  }, []); // Only run once on mount

  // Check if instructor has signature
  useEffect(() => {
    const checkSignature = async () => {
      try {
        setCheckingSignature(true);
        const profile = await fetchProfile();
        // Check if signature_path exists and is not empty
        const signaturePath = profile.signature_path || "";
        setHasSignature(signaturePath !== "" && signaturePath !== null && signaturePath !== undefined);
        setCheckingSignature(false);
      } catch (error) {
        console.error("Failed to check signature", error);
        setHasSignature(false);
        setCheckingSignature(false);
      }
    };
    checkSignature();
  }, []);

  // Calculate filtered counts based on date filter
  const getFilteredCount = (totalCount, dateField) => {
    if (dateFilter === "all") return totalCount;
    
    const now = new Date();
    let cutoffDate = new Date();
    
    switch (dateFilter) {
      case "week":
        cutoffDate.setDate(now.getDate() - 7);
        break;
      case "month":
        cutoffDate.setMonth(now.getMonth() - 1);
        break;
      case "year":
        cutoffDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        return totalCount;
    }
    
    // For now, we'll filter on frontend if we have the raw data
    // Otherwise return total count (backend filtering would be better)
    return totalCount;
  };

  if (loading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col bg-muted/40 dark:bg-gray-950 gap-4 p-4 lg:gap-6 lg:p-6 transition-colors duration-200">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold md:text-2xl text-gray-900 dark:text-white">
                Hello, <span className="font-bold">{user?.first_name || 'Instructor'}</span>!
              </h1>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-6 lg:gap-8">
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

            <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 md:gap-6 lg:gap-8">
              <div className="col-span-full md:col-span-1 lg:col-span-1 xl:col-span-2">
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
              <div className="col-span-full md:col-span-1 lg:col-span-1 xl:col-span-2">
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
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold md:text-2xl text-gray-900 dark:text-white">
              Hello, <span className="font-bold">{user?.first_name || 'Instructor'}</span>!
            </h1>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground dark:text-gray-400" />
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-[140px] dark:bg-gray-800 dark:border-gray-700 dark:text-white">
                  <SelectValue placeholder="Filter by date" />
                </SelectTrigger>
                <SelectContent className="dark:bg-gray-800 dark:border-gray-700">
                  <SelectItem value="all" className="dark:text-white dark:hover:bg-gray-700">All Time</SelectItem>
                  <SelectItem value="week" className="dark:text-white dark:hover:bg-gray-700">Last Week</SelectItem>
                  <SelectItem value="month" className="dark:text-white dark:hover:bg-gray-700">Last Month</SelectItem>
                  <SelectItem value="year" className="dark:text-white dark:hover:bg-gray-700">Last Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {!checkingSignature && !hasSignature && (
            <SignatureAlert />
          )}

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-6 lg:gap-8">
            <Card x-chunk="dashboard-01-chunk-0" className="h-full dark:bg-gray-800 dark:border-gray-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold dark:text-white">Total BTW Sessions</CardTitle>
                <CardDescription className="dark:text-gray-400">Behind the wheel driving sessions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground dark:text-gray-400">Year</span>
                  <span className="text-2xl font-bold dark:text-white">{dashboardData.total_driving_sessions || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground dark:text-gray-400">Month</span>
                  <span className="text-2xl font-bold dark:text-white">{dashboardData.total_driving_sessions || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground dark:text-gray-400">Week</span>
                  <span className="text-2xl font-bold dark:text-white">{dashboardData.total_driving_sessions || 0}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full dark:bg-blue-600 dark:hover:bg-blue-700" asChild>
                  <Link to="/instructor/driving-sessions/create">Create BTW Session</Link>
                </Button>
              </CardFooter>
            </Card>
            
            <Card x-chunk="dashboard-01-chunk-1" className="h-full dark:bg-gray-800 dark:border-gray-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold dark:text-white">Total Students</CardTitle>
                <CardDescription className="dark:text-gray-400">All registered students of all time</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground dark:text-gray-400">Year</span>
                  <span className="text-2xl font-bold dark:text-white">{dashboardData.total_students || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground dark:text-gray-400">Month</span>
                  <span className="text-2xl font-bold dark:text-white">{dashboardData.total_students || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground dark:text-gray-400">Week</span>
                  <span className="text-2xl font-bold dark:text-white">{dashboardData.total_students || 0}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full dark:bg-blue-600 dark:hover:bg-blue-700" asChild>
                  <Link to="/instructor/students">View Students</Link>
                </Button>
              </CardFooter>
            </Card>
            
            <Card x-chunk="dashboard-01-chunk-2" className="h-full dark:bg-gray-800 dark:border-gray-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold dark:text-white">Total 1on1 Sessions</CardTitle>
                <CardDescription className="dark:text-gray-400">One-on-one training sessions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground dark:text-gray-400">Year</span>
                  <span className="text-2xl font-bold dark:text-white">{dashboardData.total_one_on_one_sessions || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground dark:text-gray-400">Month</span>
                  <span className="text-2xl font-bold dark:text-white">{dashboardData.total_one_on_one_sessions || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground dark:text-gray-400">Week</span>
                  <span className="text-2xl font-bold dark:text-white">{dashboardData.total_one_on_one_sessions || 0}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full dark:bg-blue-600 dark:hover:bg-blue-700" asChild>
                  <Link to="/instructor/one-on-one-sessions/create">Create 1on1 Session</Link>
                </Button>
              </CardFooter>
            </Card>
            
            <div className="col-span-1 lg:col-span-2 xl:col-span-1">
              <CalendarWidget />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 md:gap-6 lg:gap-8">
            <div className="col-span-full lg:col-span-1 xl:col-span-2">
              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader className="px-7 pb-2">
                  <div className="flex justify-between">
                    <div>
                      <CardTitle className="dark:text-white">Your Driving Sessions </CardTitle>
                      <CardDescription className="hidden lg:block dark:text-gray-400">
                        Recent driving sessions under you for Drive Well.
                      </CardDescription>
                    </div>
                    <div>
                      <Button variant="secondary" className="dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white">
                        <Link to="/instructor/driving-sessions">
                          <MoveDiagonal className="w-4 h-4" size="icon" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow className="dark:border-gray-700">
                        <TableHead className="hidden sm:table-cell dark:text-gray-300">
                          Session Date
                        </TableHead>
                        <TableHead className="hidden sm:table-cell dark:text-gray-300">
                          Session Time
                        </TableHead>
                        <TableHead className="text-left dark:text-gray-300">Students</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dashboardData.last_4_driving_sessions.map((session) => (
                        <TableRow key={session.id} className="bg-secondary/30 dark:bg-gray-700/50 dark:border-gray-700">
                          <TableCell className="hidden sm:table-cell dark:text-gray-300">
                            {session.session_date}
                          </TableCell>
                          <TableCell className="hidden sm:table-cell dark:text-gray-300">
                            {session.session_start_time}
                          </TableCell>
                          <TableCell className="text-center">
                            {renderSelectedAvatars(session.pairs)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
            <div className="col-span-full lg:col-span-1 xl:col-span-2">
              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="dark:text-white">Recent Students</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-8">
                  {dashboardData.recently_added_students.map((student) => (
                    <div key={student.id} className="flex items-center gap-4">
                      <Avatar className="hidden h-9 w-9 sm:flex">
                        <AvatarImage src="/avatars/01.png" alt="Avatar" />
                        <AvatarFallback className="dark:bg-gray-700 dark:text-white">
                          {student.first_name.charAt(0)}
                          {student.last_name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid gap-1">
                        <p className="text-sm font-medium leading-none dark:text-white">
                          {student.first_name} {student.last_name}
                        </p>
                        <p className="text-sm text-muted-foreground dark:text-gray-400">
                          {student.email}
                        </p>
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

export default InstructorDashboard;
