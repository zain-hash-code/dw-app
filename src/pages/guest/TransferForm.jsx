import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { RadioGroup, RadioGroupItem } from "../../components/ui/radio-group";
import { Label } from "../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  getStudentTransferData,
  getAllInstructors,
  processStudentTransfer,
} from "../../services/transferService";
import {
  Loader2,
  User,
  Mail,
  Phone,
  MapPin,
  Package,
  GraduationCap,
} from "lucide-react";

const TransferForm = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [instructors, setInstructors] = useState([]);
  const [transferType, setTransferType] = useState("");
  const [selectedInstructor, setSelectedInstructor] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setInitialLoading(true);
        setError("");

        // Load student data and instructors in parallel
        const [studentData, instructorsData] = await Promise.all([
          getStudentTransferData(studentId),
          getAllInstructors(),
        ]);

        setStudent(studentData);
        setInstructors(instructorsData);
      } catch (err) {
        setError(err.message || "Failed to load data");
      } finally {
        setInitialLoading(false);
      }
    };

    if (studentId) {
      loadData();
    }
  }, [studentId]);

  const handleTransfer = async (e) => {
    e.preventDefault();

    if (!transferType) {
      setError("Please select a transfer type");
      return;
    }

    if (transferType === "instructor" && !selectedInstructor) {
      setError("Please select an instructor");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const transferData = { transfer_type: transferType };
      if (transferType === "instructor") {
        transferData.instructor_id = parseInt(selectedInstructor);
      }

      const result = await processStudentTransfer(studentId, transferData);

      if (result.success) {
        // Redirect to success page
        navigate("/transfer-success", {
          state: {
            message: result.message,
            studentName: `${student.first_name} ${student.last_name}`,
            transferType: transferType === "admin" ? "Admin" : "Instructor",
          },
        });
      }
    } catch (err) {
      setError(err.message || "Failed to process transfer");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-gray-600">Loading student data...</p>
        </div>
      </div>
    );
  }

  if (error && !student) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleCancel} className="w-full">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Transfer Student</h1>
          <p className="text-gray-600 mt-2">
            Transfer this student to an admin or another instructor
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Student Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Student Details
              </CardTitle>
              <CardDescription>Current student information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900">
                      {student?.first_name} {student?.last_name}
                    </p>
                    <p className="text-sm text-gray-500">Full Name</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900">
                      {student?.email}
                    </p>
                    <p className="text-sm text-gray-500">Email</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900">
                      {student?.phone}
                    </p>
                    <p className="text-sm text-gray-500">Phone</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900">{student?.city}</p>
                    <p className="text-sm text-gray-500">City</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Package className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900">
                      {student?.package}
                    </p>
                    <p className="text-sm text-gray-500">Package</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <GraduationCap className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900">
                      {student?.instructor?.name || "None"}
                    </p>
                    <p className="text-sm text-gray-500">Current Instructor</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Transfer Form */}
          <Card>
            <CardHeader>
              <CardTitle>Transfer Options</CardTitle>
              <CardDescription>
                Choose where to transfer this student
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleTransfer} className="space-y-6">
                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <div className="space-y-4">
                  <Label className="text-base font-medium">Transfer Type</Label>
                  <RadioGroup
                    value={transferType}
                    onValueChange={setTransferType}
                    className="space-y-3"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="admin" id="admin" />
                      <Label
                        htmlFor="admin"
                        className="text-sm font-normal cursor-pointer"
                      >
                        Transfer to Admin
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="instructor" id="instructor" />
                      <Label
                        htmlFor="instructor"
                        className="text-sm font-normal cursor-pointer"
                      >
                        Transfer to Another Instructor
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {transferType === "instructor" && (
                  <div className="space-y-2">
                    <Label htmlFor="instructor-select">Select Instructor</Label>
                    <Select
                      value={selectedInstructor}
                      onValueChange={setSelectedInstructor}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select an instructor..." />
                      </SelectTrigger>
                      <SelectContent>
                        {instructors.map((instructor) => (
                          <SelectItem
                            key={instructor.id}
                            value={instructor.id.toString()}
                          >
                            {instructor.user.name} ({instructor.user.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <Button
                    type="submit"
                    disabled={loading || !transferType}
                    className="flex-1"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      "Transfer Student"
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TransferForm;
