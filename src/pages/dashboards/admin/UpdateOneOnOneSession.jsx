import { useEffect, useState } from "react";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  Check,
  ChevronsUpDown,
  CalendarIcon,
  Workflow,
  Sparkles,
  SaveAll,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Calendar } from "@/components/ui/calendar";
import { StudentPicker } from "@/components/custom/dashboard/admin/StudentPicker";

import {
  createOneOnOneSession,
  updateOneOnOneSession,
  fetchPrerequisitesForInstructor,
  fetchOneOnOneSession,
} from "@/services/admin/OneOnOneSessionService";
import { fetchInstructorsOnly } from "@/services/admin/drivingSessionService";

import Spinner from "@/components/ui/spinner";
import { useToast } from "@/components/ui/use-toast";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { addMinutes, format, parse } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import SignatureComponent from "@/components/custom/instructor/SignatureComponent";

const UpdateOneOnOneSession = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const isEdit = Boolean(id);

  const [instructors, setInstructors] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedInstructor, setSelectedInstructor] = useState("");
  const [openInstructor, setOpenInstructor] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [newErrorMessages, setNewErrorMessages] = useState([]);
  const [sessionEndTime, setSessionEndTime] = useState(null);
  const [loadingStudents, setLoadingStudents] = useState(false); // Separate loading state for students
  const [pairs, setPairs] = useState([]);
  const [openDriver, setOpenDriver] = useState([]);
  const [openObserver, setOpenObserver] = useState([]);
  const [openStudent, setOpenStudent] = useState(false);
  const [signaturePath, setSignaturePath] = useState("");
  const [notes, setNotes] = useState("");
  const formSchema = z.object({
    session_date: z.string(),
    instructor_id: isEdit ? z.string().optional() : z.string().min(1, { message: "Instructor ID is required" }),
    status: z.number().optional(),
    student_id: z.string().min(1, { message: "Student ID is required" }),
    session_start_time: z.string(),
    session_end_time: z.string(),
    notes: z.string().optional(),
    signature_path: z.string().optional(),
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      session_date: format(new Date(), "yyyy-MM-dd"),
      instructor_id: "",
      student_id: "",
      session_start_time: "",
      session_end_time: "",
      notes: "",
      signature_path: "",
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        let instructors, students;
        
        if (isEdit) {
          // First fetch the session to get the instructor ID
          const sessionResult = await fetchOneOnOneSession(id);
          console.log("📥 Fetched session result:", sessionResult);
          if (sessionResult) {
            // Fetch instructors and students for this instructor
            const instructorsResponse = await fetchInstructorsOnly();
            instructors = instructorsResponse.instructors;
            
            const prerequisites = await fetchPrerequisitesForInstructor(sessionResult.instructor_id);
            students = prerequisites.students;
            
            // Transform instructors to add name field
            const transformedInstructors = instructors.map(instructor => ({
              ...instructor,
              name: instructor.user ? `${instructor.user.first_name} ${instructor.user.last_name}` : instructor.email || 'Unknown'
            }));
            
            setInstructors(transformedInstructors);
            setStudents(students);
            
            // Set session data
            setSelectedInstructor(sessionResult.instructor_id);
            setValue("instructor_id", sessionResult.instructor_id);
            setSelectedDate(new Date(sessionResult.session_date));
            
            // Parse time from HH:MM:SS format
            const startTime = sessionResult.session_start_time ? sessionResult.session_start_time.slice(0, 5) : "";
            const endTime = sessionResult.session_end_time ? sessionResult.session_end_time.slice(0, 5) : "";
            
            setSessionStartTime(startTime);
            setSessionEndTime(endTime);
            // Use signature_view_url (presigned S3 URL) for display
            const signatureUrl = sessionResult.signature_view_url || sessionResult.signature_path || "";
            console.log("📸 Setting signature URL:", signatureUrl);
            setSignaturePath(signatureUrl);
            setNotes(sessionResult.notes || "");
            
            // Set selected student
            if (sessionResult.student && sessionResult.student.id) {
              setSelectedStudents([sessionResult.student.id]);
              setValue("student_id", sessionResult.student.id);
            }
          }
        } else {
          // For create mode, fetch only instructors initially (no students)
          const instructorsResponse = await fetchInstructorsOnly();
          instructors = instructorsResponse.instructors;
          students = []; // Start with empty students array
          
          // Transform instructors to add name field
          const transformedInstructors = instructors.map(instructor => ({
            ...instructor,
            name: instructor.user ? `${instructor.user.first_name} ${instructor.user.last_name}` : instructor.email || 'Unknown'
          }));
          
          setInstructors(transformedInstructors);
          setStudents(students);
        }
        
        setLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);
        toast({
          title: "Error",
          description: "Failed to load session data.",
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    fetchData();
  }, [id, isEdit, toast]);

  const handleSignatureSave = (signature) => {
    setSignaturePath(signature);
    setValue("signature_path", signature);
    console.log("Signature", signature);
  };
  const onSubmit = async () => {
    if (!sessionStartTime) {
      toast({
        title: "Error",
        description: "Please enter the session start time.",
        variant: "destructive",
      });
      return;
    }

    if (!sessionEndTime) {
      toast({
        title: "Error",
        description: "Please enter the session end time.",
        variant: "destructive",
      });
      return;
    }

    if (!signaturePath) {
      toast({
        title: "Error",
        description: "Please provide a signature",
        variant: "destructive",
      });
      return;
    }

    const startTime = parse(sessionStartTime, "HH:mm", new Date());
    const endTime = parse(sessionEndTime, "HH:mm", new Date());
    if (endTime <= startTime) {
      toast({
        title: "Error",
        description: "Session end time must be after session start time.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const sessionData = {
        session_date: format(selectedDate, "yyyy-MM-dd"),
        student_id: selectedStudents[0], // Assuming single student selection
        session_start_time: `${sessionStartTime}:00`, // Backend expects HH:MM:SS
        session_end_time: `${sessionEndTime}:00`, // Backend expects HH:MM:SS
        notes: notes || "",
        signature_path: signaturePath,
      };

      // Add instructor_id for create operations only
      if (!isEdit) {
        sessionData.instructor_id = selectedInstructor;
      }

      console.log("Session Data:", sessionData);

      let response;
      if (isEdit) {
        response = await updateOneOnOneSession(id, sessionData);
        toast({
          title: "Success",
          description: "One-on-one session updated successfully.",
        });
      } else {
        response = await createOneOnOneSession(sessionData);
        toast({
          title: "Success",
          description: "One-on-one session created successfully.",
        });
      }
      navigate("/admin/one-on-one-sessions"); // Redirect on success
    } catch (error) {
      console.error("Failed to create/update one-on-one session", error);
      
      // Handle validation errors
      if (error.response && error.response.data) {
        const errorData = error.response.data;
        const errorMessagesArray = [];
        
        // Handle different error response formats
        if (errorData.errors) {
          Object.values(errorData.errors).flat().forEach(msg => errorMessagesArray.push(msg));
        } else if (typeof errorData === 'object') {
          Object.entries(errorData).forEach(([field, messages]) => {
            if (Array.isArray(messages)) {
              messages.forEach(msg => errorMessagesArray.push(`${field}: ${msg}`));
            } else {
              errorMessagesArray.push(`${field}: ${messages}`);
            }
          });
        }
        
        if (errorMessagesArray.length > 0) {
          setNewErrorMessages([...new Set(errorMessagesArray)]); // Remove duplicates
        }
      }
      
      toast({
        title: "Error",
        description: error.response?.data?.detail || error.message || "Failed to create/update one-on-one session.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const errorMessages = Object.entries(errors).map(([field, error]) => (
    <div key={field} style={{ marginBottom: "10px", color: "red" }}>
      <span>
        {field.charAt(0).toUpperCase() + field.slice(1)}:{" "}
        {error.message || "Invalid input"}
      </span>
    </div>
  ));

  const handleInstructorChange = async (instructorId) => {
    setSelectedInstructor(instructorId);
    setValue("instructor_id", instructorId);
    setOpenInstructor(false);
    
    // Clear existing students and selected student when instructor changes
    setSelectedStudents([]);
    setValue("student_id", "");
    
    // Fetch students for the selected instructor without showing full page loading
    try {
      setLoadingStudents(true);
      const prerequisites = await fetchPrerequisitesForInstructor(instructorId);
      setStudents(prerequisites.students);
      
      toast({
        title: "Students Loaded",
        description: `Loaded ${prerequisites.students.length} students for this instructor.`,
      });
    } catch (error) {
      console.error("Failed to fetch students for instructor", error);
      toast({
        title: "Error",
        description: "Failed to load students for this instructor.",
        variant: "destructive",
      });
    } finally {
      setLoadingStudents(false);
    }
  };
  const handleSessionEndTimeChange = (e) => {
    console.log("Session end time", e.target.value);
    setSessionEndTime(e.target.value);
  };
  const handleSignatureClear = () => {
    setSignaturePath("");
    setValue("signature_path", "");
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setValue("session_date", format(date, "yyyy-MM-dd"));
  };

  const handleSessionStartTimeChange = (e) => {
    const startTime = e.target.value;
    setSessionStartTime(startTime);
    
    // Automatically set end time to 50 minutes after start time
    if (startTime) {
      try {
        const [hours, minutes] = startTime.split(':').map(Number);
        const startDate = new Date();
        startDate.setHours(hours, minutes, 0, 0);
        
        // Add 50 minutes
        const endDate = addMinutes(startDate, 50);
        
        // Format as HH:mm
        const endTimeString = format(endDate, 'HH:mm');
        setSessionEndTime(endTimeString);
      } catch (error) {
        console.error('Error calculating end time:', error);
      }
    }
  };

  const handleStudentChange = (studentId) => {
    const isSelected = selectedStudents.includes(studentId);
    const updatedSelectedStudents = isSelected
      ? selectedStudents.filter((id) => id !== studentId)
      : [...selectedStudents, studentId];
    setSelectedStudents(updatedSelectedStudents);
    setValue("student_id", updatedSelectedStudents);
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

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-6">
            <div className="w-full space-y-6">
              {/* Error Messages */}
              {newErrorMessages.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>
                    {newErrorMessages.map((msg, index) => (
                      <div key={index}>{msg}</div>
                    ))}
                  </AlertDescription>
                </Alert>
              )}

              <Card className="xl:col-span-2">
                <CardHeader className="flex pb-2">
                  <div className="flex items-center justify-between">
                    <div className="grid gap-2">
                      <div>
                        <CardTitle>One-on-One Session</CardTitle>
                      </div>
                      <CardDescription className="hidden md:block">
                        Create or edit one-on-one driving sessions
                      </CardDescription>
                    </div>

                    <div>
                      <Button type="submit">
                        <SaveAll className="w-4 h-4 mr-2" />
                        Save Session
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    {errorMessages.length > 0 && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{errorMessages}</AlertDescription>
                      </Alert>
                    )}
                  </div>

                  <div className="grid md:grid-cols-6 grid-cols-2 gap-4">
                    {/* Session Date */}
                    <div className="col-span-2">
                      <Label htmlFor="session_date">Session Date</Label>
                      <div>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full justify-start text-left font-normal",
                                !selectedDate && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {selectedDate ? (
                                format(selectedDate, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={selectedDate}
                              onSelect={handleDateChange}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>

                    {/* Instructor Combobox */}
                    <div className="col-span-2">
                      <Label htmlFor="instructor_id">Instructor</Label>
                      <Popover
                        open={openInstructor}
                        onOpenChange={setOpenInstructor}
                        className="w-full"
                      >
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openInstructor}
                            className="w-full justify-between"
                          >
                            {selectedInstructor
                              ? instructors.find(
                                  (instructor) =>
                                    instructor.id === selectedInstructor
                                )?.name
                              : "Select instructor..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          side="bottom"
                          align="left"
                          className="w-[--radix-popover-trigger-width] max-h-[--radix-popover-content-available-height] p-0"
                        >
                          <Command>
                            <CommandInput placeholder="Search instructor..." />
                            <CommandEmpty>No instructor found.</CommandEmpty>
                            <CommandGroup>
                              <CommandList>
                                {instructors.map((instructor) => (
                                  <CommandItem
                                    key={instructor.id}
                                    value={instructor.name}
                                    onSelect={() => {
                                      handleInstructorChange(instructor.id);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        selectedInstructor === instructor.id
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    <h4>
                                      {instructor.name}{" "}
                                      <span className="text-black/40 dark:text-gray-400">
                                        ({instructor.license_number || 'No License'})
                                      </span>
                                    </h4>
                                  </CommandItem>
                                ))}
                              </CommandList>
                            </CommandGroup>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      <input
                        type="hidden"
                        {...register("instructor_id")}
                        value={selectedInstructor}
                      />
                    </div>
                    {/* Driving Time From */}
                    <div className="col-span-2">
                      <Label htmlFor="drives_time_from">
                        Session Starts From
                      </Label>
                      <Input
                        type="time"
                        placeholder="HH:MM"
                        id="drives_time_from"
                        required
                        value={sessionStartTime || ""}
                        onChange={handleSessionStartTimeChange}
                        // {...register("session_start_time")}
                      />
                    </div>

                    {/* Students Picker */}
                    <div className="col-span-3">
                      <Label htmlFor="student_id">
                        {loadingStudents ? "Loading students..." : "Students"}
                      </Label>
                      {loadingStudents ? (
                        <div className="flex items-center justify-center h-10 border rounded-md">
                          <Spinner className="h-5 w-5" />
                        </div>
                      ) : (
                        <Popover
                          open={openStudent}
                          onOpenChange={setOpenStudent}
                          className="w-full"
                        >
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={openStudent}
                              className="w-full justify-between"
                              disabled={!selectedInstructor || loadingStudents}
                            >
                              {selectedStudents.length > 0
                                ? students.find(
                                    (student) =>
                                      student.id === selectedStudents[0]
                                  )?.first_name +
                                  " " +
                                  students.find(
                                    (student) =>
                                      student.id === selectedStudents[0]
                                  )?.last_name
                                : selectedInstructor 
                                  ? "Select Student" 
                                  : "Select instructor first"}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent
                            side="bottom"
                            align="left"
                            className="w-[--radix-popover-trigger-width] max-h-[--radix-popover-content-available-height] p-0"
                          >
                            <Command>
                              <CommandInput placeholder="Search students..." />
                              <CommandEmpty>No students found.</CommandEmpty>
                              <CommandGroup>
                                <CommandList>
                                  {students !== undefined &&
                                    students.map((student) => (
                                      <CommandItem
                                        key={student.id}
                                        value={student.id}
                                        onSelect={() => {
                                          setSelectedStudents([student.id]);
                                          setValue("student_id", student.id);
                                          setOpenStudent(false);
                                        }}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            selectedStudents.includes(student.id)
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                        <h4>
                                          {student.first_name +
                                            " " +
                                            student.last_name +
                                            (student.learner_permit_number
                                              ? " - (" +
                                                student.learner_permit_number +
                                                ")"
                                              : "")}
                                        </h4>
                                      </CommandItem>
                                    ))}
                                </CommandList>
                              </CommandGroup>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      )}
                      <input
                        type="hidden"
                        {...register("student_id")}
                        value={selectedStudents}
                      />
                    </div>

                    {/* Driving Time To */}
                    <div className="col-span-3">
                      <Label htmlFor="session_end_time">Session Ends At</Label>
                      <Input
                        type="time"
                        placeholder="HH:MM"
                        id="session_end_time"
                        required
                        value={sessionEndTime || ""}
                        onChange={handleSessionEndTimeChange}
                      />
                    </div>

                    {/* Notes Field */}
                    <div className="col-span-6">
                      <Label htmlFor="notes">Notes (Optional)</Label>
                      <Textarea
                        id="notes"
                        placeholder="Add any notes about this session..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="min-h-[80px] dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                      />
                    </div>

                    <div className="col-span-6">
                      <div className="flex flex-col justify-start items-start gap-1">
                        <Label>Signature</Label>
                        {console.log("🖼️ Rendering signature section, signaturePath:", signaturePath)}
                        {signaturePath && (
                          <div className="p-4 bg-white dark:bg-gray-100 border border-border rounded-md">
                            <img 
                              src={signaturePath} 
                              alt="Signature" 
                              className="max-w-full h-auto"
                              onError={(e) => {
                                console.error("❌ Image failed to load:", signaturePath);
                                console.error("Error event:", e);
                              }}
                              onLoad={() => console.log("✅ Image loaded successfully:", signaturePath)}
                            />
                          </div>
                        )}
                        {!signaturePath && <p className="text-sm text-gray-500">No signature available</p>}
                        <div className="mt-4">
                          <SignatureComponent
                            onSave={handleSignatureSave}
                            onClear={handleSignatureClear}
                          />
                        </div>
                      </div>
                    </div>

                    {errors.exampleRequired && (
                      <span>This field is required</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default UpdateOneOnOneSession;
