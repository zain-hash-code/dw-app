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

  const getOneOnOneSessions = async () => {
    try {
      setLoading(true);
      const result = await fetchOneOnOneSessions();
      console.log(result);

      const oneOnOneSessionsData = result.oneOnOneSessions.map((item) => ({
        id: item.id,
        session_date: item.session_date,
        session_start_time: item.session_start_time,
        instructor: item.instructor,
        student: item.student,
      }));
      setData(oneOnOneSessionsData);

      const studentsData = result.students.map((student) => ({
        value: student.id,
        label: `${student.first_name} ${student.last_name}`,
      }));
      setStudents(studentsData);

      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch one-on-one sessions", error);
      toast({
        title: "Failed to fetch one-on-one sessions",
        status: "error",
      });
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
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Avatar>
            <AvatarFallback>
              {row.original.student.first_name.charAt(0)}
            </AvatarFallback>
            <AvatarImage src={row.original.student.avatar} />
          </Avatar>
          <span>{`${row.original.student.first_name} ${row.original.student.last_name}`}</span>
        </div>
      ),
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

  const handleStudentFilterChange = (selectedValues) => {
    setSelectedStudents(selectedValues);
    if (selectedValues.length > 0) {
      const filteredData = data.filter((session) =>
        selectedValues.includes(session.student.id)
      );
      setData(filteredData);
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
