import { Link, useNavigate } from "react-router-dom";
import { Pencil, Trash2, BadgePlus } from "lucide-react";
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
    },
    {
      accessorKey: "session_start_time",
      header: "Session Start Time",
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
          <div className="flex flex-wrap gap-1 md:flex-nowrap md:space-x-2 md:gap-0">
            <Button 
              size="icon" 
              variant="secondary" 
              onClick={handleEdit}
              title="Edit Session"
              className="h-8 w-8 md:h-10 md:w-10"
            >
              <Pencil className="h-3 w-3 md:h-4 md:w-4" />
            </Button>
            <Button
              size="icon"
              variant="destructive"
              onClick={handleDeleteClick}
              title="Delete Session"
              className="h-8 w-8 md:h-10 md:w-10"
            >
              <Trash2 className="h-3 w-3 md:h-4 md:w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  const renderSelectedAvatars = (pairs) => {
    if (!pairs || pairs.length === 0) {
      return <span className="text-sm text-gray-500">No students</span>;
    }

    const maxVisible = 6;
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
      <div className="flex -space-x-0.5 h-auto">
        {visibleStudents.map((student) => (
          <div
            key={student.id}
            className="h-8 w-8 rounded-full bg-gray-300 ring-2 ring-white flex items-center justify-center"
            title={`${student.first_name} ${student.last_name}`}
          >
            <span className="text-sm font-semibold text-gray-900">
              {student.first_name?.charAt(0) || '?'}
            </span>
          </div>
        ))}
        {extraCount > 0 && (
          <div className="h-8 w-8 rounded-full bg-gray-200 ring-2 ring-white flex items-center justify-center">
            <span className="text-sm font-semibold text-gray-900">
              +{extraCount}
            </span>
          </div>
        )}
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
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-2 sm:p-4 lg:gap-6 lg:p-6">
          <div className="w-full max-w-full overflow-hidden">
            <Card className="xl:col-span-2 overflow-hidden">
              <CardHeader className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                  <div className="grid gap-2">
                    <CardTitle className="text-lg sm:text-xl">Your Driving Sessions</CardTitle>
                    <CardDescription className="text-sm">
                      Manage your driving sessions & their details
                    </CardDescription>
                  </div>
                </div>
                
                {/* Mobile: Stack filter and button vertically */}
                <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                  <div className="flex-1">
                    <MultiSelect
                      options={students}
                      onValueChange={handleStudentFilterChange}
                      placeholder="Select students to filter"
                      defaultValue={selectedStudents}
                      className="w-full sm:w-[280px]"
                    />
                  </div>
                  <Button asChild size="sm" className="gap-1 w-full sm:w-auto">
                    <Link to="/instructor/driving-sessions/create">
                      <BadgePlus className="h-4 w-4 mr-1" />
                      Create Session
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-2 sm:p-6 overflow-x-auto">
                <div className="min-w-full">
                  <DataTable
                    link={`/verifications/`}
                    columns={columns}
                    data={data}
                    loading={loading}
                    filterColumn="session_date"
                    showFilter={true}
                  />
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
