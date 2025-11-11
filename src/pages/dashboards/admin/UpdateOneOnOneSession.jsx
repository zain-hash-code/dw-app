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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Calendar } from "@/components/ui/calendar";
import { StudentPicker } from "@/components/custom/dashboard/admin/StudentPicker";

import {
  createOneOnOneSession,
  updateOneOnOneSession,
  fetchPrerequisites,
  fetchOneOnOneSession,
} from "@/services/admin/OneOnOneSessionService";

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
  const [pairs, setPairs] = useState([]);
  const [openDriver, setOpenDriver] = useState([]);
  const [openObserver, setOpenObserver] = useState([]);
  const [openStudent, setOpenStudent] = useState(false);
  const [signaturePath, setSignaturePath] = useState("");
  const formSchema = z.object({
    session_date: z.string(),
    instructor_id: z.string().min(1, { message: "Instructor ID is required" }),
    status: z.number().optional(),
    student_id: z.number(),
    session_start_time: z.string(),
    session_end_time: z.string(),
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
      signature_path: "",
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const { instructors, students } = await fetchPrerequisites();
        setInstructors(instructors); // Correct this line to set instructors directly
        console.log("Is edit", isEdit);
        if (isEdit) {
          const result = await fetchOneOnOneSession(id);
          console.log("res", result);
          if (result) {
            reset(result);
            setSelectedInstructor(result.instructor_id);
            setSelectedDate(new Date(result.session_date));

            const parsedSessionStartTime = result.session_start_time
              ? parse(result.session_start_time, "hh:mm a", new Date())
              : null;
            const parsedSessionEndTime = result.session_end_time
              ? parse(result.session_end_time, "hh:mm a", new Date())
              : null;

            const formattedSessionStartTime = parsedSessionStartTime
              ? format(parsedSessionStartTime, "HH:mm")
              : "";
            const formattedSessionEndTime = parsedSessionEndTime
              ? format(parsedSessionEndTime, "HH:mm")
              : "";
            setSignaturePath(result.signature_path || "");

            setSessionStartTime(formattedSessionStartTime);
            setSessionEndTime(formattedSessionEndTime);

            setSelectedStudents([result.student_id]);

            const selectedInstructorStudents = instructors.find(
              (inst) => inst.id === result.instructor_id
            )?.students;
            setStudents(selectedInstructorStudents || []);
          }
        }
        setLoading(false);
      } catch (err) {
        console.error(err.message);
      }
    };

    fetchData();
  }, [id, reset, isEdit]);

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
        instructor_id: selectedInstructor,
        student_id: selectedStudents[0], // Assuming single student selection
        session_start_time: format(
          parse(sessionStartTime, "HH:mm", new Date()),
          "HH:mm"
        ),
        session_end_time: format(
          parse(sessionEndTime, "HH:mm", new Date()),
          "HH:mm"
        ),
        signature_path: signaturePath, // Adjust based on your requirements
      };
      console.log(sessionData);

      let response;
      if (isEdit) {
        response = await updateOneOnOneSession(id, sessionData);
        toast({
          title: "Success",
          description: "Driving session updated successfully.",
        });
      } else {
        console.log("Session Data", sessionData);
        response = await createOneOnOneSession(sessionData);
        toast({
          title: "Success",
          description: "Driving session created successfully.",
        });
      }
      navigate("/admin/one-on-one-sessions"); // Redirect on success
    } catch (error) {
      console.error("Failed to create/update the 1 on 1 session", error);
      if (error.response && error.response.status === 422) {
        const errorMessagesArray = Object.values(
          error.response.data.errors
        ).flat();
        setNewErrorMessages([...new Set(errorMessagesArray)]); // Remove duplicates
      }
      toast({
        title: "Error",
        description: "Failed to create/update the 1 on 1 session.",
        variant: "destructive",
      });
    } finally {
      setLoading(false); // Set loading to false when submission ends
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

  const handleInstructorChange = (instructorId) => {
    console.log(instructorId);
    setSelectedInstructor(instructorId);
    setValue("instructor_id", instructorId);
    setOpenInstructor(false);
    // Set students based on selected instructor
    const selectedInstructorStudents = instructors.find(
      (inst) => inst.id === instructorId
    )?.students;
    setStudents(selectedInstructorStudents || []);
    setSelectedStudents([]); // Reset selected students
    setValue("student_id", ""); // Reset student_id value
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
    setSessionStartTime(e.target.value);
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
                        <CardTitle>Create 1 On 1 - Driving Session</CardTitle>
                      </div>
                      <CardDescription className="hidden md:block">
                        Manage your one on one sessions & their details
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
                                      <span className="text-black/40">
                                        (
                                        {
                                          instructor.instructor_profile
                                            ?.license_number
                                        }
                                        )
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
                      <Label htmlFor="student_id">Students</Label>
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
                              : "Select Student"}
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

                    <div className="col-span-2">
                      <div className="flex flex-col justify-start items-start gap-1 col-span-2">
                        <Label>Signature</Label>
                        {signaturePath && (
                          <img src={signaturePath} alt="Signature" />
                        )}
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
