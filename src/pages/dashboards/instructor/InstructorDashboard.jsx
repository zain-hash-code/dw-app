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
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
import { useEffect, useState } from "react";
import { fetchDashboardData } from "@/services/instructor/dashboardService";
import { Skeleton } from "@/components/ui/skeleton";
import SignatureAlert from "@/components/custom/dashboard/instructor/SignatureAlert";
import useUserStore from "@/services/stores/userStore";
export function InstructorDashboard() {
  const [dashboardData, setDashboardData] = useState({});
  const [loading, setLoading] = useState(true);
  const [user] = useUserStore((state) => [state.user]);
  useEffect(() => {
    const getData = async () => {
      try {
        const data = await fetchDashboardData();
        setDashboardData(data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      }
    };
    console.log(user);
    getData();
  }, []);

  if (loading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold md:text-2xl">
                Hello, <span className="font-bold">{user?.first_name || 'Instructor'}</span>!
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
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold md:text-2xl">
              Hello, <span className="font-bold">{user?.first_name || 'Instructor'}</span>!
            </h1>
          </div>

          {dashboardData.instructorProfile?.signature_path == null && (
            <SignatureAlert />
          )}

          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            <Card x-chunk="dashboard-01-chunk-3">
              <CardHeader className="pb-3">
                <CardTitle>Daily Logs</CardTitle>
                <CardDescription className="max-w-lg text-balance leading-relaxed">
                  You can now log daily driving session!
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <Button>
                  <Link to="/instructor/driving-sessions/create">
                    Log a Driving Session
                  </Link>
                </Button>
              </CardFooter>
            </Card>
            <Card x-chunk="dashboard-01-chunk-0">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Your Driving Sessions
                </CardTitle>
                <UserRound className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {dashboardData.total_driving_sessions}
                </div>
              </CardContent>
            </Card>
            <Card x-chunk="dashboard-01-chunk-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Your Students
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {dashboardData.total_students}
                </div>
              </CardContent>
            </Card>
            <Card x-chunk="dashboard-01-chunk-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  One on One Sessions
                </CardTitle>
                <ParkingMeter className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {dashboardData.total_one_on_one_sessions}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            <div className="col-span-3">
              <Card>
                <CardHeader className="px-7 pb-2">
                  <div className="flex justify-between">
                    <div>
                      <CardTitle>Your Driving Sessions </CardTitle>
                      <CardDescription className="hidden lg:block">
                        Recent driving sessions under you for Drive Well.
                      </CardDescription>
                    </div>
                    <div>
                      <Button variant="secondary">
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
                      <TableRow>
                        <TableHead className="hidden sm:table-cell">
                          Session Date
                        </TableHead>
                        <TableHead className="hidden sm:table-cell">
                          Session Time
                        </TableHead>
                        <TableHead className="text-left">Students</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dashboardData.last_4_driving_sessions.map((session) => (
                        <TableRow key={session.id} className="bg-secondary/30">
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
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
            <div className="col-span-3 lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Students</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-8">
                  {dashboardData.recently_added_students.map((student) => (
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
