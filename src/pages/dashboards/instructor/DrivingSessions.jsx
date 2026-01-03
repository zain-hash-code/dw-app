import { Link, useNavigate } from "react-router-dom";
import { Pencil, Trash2, BadgePlus, Calendar, Clock, Users, Filter, Info } from "lucide-react";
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
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
import DataTable from "@/components/custom/dashboard/instructor/DataTable";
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
  fetchDrivingSessions,
  deleteDrivingSession,
} from "@/services/instructor/drivingSessionService";
import { MultiSelect } from "@/components/ui/multi-select";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";

export function DrivingSessions() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);

  useEffect(() => {
    getDrivingSessions();
  }, [toast]);

  const getDrivingSessions = async (filters = {}) => {
    try {
      setLoading(true);
      
      // Add ordering parameter for descending order
      const params = {
        ordering: '-session_date,-created',
        ...filters,
      };
      
      // Fetch driving sessions with ordering
      const result = await fetchDrivingSessions(params);
      console.log('Driving sessions result:', result);

      const drivingSessionsData = result.drivingSessions.map((item) => {
        // Get the earliest start time from pairs
        let sessionStartTime = 'N/A';
        if (item.pairs && item.pairs.length > 0) {
          const startTimes = item.pairs
            .map(pair => pair.start_time)
            .filter(time => time) // Remove null/undefined times
            .sort(); // Sort to get earliest time
          
          if (startTimes.length > 0) {
            sessionStartTime = startTimes[0];
          }
        }

        return {
          id: item.id,
          session_date: item.session_date,
          session_start_time: sessionStartTime,
          instructor: item.instructor_email || item.instructor?.email || 'N/A',
          pairs: item.pairs || [],
        };
      });
      
      // Sort in descending order by session_date (newest first)
      drivingSessionsData.sort((a, b) => {
        const dateA = new Date(a.session_date);
        const dateB = new Date(b.session_date);
        return dateB - dateA;
      });
      
      setData(drivingSessionsData);

      // Fetch prerequisites to get students list
      try {
        const { fetchPrerequisites } = await import('@/services/instructor/drivingSessionService');
        const prerequisites = await fetchPrerequisites();
        console.log('Prerequisites:', prerequisites);
        
        if (prerequisites.students) {
          // Sort students in descending order by name (Z to A)
          const sortedStudents = [...prerequisites.students].sort((a, b) => {
            const nameA = `${a.first_name} ${a.last_name}`.toLowerCase();
            const nameB = `${b.first_name} ${b.last_name}`.toLowerCase();
            return nameB.localeCompare(nameA);
          });
          
          const studentsData = sortedStudents.map((student) => ({
            value: student.id,
            label: `${student.first_name} ${student.last_name}`,
          }));
          setStudents(studentsData);
        }
      } catch (prereqError) {
        console.warn('Could not fetch prerequisites:', prereqError);
        setStudents([]);
      }

      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch driving sessions", error);
      toast({
        title: "Failed to fetch driving sessions",
        description: error.response?.data?.detail || error.message,
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  const handleDelete = async (drivingSessionId) => {
    if (
      window.confirm("Are you sure you want to delete this driving session?")
    ) {
      try {
        await deleteDrivingSession(drivingSessionId);
        window.alert("Driving session deleted successfully");
        const updatedData = data.filter(
          (session) => session.id !== drivingSessionId
        );
        setData(updatedData);
        toast({
          title: "Driving session deleted successfully",
          description: "Driving session deleted successfully.",
          variant: "success",
        });
        getDrivingSessions();
      } catch (error) {
        console.error("Failed to delete driving session", error);
        window.alert("Failed to delete driving session");
      }
    }
  };

  const columns = [
    {
      accessorKey: "session_date",
      header: "Session Date",
      meta: {
        align: "left"
      },
      cell: ({ row }) => (
        <div className="font-medium text-left">
          {row.original.session_date}
        </div>
      ),
    },
    {
      accessorKey: "session_start_time",
      header: "Session Start Time",
      cell: ({ row }) => (
        <div className="text-sm text-gray-600">
          {row.original.session_start_time}
        </div>
      ),
    },
    {
      accessorKey: "pairs",
      header: "Students",
      cell: ({ row }) => renderSelectedAvatars(row.original.pairs),
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleEdit = () =>
          navigate(`/instructor/driving-sessions/edit/${row.original.id}`);
        const handleDeleteClick = () => handleDelete(row.original.id);

        return (
          <div className="flex flex-col gap-2 w-full md:flex-row md:w-auto md:space-x-2 md:gap-0">
            <Button 
              variant="secondary" 
              onClick={handleEdit}
              title="Edit Session"
              className="w-full md:w-10 h-10 md:p-0"
            >
              <Pencil className="h-4 w-4 md:mr-0 mr-2" />
              <span className="md:hidden">Edit Session</span>
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteClick}
              title="Delete Session"
              className="w-full md:w-10 h-10 md:p-0"
            >
              <Trash2 className="h-4 w-4 md:mr-0 mr-2" />
              <span className="md:hidden">Delete Session</span>
            </Button>
          </div>
        );
      },
    },
  ];

  const renderSelectedAvatars = (pairs) => {
    if (!pairs || pairs.length === 0) {
      return (
        <div className="flex items-center justify-center py-2">
          <span className="text-sm text-gray-500">No students</span>
        </div>
      );
    }

    const maxVisible = 4; // Reduced for better table fit
    const students = pairs.flatMap((pair) => {
      try {
        const result = [];
        // Django API structure: student1 and student2
        if (pair.student1) result.push(pair.student1);
        if (pair.student2) result.push(pair.student2);
        // Legacy structure support
        if (pair.student) result.push(pair.student);
        if (pair?.observing_student) result.push(pair.observing_student);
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
      <div className="flex items-center justify-start py-2">
        <div className="flex -space-x-1">
          {visibleStudents.map((student) => (
            <div
              key={student.id}
              className="h-8 w-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center shadow-sm"
              title={`${student.first_name} ${student.last_name}`}
            >
              <span className="text-xs font-semibold text-blue-800 uppercase">
                {student.first_name?.charAt(0) || '?'}
              </span>
            </div>
          ))}
          {extraCount > 0 && (
            <div className="h-8 w-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center shadow-sm">
              <span className="text-xs font-semibold text-gray-600">
                +{extraCount}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const handleStudentFilterChange = async (selectedValues) => {
    setSelectedStudents(selectedValues);
    if (selectedValues.length > 0) {
      // Fetch sessions with student filter
      try {
        setLoading(true);
        const params = {
          ordering: '-session_date,-created',
        };
        const result = await fetchDrivingSessions(params);
        
        const allSessions = result.drivingSessions.map((item) => {
          // Get the earliest start time from pairs
          let sessionStartTime = 'N/A';
          if (item.pairs && item.pairs.length > 0) {
            const startTimes = item.pairs
              .map(pair => pair.start_time)
              .filter(time => time) // Remove null/undefined times
              .sort(); // Sort to get earliest time
            
            if (startTimes.length > 0) {
              sessionStartTime = startTimes[0];
            }
          }

          return {
            id: item.id,
            session_date: item.session_date,
            session_start_time: sessionStartTime,
            instructor: item.instructor_email || item.instructor?.email || 'N/A',
            pairs: item.pairs || [],
          };
        });
        
        // Filter by selected students
        const filteredData = allSessions.filter((session) =>
          session.pairs.some((pair) => {
            const student1Id = pair.student1?.id || pair.student?.id;
            const student2Id = pair.student2?.id || pair.observing_student?.id;
            return selectedValues.includes(student1Id) || selectedValues.includes(student2Id);
          })
        );
        
        // Sort in descending order
        filteredData.sort((a, b) => {
          const dateA = new Date(a.session_date);
          const dateB = new Date(b.session_date);
          return dateB - dateA;
        });
        
        setData(filteredData);
        setLoading(false);
      } catch (error) {
        console.error("Failed to filter driving sessions", error);
        toast({
          title: "Error",
          description: "Failed to filter driving sessions",
          variant: "destructive",
        });
        setLoading(false);
      }
    } else {
      // Fetch all sessions again if no students are selected
      getDrivingSessions();
    }
  };

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="w-full space-y-6">
            {/* Header Section */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Behind the Wheel Sessions</h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    Manage and track your behind-the-wheel instruction sessions
                  </p>
                </div>
              </div>
            </div>

            {/* Info Card */}
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">About Driving Sessions</p>
                    <p className="text-xs text-muted-foreground">
                      Driving sessions allow you to schedule behind-the-wheel instruction for multiple students. 
                      Each session can include multiple student pairs, where one student drives while another observes. 
                      This maximizes learning opportunities and efficient use of your time.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Main Content Card */}
            <Card className="xl:col-span-2 overflow-hidden shadow-sm">
              <CardHeader className="space-y-4 pb-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                  <div className="space-y-1">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      Session Overview
                    </CardTitle>
                    <CardDescription className="text-sm">
                      View and manage all your scheduled driving sessions. Filter by students or search by date.
                    </CardDescription>
                  </div>
                  <Button asChild size="lg" className="gap-2 w-full sm:w-auto">
                    <Link to="/instructor/driving-sessions/create">
                      <BadgePlus className="h-4 w-4" />
                      Create New Session
                    </Link>
                  </Button>
                </div>
                
                <Separator />
                
                {/* Filter Section */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <Label className="text-sm font-medium">Filter Sessions</Label>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                      <MultiSelect
                        options={students}
                        onValueChange={handleStudentFilterChange}
                        placeholder="Filter by students..."
                        defaultValue={selectedStudents}
                        className="w-full"
                      />
                      <p className="text-xs text-muted-foreground mt-1.5">
                        Select one or more students to view only sessions they're participating in
                      </p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-4">
                  {data.length === 0 && !loading && (
                    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                      <div className="p-4 rounded-full bg-muted mb-4">
                        <Calendar className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">No sessions found</h3>
                      <p className="text-sm text-muted-foreground max-w-md mb-4">
                        {selectedStudents.length > 0 
                          ? "No sessions match your selected filters. Try adjusting your student filter or create a new session."
                          : "You haven't created any driving sessions yet. Create your first session to get started."}
                      </p>
                      {selectedStudents.length === 0 && (
                        <Button asChild variant="outline" className="gap-2">
                          <Link to="/instructor/driving-sessions/create">
                            <BadgePlus className="h-4 w-4" />
                            Create Your First Session
                          </Link>
                        </Button>
                      )}
                    </div>
                  )}
                  
                  {data.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                        <span className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          Showing {data.length} session{data.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <DataTable
                          link={`/verifications/`}
                          columns={columns}
                          data={data}
                          loading={loading}
                          filterColumn="session_date"
                          showFilter={true}
                        />
                      </div>
                    </div>
                  )}
                  
                  {loading && (
                    <div className="flex items-center justify-center py-12">
                      <div className="text-center space-y-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                        <p className="text-sm text-muted-foreground">Loading sessions...</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

export default DrivingSessions;
