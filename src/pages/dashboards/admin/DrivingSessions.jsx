import { Link, useNavigate } from "react-router-dom";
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
  BadgePlus,
  Filter,
  CalendarIcon,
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchDrivingSessions,
  deleteDrivingSession,
  fetchInstructorsOnly,
} from "@/services/admin/drivingSessionService";
import { MultiSelect } from "@/components/ui/multi-select";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export function DrivingSessions() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [selectedInstructor, setSelectedInstructor] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [filters, setFilters] = useState({});

  useEffect(() => {
    const getDrivingSessions = async () => {
      try {
        setLoading(true);
        
        // Fetch only instructors for filtering (students will be extracted from driving sessions)
        const { instructors } = await fetchInstructorsOnly();
        
        // Transform instructors to add name field
        const transformedInstructors = instructors.map(instructor => ({
          ...instructor,
          name: instructor.user ? `${instructor.user.first_name} ${instructor.user.last_name}` : instructor.email || 'Unknown'
        }));
        
        setInstructors(transformedInstructors.map(instructor => ({
          value: instructor.id,
          label: instructor.name,
        })));
        
        // Build query parameters for API call
        const queryParams = {
          ordering: '-session_date,-created', // Order by newest first
          ...filters
        };
        
        const result = await fetchDrivingSessions(queryParams);
        console.log('✅ Driving sessions fetched:', result);

        // Handle paginated response - backend returns { results: [...], next, previous }
        const sessions = result.results || result;
        
        const drivingSessionsData = sessions.map((item) => ({
          id: item.id,
          session_date: item.session_date,
          instructor_email: item.instructor_email,
          instructor_id: item.instructor_id,
          instructor_name: item.instructor_name || item.instructor_email, // Use name if available, fallback to email
          notes: item.notes,
          pairs: item.pairs || [],
          created: item.created,
          modified: item.modified,
        }));
        
        setData(drivingSessionsData);

        // Extract unique students from the fetched driving sessions
        const uniqueStudents = [
          ...new Map(
            sessions.flatMap((item) =>
              (item.pairs || []).flatMap((pair) => {
                const validPairs = [];
                if (pair.student1) {
                  validPairs.push([pair.student1.id, pair.student1]);
                }
                if (pair.student2) {
                  validPairs.push([pair.student2.id, pair.student2]);
                }
                return validPairs;
              })
            )
          ).values(),
        ];
        
        setStudents(
          uniqueStudents.map((student) => ({
            value: student.id,
            label: `${student.first_name} ${student.last_name}`,
          }))
        );

        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch driving sessions", error);
        toast({
          title: "Failed to fetch driving sessions",
          description: error.response?.data?.detail || error.message || "Failed to fetch driving sessions",
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    getDrivingSessions();
  }, [toast, filters]); // Re-fetch when filters change

  const handleDelete = async (drivingSessionId) => {
    if (
      window.confirm("Are you sure you want to delete this driving session?")
    ) {
      try {
        setLoading(true);
        await deleteDrivingSession(drivingSessionId);
        
        // Remove the deleted session from the current data
        const updatedData = data.filter(
          (session) => session.id !== drivingSessionId
        );
        setData(updatedData);
        
        toast({
          title: "Success",
          description: "Driving session deleted successfully.",
          variant: "default",
        });
      } catch (error) {
        console.error("Failed to delete driving session", error);
        toast({
          title: "Error",
          description: error.response?.data?.detail || error.message || "Failed to delete driving session",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }
  };

  const columns = [
    {
      accessorKey: "session_date",
      header: "Session Date",
      cell: ({ row }) => {
        const date = new Date(row.original.session_date);
        return (
          <div className="text-left font-medium">
            {date.toLocaleDateString()}
          </div>
        );
      },
    },
    {
      accessorKey: "pairs",
      header: "Session Time",
      cell: ({ row }) => {
        const pairs = row.original.pairs || [];
        if (pairs.length === 0) return "No pairs";
        
        // Get the earliest start time from pairs
        const startTimes = pairs
          .map(pair => pair.start_time)
          .filter(time => time)
          .sort();
        
        if (startTimes.length > 0) {
          // Format time from HH:MM:SS to h:mm AM/PM
          const formatTime = (timeString) => {
            if (!timeString) return '';
            try {
              const timeParts = timeString.split(':');
              const hours = parseInt(timeParts[0], 10);
              const minutes = timeParts[1];
              
              const period = hours >= 12 ? 'PM' : 'AM';
              const displayHours = hours % 12 || 12;
              
              return `${displayHours}:${minutes} ${period}`;
            } catch (error) {
              return timeString;
            }
          };
          
          return formatTime(startTimes[0]);
        }
        
        return "No time set";
      },
    },
    {
      accessorKey: "instructor_name",
      header: "Instructor",
      cell: ({ row }) => (
        <div className="font-medium dark:text-white">
          {row.original.instructor_name || row.original.instructor_email || 'No instructor'}
        </div>
      ),
    },
    {
      accessorKey: "pairs",
      header: "Students",
      cell: ({ row }) => renderSelectedAvatars(row.original.pairs || []),
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleEdit = () =>
          navigate(`/admin/driving-sessions/edit/${row.original.id}`);
        const handleDeleteClick = () => handleDelete(row.original.id);

        return (
          <div className="flex space-x-2">
            <Button variant="outline" onClick={handleEdit} className="dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white">
              Edit
            </Button>
            <Button variant="destructive" onClick={handleDeleteClick} className="dark:bg-red-600 dark:hover:bg-red-700">
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

  const renderSelectedAvatars = (pairs) => {
    const maxVisible = 6;
    const students = pairs.flatMap((pair) => {
      try {
        const result = [];
        if (pair.student1) result.push(pair.student1);
        if (pair.student2) result.push(pair.student2);
        return result;
      } catch (error) {
        console.error("Error processing student pairs:", error);
        return [];
      }
    });
    
    const uniqueStudents = [
      ...new Map(students.map((student) => [student.id, student])).values(),
    ];
    const visibleStudents = uniqueStudents.slice(0, maxVisible);
    const extraCount = uniqueStudents.length - maxVisible;

    return (
      <div className="flex -space-x-0.5 h-auto">
        {visibleStudents.map((student) => (
          <div
            key={student.id}
            className="h-8 w-8 rounded-full bg-gray-300 dark:bg-gray-600 ring-2 ring-white dark:ring-gray-800 flex items-center justify-center"
          >
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {student.first_name?.charAt(0) || '?'}
            </span>
          </div>
        ))}
        {extraCount > 0 && (
          <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700 ring-2 ring-white dark:ring-gray-800 flex items-center justify-center">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              +{extraCount} more
            </span>
          </div>
        )}
      </div>
    );
  };

  const handleInstructorFilterChange = (selectedValues) => {
    setSelectedInstructor(selectedValues);
    
    const newFilters = { ...filters };
    if (selectedValues.length > 0) {
      // Join multiple instructor IDs with comma for API query
      newFilters.instructor = selectedValues.join(',');
    } else {
      delete newFilters.instructor;
    }
    setFilters(newFilters);
  };

  const handleDateFilterChange = (date) => {
    setSelectedDate(date);
    
    const newFilters = { ...filters };
    if (date) {
      newFilters.session_date = format(date, 'yyyy-MM-dd');
    } else {
      delete newFilters.session_date;
    }
    setFilters(newFilters);
  };

  const clearFilters = () => {
    setSelectedInstructor([]);
    setSelectedDate(null);
    setSelectedStudents([]);
    setFilters({});
  };

  const handleStudentFilterChange = async (selectedValues) => {
    setSelectedStudents(selectedValues);
    
    if (selectedValues.length > 0) {
      // Filter the existing data based on selected students
      const filteredData = data.filter((session) =>
        session.pairs.some((pair) => {
          const student1Id = pair.student1?.id;
          const student2Id = pair.student2?.id;
          return selectedValues.includes(student1Id) || selectedValues.includes(student2Id);
        })
      );
      setData(filteredData);
    } else {
      // Fetch all sessions again if no students are selected
      try {
        const result = await fetchDrivingSessions({
          ordering: '-session_date,-created'
        });
        const sessions = result.results || result;
        
        const drivingSessionsData = sessions.map((item) => ({
          id: item.id,
          session_date: item.session_date,
          instructor_email: item.instructor_email,
          instructor_id: item.instructor_id,
          instructor_name: item.instructor_name || item.instructor_email, // Use name if available, fallback to email
          notes: item.notes,
          pairs: item.pairs || [],
          created: item.created,
          modified: item.modified,
        }));
        
        setData(drivingSessionsData);
      } catch (error) {
        console.error("Failed to refresh driving sessions", error);
        toast({
          title: "Error",
          description: "Failed to refresh driving sessions",
          variant: "destructive",
        });
      }
    }
  };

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
                  <CardTitle className="dark:text-white">Behind the Wheel</CardTitle>
                  <CardDescription className="hidden md:block dark:text-gray-400">
                    Manage behind the wheel sessions & their details
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {/* Instructor Filter */}
                  <MultiSelect
                    options={instructors}
                    onValueChange={handleInstructorFilterChange}
                    placeholder="Filter by instructor"
                    defaultValue={selectedInstructor}
                    className="w-[200px]"
                  />
                  
                  {/* Date Filter */}
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-[200px] justify-start text-left font-normal dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700",
                          !selectedDate && "text-muted-foreground dark:text-gray-400"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {selectedDate ? format(selectedDate, "PPP") : "Filter by date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 dark:bg-gray-800 dark:border-gray-700">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={handleDateFilterChange}
                        initialFocus
                        className="dark:bg-gray-800"
                      />
                    </PopoverContent>
                  </Popover>
                  
                  {/* Student Filter */}
                  <MultiSelect
                    options={students}
                    onValueChange={handleStudentFilterChange}
                    placeholder="Filter by students"
                    defaultValue={selectedStudents}
                    className="w-[200px]"
                  />
                  
                  {/* Clear Filters */}
                  {(selectedInstructor.length > 0 || selectedDate || selectedStudents.length > 0) && (
                    <Button variant="outline" onClick={clearFilters} className="dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-white">
                      <Filter className="h-4 w-4 mr-1" />
                      Clear Filters
                    </Button>
                  )}
                  
                  <Button asChild size="sm" className="gap-1 dark:bg-blue-600 dark:hover:bg-blue-700">
                    <Link to="/admin/driving-sessions/create">
                      <BadgePlus className="h-4 w-4 mr-1" />
                      Create Session
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  link={`/verifications/`}
                  columns={columns}
                  data={data}
                  loading={loading}
                  filterColumn="session_date"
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

export default DrivingSessions;
