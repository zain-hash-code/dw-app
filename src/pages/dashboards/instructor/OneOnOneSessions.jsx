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
} from "@/components/ui/dropdown-menu";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchOneOnOneSessions,
  deleteOneOnOneSession,
} from "@/services/instructor/OneOnOneSessionService";
import { MultiSelect } from "@/components/ui/multi-select";

export function OneOnOneSessions() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);

  useEffect(() => {
    getOneOnOneSessions();
  }, [toast]);

  const getOneOnOneSessions = async (filters = {}) => {
    try {
      setLoading(true);
      
      // Add ordering parameter for descending order
      const params = {
        ordering: '-session_date,-session_start_time',
        ...filters,
      };
      
      // Fetch one-on-one sessions with ordering
      const result = await fetchOneOnOneSessions(params);
      console.log('One-on-one sessions result:', result);

      const oneOnOneSessionsData = result.oneOnOneSessions.map((item) => ({
        id: item.id,
        session_date: item.session_date,
        session_start_time: item.session_start_time || 'N/A',
        session_end_time: item.session_end_time || 'N/A',
        instructor: item.instructor_email || item.instructor?.email || 'N/A',
        student: item.student || { 
          id: item.student_id, 
          first_name: 'Unknown', 
          last_name: 'Student' 
        },
      }));
      
      // Sort in descending order by session_date and start_time (newest first)
      oneOnOneSessionsData.sort((a, b) => {
        const dateA = new Date(a.session_date);
        const dateB = new Date(b.session_date);
        if (dateB.getTime() !== dateA.getTime()) {
          return dateB - dateA;
        }
        // If same date, sort by start time
        const timeA = a.session_start_time === 'N/A' ? '' : a.session_start_time;
        const timeB = b.session_start_time === 'N/A' ? '' : b.session_start_time;
        return timeB.localeCompare(timeA);
      });
      
      setData(oneOnOneSessionsData);

      // Fetch prerequisites to get students list
      try {
        const { fetchPrerequisites } = await import('@/services/instructor/OneOnOneSessionService');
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
      console.error("Failed to fetch one-on-one sessions", error);
      toast({
        title: "Failed to fetch one-on-one sessions",
        description: error.response?.data?.detail || error.message,
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  const handleDelete = async (sessionId) => {
    if (window.confirm("Are you sure you want to delete this session?")) {
      try {
        await deleteOneOnOneSession(sessionId);
        window.alert("Session deleted successfully");
        const updatedData = data.filter((session) => session.id !== sessionId);
        setData(updatedData);
        toast({
          title: "Session deleted successfully",
          description: "Session deleted successfully.",
          variant: "success",
        });
        getOneOnOneSessions();
      } catch (error) {
        console.error("Failed to delete session", error);
        window.alert("Failed to delete session");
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
      accessorKey: "student",
      header: "Student",
      cell: ({ row }) => {
        const student = row.original.student;
        if (!student) return <span className="text-gray-500">N/A</span>;
        
        return (
          <div className="flex items-center space-x-2">
            <Avatar>
              <AvatarFallback>
                {student.first_name?.charAt(0) || '?'}
              </AvatarFallback>
              <AvatarImage src={student.avatar} />
            </Avatar>
            <span>{`${student.first_name || ''} ${student.last_name || ''}`}</span>
          </div>
        );
      },
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const handleEdit = () =>
          navigate(`/instructor/one-on-one-sessions/edit/${row.original.id}`);
        const handleDeleteClick = () => handleDelete(row.original.id);

        return (
          <div className="flex space-x-2">
            <Button size="icon" variant="secondary" onClick={handleEdit}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="destructive"
              onClick={handleDeleteClick}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  const handleStudentFilterChange = async (selectedValues) => {
    setSelectedStudents(selectedValues);
    if (selectedValues.length > 0) {
      // Fetch all sessions first, then filter client-side
      // (Backend filter might only support single student, so we filter client-side)
      try {
        setLoading(true);
        const params = {
          ordering: '-session_date,-session_start_time',
        };
        const result = await fetchOneOnOneSessions(params);
        
        const allSessions = result.oneOnOneSessions.map((item) => ({
          id: item.id,
          session_date: item.session_date,
          session_start_time: item.session_start_time || 'N/A',
          session_end_time: item.session_end_time || 'N/A',
          instructor: item.instructor_email || item.instructor?.email || 'N/A',
          student: item.student || { 
            id: item.student_id, 
            first_name: 'Unknown', 
            last_name: 'Student' 
          },
        }));
        
        // Filter by selected students
        const filteredData = allSessions.filter((session) => {
          const studentId = session.student?.id;
          return studentId && selectedValues.includes(studentId);
        });
        
        // Sort in descending order
        filteredData.sort((a, b) => {
          const dateA = new Date(a.session_date);
          const dateB = new Date(b.session_date);
          if (dateB.getTime() !== dateA.getTime()) {
            return dateB - dateA;
          }
          // If same date, sort by start time
          const timeA = a.session_start_time === 'N/A' ? '' : a.session_start_time;
          const timeB = b.session_start_time === 'N/A' ? '' : b.session_start_time;
          return timeB.localeCompare(timeA);
        });
        
        setData(filteredData);
        setLoading(false);
      } catch (error) {
        console.error("Failed to filter one-on-one sessions", error);
        toast({
          title: "Error",
          description: "Failed to filter one-on-one sessions",
          variant: "destructive",
        });
        setLoading(false);
      }
    } else {
      // Fetch all sessions again if no students are selected
      getOneOnOneSessions();
    }
  };

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="w-full">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-col lg:flex-row lg:justify-between items-center">
                <div className="grid gap-2">
                  <CardTitle>Your One on One Sessions</CardTitle>
                  <CardDescription className="hidden lg:block">
                    Manage your one on one sessions & their details
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-4 pt-4 lg:pt-0">
                  <MultiSelect
                    options={students}
                    onValueChange={handleStudentFilterChange}
                    placeholder="Select students to filter"
                    defaultValue={selectedStudents}
                    className="w-[300px]"
                  />
                  <Button asChild size="sm" className="gap-1">
                    <Link to="/instructor/one-on-one-sessions/create">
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
