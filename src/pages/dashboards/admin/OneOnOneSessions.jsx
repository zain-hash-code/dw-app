import { Link, useNavigate } from "react-router-dom";
import { BadgePlus, Filter, CalendarIcon } from "lucide-react";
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
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchOneOnOneSessions,
  deleteOneOnOneSession,
} from "@/services/admin/OneOnOneSessionService";
import { fetchInstructorsOnly } from "@/services/admin/drivingSessionService";
import { MultiSelect } from "@/components/ui/multi-select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format, parse } from "date-fns";

export function OneOnOneSessions() {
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
    const getOneOnOneSessions = async () => {
      try {
        setLoading(true);
        
        // Fetch instructors for filtering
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
          ordering: '-session_date,-session_start_time',
          ...filters
        };
        
        const result = await fetchOneOnOneSessions(queryParams);
        console.log('✅ One-on-one sessions fetched:', result);

        // Handle paginated response
        const sessions = result.results || result;
        
        const oneOnOneSessionsData = sessions.map((item) => ({
          id: item.id,
          session_date: item.session_date,
          session_start_time: item.session_start_time,
          session_end_time: item.session_end_time,
          instructor_id: item.instructor_id,
          instructor_email: item.instructor_email,
          instructor_name: item.instructor_name || item.instructor_email,
          student: item.student,
          notes: item.notes,
          created: item.created,
          modified: item.modified,
        }));
        
        setData(oneOnOneSessionsData);

        // Extract unique students from the fetched sessions
        const uniqueStudents = [
          ...new Map(
            sessions
              .filter(item => item.student)
              .map(item => [item.student.id, item.student])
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
        console.error("Failed to fetch one-on-one sessions", error);
        toast({
          title: "Failed to fetch one-on-one sessions",
          description: error.response?.data?.detail || error.message || "Failed to fetch one-on-one sessions",
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    getOneOnOneSessions();
  }, [toast, filters]);

  const handleDelete = async (sessionId) => {
    if (window.confirm("Are you sure you want to delete this session?")) {
      try {
        setLoading(true);
        await deleteOneOnOneSession(sessionId);
        
        const updatedData = data.filter((session) => session.id !== sessionId);
        setData(updatedData);
        
        toast({
          title: "Success",
          description: "Session deleted successfully.",
          variant: "default",
        });
      } catch (error) {
        console.error("Failed to delete session", error);
        toast({
          title: "Error",
          description: error.response?.data?.detail || error.message || "Failed to delete session",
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
          <div className="font-medium text-left">
            {date.toLocaleDateString()}
          </div>
        );
      },
    },
    {
      accessorKey: "session_start_time",
      header: "Time",
      cell: ({ row }) => {
        // Format time from HH:MM:SS to h:mm AM/PM
        const formatTime = (timeString) => {
          if (!timeString) return '';
          try {
            // Parse HH:MM:SS format
            const timeParts = timeString.split(':');
            const hours = parseInt(timeParts[0], 10);
            const minutes = timeParts[1];
            
            // Convert to 12-hour format
            const period = hours >= 12 ? 'PM' : 'AM';
            const displayHours = hours % 12 || 12;
            
            return `${displayHours}:${minutes} ${period}`;
          } catch (error) {
            return timeString;
          }
        };
        
        return (
          <div className="font-medium">
            {formatTime(row.original.session_start_time)} - {formatTime(row.original.session_end_time)}
          </div>
        );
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
      accessorKey: "student",
      header: "Student",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {row.original.student?.first_name?.charAt(0) || '?'}
            </span>
          </div>
          <span className="dark:text-white">
            {row.original.student ? `${row.original.student.first_name} ${row.original.student.last_name}` : 'No student'}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "notes",
      header: "Notes",
      cell: ({ row }) => (
        <div className="max-w-[200px] truncate dark:text-white" title={row.original.notes || ''}>
          {row.original.notes || '-'}
        </div>
      ),
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleEdit = () =>
          navigate(`/admin/one-on-one-sessions/edit/${row.original.id}`);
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

  const handleInstructorFilterChange = (selectedValues) => {
    setSelectedInstructor(selectedValues);
    
    const newFilters = { ...filters };
    if (selectedValues.length > 0) {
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

  const handleStudentFilterChange = async (selectedValues) => {
    setSelectedStudents(selectedValues);
    
    const newFilters = { ...filters };
    if (selectedValues.length > 0) {
      newFilters.student = selectedValues.join(',');
    } else {
      delete newFilters.student;
    }
    setFilters(newFilters);
  };

  const clearFilters = () => {
    setSelectedInstructor([]);
    setSelectedDate(null);
    setSelectedStudents([]);
    setFilters({});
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
                  <CardTitle className="dark:text-white">One-on-One Sessions</CardTitle>
                  <CardDescription className="hidden md:block dark:text-gray-400">
                    Manage one-on-one sessions & their details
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
                    <Link to="/admin/one-on-one-sessions/create">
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

export default OneOnOneSessions;
