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
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchDrivingSessions,
  deleteDrivingSession,
} from "@/services/admin/drivingSessionService";
import { MultiSelect } from "@/components/ui/multi-select";

export function DrivingSessions() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);

  useEffect(() => {
    const getDrivingSessions = async () => {
      try {
        setLoading(true);
        const result = await fetchDrivingSessions();
        console.log(result);

        const drivingSessionsData = result.drivingSessions.map((item) => ({
          id: item.id,
          session_date: item.session_date,
          session_start_time: item.session_start_time,
          instructor: item.instructor,
          pairs: item.pairs,
        }));
        setData(drivingSessionsData);

        // Extract unique students from the fetched driving sessions
        const uniqueStudents = [
          ...new Map(
            result.drivingSessions.flatMap((item) =>
              item.pairs.flatMap((pair) => {
                const validPairs = [];
                if (pair.student) {
                  validPairs.push([pair.student.id, pair.student]);
                }
                if (pair.observing_student) {
                  validPairs.push([pair.observing_student.id, pair.observing_student]);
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
          status: "error",
        });
      }
    };

    getDrivingSessions();
  }, [toast]);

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
        window.location.reload();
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
      accessorKey: "instructor",
      header: "Instructor",
      cell: ({ row }) => <div>{row.original.instructor.name}</div>,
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
          navigate(`/admin/driving-sessions/edit/${row.original.id}`);
        const handleDeleteClick = () => handleDelete(row.original.id);

        return (
          <div className="flex space-x-2">
            <Button variant="outline" onClick={handleEdit}>
              Edit
            </Button>
            <Button variant="destructive" onClick={handleDeleteClick}>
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
  };

  const handleStudentFilterChange = (selectedValues) => {
    setSelectedStudents(selectedValues);
    if (selectedValues.length > 0) {
      const filteredData = data.filter((session) =>
        session.pairs.some(
          (pair) =>
            (pair.student && selectedValues.includes(pair.student.id)) ||
            (pair.observing_student && selectedValues.includes(pair.observing_student.id))
        )
      );
      setData(filteredData);
    } else {
      // Fetch all sessions again if no students are selected
      fetchDrivingSessions().then((result) => {
        const drivingSessionsData = result.map((item) => ({
          id: item.id,
          session_date: item.session_date,
          session_start_time: item.session_start_time,
          instructor: item.instructor,
          pairs: item.pairs,
        }));
        setData(drivingSessionsData);
      });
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
              <CardHeader className="flex md:flex-row flex-col gap-6 md:gap-0 justify-center md:justify-between">
                <div className="grid gap-2">
                  <CardTitle>Driving Sessions</CardTitle>
                  <CardDescription className="hidden md:block">
                    Manage driving sessions & their details
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-4">
                  <MultiSelect
                    options={students}
                    onValueChange={handleStudentFilterChange}
                    placeholder="Select students to filter"
                    defaultValue={selectedStudents}
                    className="w-[300px]"
                  />
                  <Button asChild size="sm" className="gap-1">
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
