import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { UserPlus, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import { useToast } from "@/components/ui/use-toast";
import {
  fetchStudent,
  assignStudentToInstructor,
} from "@/services/admin/studentService";
import { fetchInstructors } from "@/services/admin/instructorService";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import DataTable from "@/components/custom/dashboard/admin/DataTable";
import { Skeleton } from "@/components/ui/skeleton";

export function ViewStudent() {
  const { id } = useParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState(null);
  const [error, setError] = useState(null);
  const [data, setData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [oneOnOneData, setOneOnOneData] = useState([]);

  // Assign modal states
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState("");
  const [instructors, setInstructors] = useState([]);
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchStudent(id);
        setStudent(data);
        console.log(data);

        // Handle driving sessions - support both admin (driving_session_pairs) and instructor (driving_sessions) formats
        let drivingSessionsData = [];
        if (data.driving_session_pairs) {
          // Admin API format
          drivingSessionsData = (data.driving_session_pairs || []).map(
            (pair) => ({
              id: pair.driving_session?.id || "",
              session_date: pair.driving_session?.session_date || "",
              session_start_time:
                pair.driving_session?.session_start_time || "",
              instructor: pair.driving_session?.instructor?.name || "N/A",
              drivingTimeFrom: pair.drives_time_from || "",
              drivingTimeTo: pair.drives_time_to || "",
              observingTimeFrom: pair.observes_time_from || "",
              observingTimeTo: pair.observes_time_to || "",
              observingStudent: pair.observing_student
                ? `${pair.observing_student.first_name} ${pair.observing_student.last_name}`
                : "N/A",
            }),
          );
        } else if (data.driving_sessions) {
          // Instructor API format
          drivingSessionsData = (data.driving_sessions || []).map(
            (session) => ({
              id: session.id || "",
              session_date: session.session_date || "",
              session_start_time: session.session_start_time || "",
              instructor:
                session.instructor?.name || session.instructor_email || "N/A",
              drivingTimeFrom: "",
              drivingTimeTo: "",
              observingTimeFrom: "",
              observingTimeTo: "",
              observingStudent: "N/A",
            }),
          );
        }
        setData(drivingSessionsData);

        // Handle one-on-one sessions with null check
        const oneOnOneSessionsData = (data.one_on_one_sessions || []).map(
          (session) => ({
            id: session.id || "",
            session_date: session.session_date || "",
            session_start_time: session.session_start_time || "",
            session_end_time: session.session_end_time || "",
            instructor: session.instructor?.name || "N/A",
          }),
        );
        setOneOnOneData(oneOnOneSessionsData);

        // Handle revenue data with null check
        const revenueData = (data.revenue || []).map((revenue) => ({
          id: revenue.id || "",
          date_added: revenue.date_added || "",
          amount: revenue.amount || "0.00",
          method: revenue.method || "N/A",
          notes: revenue.notes || "",
        }));
        setRevenueData(revenueData);
      } catch (error) {
        console.log(error);
        setError("Failed to fetch student details.");
        toast({
          title: "Error",
          description: "Failed to fetch student details.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, toast]);

  const handleOpenAssignModal = async () => {
    // Pre-select current instructor if student has one
    setSelectedInstructor(student?.instructor?.id || "");
    setIsAssignModalOpen(true);

    // Fetch instructors
    try {
      const result = await fetchInstructors();
      // Handle paginated response - extract results array
      const instructorsList = result.results || result.data || result;
      setInstructors(Array.isArray(instructorsList) ? instructorsList : []);
    } catch (error) {
      console.error("Failed to fetch instructors", error);
      toast({
        title: "Failed to fetch instructors",
        description: "Could not load instructors list.",
        variant: "error",
      });
      setInstructors([]);
    }
  };

  const handleAssignStudent = async () => {
    if (!selectedInstructor) {
      toast({
        title: "Please select an instructor",
        variant: "error",
      });
      return;
    }

    try {
      setIsAssigning(true);
      await assignStudentToInstructor(student.id, selectedInstructor);
      toast({
        title: student.instructor
          ? "Instructor changed successfully"
          : "Student assigned successfully",
        description: `${student.first_name} ${student.last_name} has been ${student.instructor ? "reassigned to" : "assigned to"} the instructor.`,
      });
      setIsAssignModalOpen(false);
      // Refresh student data to update the UI
      const updatedStudent = await fetchStudent(id);
      setStudent(updatedStudent);
    } catch (error) {
      console.error("Failed to assign student", error);
      toast({
        title: "Failed to assign student",
        description:
          error.response?.data?.message ||
          "Could not assign student to instructor.",
        variant: "error",
      });
    } finally {
      setIsAssigning(false);
    }
  };

  if (loading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <Skeleton className="w-full h-[40px] mb-4" />
            <Skeleton className="w-full h-[200px] mb-4" />
            <Skeleton className="w-full h-[40px] mb-4" />
            <Skeleton className="w-full h-[200px] mb-4" />
            <Skeleton className="w-full h-[40px] mb-4" />
            <Skeleton className="w-full h-[200px] mb-4" />
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  const revenueColumns = [
    {
      accessorKey: "date_added",
      header: "Date Added",
      size: 120,
      cell: ({ row }) => (
        <div className="text-center">{row.original.date_added}</div>
      ),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      size: 100,
      cell: ({ row }) => (
        <div className="text-right">{row.original.amount}</div>
      ),
    },
    {
      accessorKey: "method",
      header: "Method",
      size: 120,
      cell: ({ row }) => (
        <div className="text-center">{row.original.method}</div>
      ),
    },
    {
      accessorKey: "notes",
      header: "Notes",
      size: 200,
      cell: ({ row }) => <div className="text-left">{row.original.notes}</div>,
    },
  ];

  const columns = [
    {
      accessorKey: "session_start_time",
      header: "Session Start Time",
      size: 150,
      meta: { align: "left" },
      cell: ({ row }) => (
        <div className="text-left">{row.original.session_start_time}</div>
      ),
    },
    {
      accessorKey: "session_date",
      header: "Session Date",
      size: 120,
      meta: { align: "left" },
      cell: ({ row }) => (
        <div className="text-left">{row.original.session_date}</div>
      ),
    },
    {
      accessorKey: "instructor",
      header: "Instructor",
      size: 150,
      meta: { align: "left" },
      cell: ({ row }) => (
        <div className="text-left">{row.original.instructor}</div>
      ),
    },
    {
      accessorKey: "drivingTimes",
      header: "Driving Times",
      size: 160,
      meta: { align: "right" },
      cell: ({ row }) => (
        <div className="text-right">
          <Badge variant="secondary">
            {row.original.drivingTimeFrom} - {row.original.drivingTimeTo}
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: "observesTimes",
      header: "Observing Times",
      size: 160,
      meta: { align: "right" },
      cell: ({ row }) => (
        <div className="text-right">
          <Badge variant="secondary">
            {row.original.observingTimeFrom} - {row.original.observingTimeTo}
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: "observingStudent",
      header: "Observing",
      size: 140,
      meta: { align: "right" },
      cell: ({ row }) => (
        <div className="text-right">
          <Badge variant="secondary">{row.original.observingStudent}</Badge>
        </div>
      ),
    },
  ];

  const oneOnOneColumns = [
    {
      accessorKey: "session_start_time",
      header: "Session Start Time",
      size: 150,
      meta: { align: "left" },
      cell: ({ row }) => (
        <div className="text-left">{row.original.session_start_time}</div>
      ),
    },
    {
      accessorKey: "session_date",
      header: "Session Date",
      size: 120,
      meta: { align: "left" },
      cell: ({ row }) => (
        <div className="text-left">{row.original.session_date}</div>
      ),
    },
    {
      accessorKey: "instructor",
      header: "Instructor",
      size: 150,
      meta: { align: "left" },
      cell: ({ row }) => (
        <div className="text-left">{row.original.instructor}</div>
      ),
    },
    {
      accessorKey: "session_end_time",
      header: "Session End Time",
      size: 150,
      meta: { align: "left" },
      cell: ({ row }) => (
        <div className="text-left">{row.original.session_end_time}</div>
      ),
    },
  ];

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] max-w-full overflow-hidden">
      <Sidebar />
      <div className="flex flex-col max-w-full overflow-hidden">
        <Topbar />
        <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6 max-w-full overflow-hidden">
          <div className="w-full max-w-full overflow-hidden">
            <Card className="xl:col-span-2 max-w-full overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="grid gap-2">
                  <CardTitle>Student Profile</CardTitle>
                  <CardDescription>View student details</CardDescription>
                </div>
                {/* Show Assign Student button for all students to allow instructor changes */}
                {student && (
                  <Button onClick={handleOpenAssignModal} className="gap-2">
                    <UserPlus className="h-4 w-4" />
                    {student.instructor
                      ? "Change Instructor"
                      : "Assign Student"}
                  </Button>
                )}
              </CardHeader>
              <CardContent className="max-w-full overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-w-full">
                  <div>
                    <Label htmlFor="first_name">First Name</Label>
                    <Input
                      type="text"
                      id="first_name"
                      value={student.first_name}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input
                      type="text"
                      id="last_name"
                      value={student.last_name}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      type="email"
                      id="email"
                      value={student.email}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      type="text"
                      id="phone"
                      value={student.phone}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="date_of_birth">Date of Birth</Label>
                    <Input
                      type="text"
                      id="date_of_birth"
                      value={student.date_of_birth}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="permit_number">Learner Permit Number</Label>
                    <Input
                      type="text"
                      id="permit_number"
                      value={student.permit_number || "N/A"}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="guardian_name">Guardian Name</Label>
                    <Input
                      type="text"
                      id="guardian_name"
                      value={student.guardian_name}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="middle_name">Middle Name</Label>
                    <Input
                      type="text"
                      id="middle_name"
                      value={student.middle_name}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="permit_issue_date">Permit Issue Date</Label>
                    <Input
                      type="text"
                      id="permit_issue_date"
                      value={student.permit_issue_date || "N/A"}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="permit_expiration_date">
                      Permit Expiration Date
                    </Label>
                    <Input
                      type="text"
                      id="permit_expiration_date"
                      value={student.permit_expiration_date || "N/A"}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="certificate_number">
                      Certificate Number
                    </Label>
                    <Input
                      type="text"
                      id="certificate_number"
                      value={student.certificate_number || "N/A"}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      type="text"
                      id="city"
                      value={student.city || "N/A"}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="zip_code">Zip Code</Label>
                    <Input
                      type="text"
                      id="zip_code"
                      value={student.zip_code || "N/A"}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="payment_method">Payment Method</Label>
                    <Input
                      type="text"
                      id="payment_method"
                      value={
                        student.payment_methods?.join(", ") || "Not specified"
                      }
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="instructor">Assigned Instructor</Label>
                    <Input
                      type="text"
                      id="instructor"
                      value={
                        student.instructor
                          ? student.instructor.name
                          : "Pending Assignment"
                      }
                      disabled
                      className={
                        !student.instructor ? "text-orange-600 font-medium" : ""
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Packages Section */}
          <div className="w-full mt-4 max-w-full overflow-hidden">
            <Card className="xl:col-span-2 max-w-full overflow-hidden">
              <CardHeader>
                <CardTitle>Packages</CardTitle>
                <CardDescription>Student's enrolled packages</CardDescription>
              </CardHeader>
              <CardContent>
                {student.packages && student.packages.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {student.packages.map((pkg) => (
                      <Card key={pkg.id} className="border-2">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base">
                            {pkg.package_name}
                          </CardTitle>
                          <Badge variant="secondary" className="w-fit">
                            {pkg.package_type_display}
                          </Badge>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-primary">
                            ${parseFloat(pkg.price).toFixed(2)}
                          </div>
                          <div className="text-xs text-muted-foreground mt-2">
                            Added: {new Date(pkg.created).toLocaleDateString()}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Alert>
                    <AlertTitle>No Packages</AlertTitle>
                    <AlertDescription>
                      This student has no packages enrolled yet.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="w-full mt-4 max-w-full overflow-hidden">
            <Card className="xl:col-span-2 max-w-full overflow-hidden">
              <CardHeader className="flex flex-row justify-between items-center">
                <div className="grid gap-2">
                  <CardTitle>One-on-One Sessions</CardTitle>
                  <CardDescription>
                    View one-on-one sessions involving the student
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="max-w-full overflow-hidden">
                <DataTable
                  link={`/verifications/`}
                  columns={oneOnOneColumns}
                  data={oneOnOneData}
                  loading={loading}
                  filterColumn="session_date"
                  showFilter={true}
                />
              </CardContent>
            </Card>
          </div>

          <div className="w-full mt-4 max-w-full overflow-hidden">
            <Card className="xl:col-span-2 max-w-full overflow-hidden">
              <CardHeader className="flex flex-row justify-between items-center">
                <div className="grid gap-2">
                  <CardTitle>Previous Payments</CardTitle>
                  <CardDescription>
                    Following are the payments made by the student
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="max-w-full overflow-hidden">
                <DataTable
                  link={`/verifications/`}
                  columns={revenueColumns}
                  data={revenueData}
                  loading={loading}
                  filterColumn="session_date"
                  showFilter={true}
                />
              </CardContent>
            </Card>
          </div>

          <div className="w-full mt-4 max-w-full overflow-hidden">
            <Card className="xl:col-span-2 max-w-full overflow-hidden">
              <CardHeader className="flex flex-row justify-between items-center">
                <div className="grid gap-2">
                  <CardTitle>Driving Sessions</CardTitle>
                  <CardDescription>
                    View driving sessions involving the student
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="max-w-full overflow-hidden">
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

      {/* Assign Student Modal */}
      <Dialog open={isAssignModalOpen} onOpenChange={setIsAssignModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {student?.instructor
                ? "Change Instructor"
                : "Assign Student to Instructor"}
            </DialogTitle>
            <DialogDescription>
              {student?.instructor
                ? `Change the instructor for ${student.first_name} ${student.last_name}.`
                : `Select an instructor to assign ${student?.first_name} ${student?.last_name} to.`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="student-name">Student Name</Label>
              <Input
                id="student-name"
                value={
                  student ? `${student.first_name} ${student.last_name}` : ""
                }
                disabled
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="instructor">Select Instructor</Label>
              <Select
                value={selectedInstructor}
                onValueChange={setSelectedInstructor}
              >
                <SelectTrigger id="instructor">
                  <SelectValue placeholder="Choose an instructor" />
                </SelectTrigger>
                <SelectContent>
                  {instructors.map((instructor) => (
                    <SelectItem key={instructor.id} value={instructor.id}>
                      {instructor.user?.first_name} {instructor.user?.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAssignModalOpen(false)}
              disabled={isAssigning}
            >
              Cancel
            </Button>
            <Button onClick={handleAssignStudent} disabled={isAssigning}>
              {isAssigning ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Assigning...
                </>
              ) : (
                "Assign Student"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ViewStudent;
