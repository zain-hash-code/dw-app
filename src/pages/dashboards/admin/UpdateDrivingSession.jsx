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
  createDrivingSession,
  fetchDrivingSession,
  updateDrivingSession,
  fetchPrerequisites,
  fetchPrerequisitesForInstructor,
  fetchDrivingSessionForEdit,
  fetchInstructorsOnly,
} from "@/services/admin/drivingSessionService";
import Spinner from "@/components/ui/spinner";
import { useToast } from "@/components/ui/use-toast";
import useSessionCountStore from "@/services/stores/sessionCountStore";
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

const UpdateDrivingSession = () => {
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
  const [loadingStudents, setLoadingStudents] = useState(false); // Separate loading state for students

  const [pairs, setPairs] = useState([]);
  const [openDriver, setOpenDriver] = useState([]);
  const [openObserver, setOpenObserver] = useState([]);

  const formSchema = z.object({
    session_date: z.string(),
    instructor_id: z.string().min(1, { message: "Instructor ID is required" }),
    status: z.number().optional(),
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
      session_date: format(new Date(), "MM/dd/yy"),
      instructor_id: "",
      student_id: "",
      drives_time_from: "",
      drives_time_to: "",
      observing_id: "",
      observes_time_from: "",
      observes_time_to: "",
      status: 1,
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        let instructors, students;
        
        if (isEdit) {
          // First fetch the driving session to get the instructor ID
          const sessionResult = await fetchDrivingSessionForEdit(id);
          if (sessionResult) {
            // Use optimized API call - only fetch students assigned to this instructor
            const prerequisites = await fetchPrerequisitesForInstructor(sessionResult.instructor_id);
            instructors = prerequisites.instructors;
            students = prerequisites.students;
            
            // Set session data
            reset(sessionResult);
            setSelectedInstructor(sessionResult.instructor_id);
            setSelectedDate(new Date(sessionResult.session_date));
            
            // For session start time, use the earliest start time from pairs
            if (sessionResult.pairs && sessionResult.pairs.length > 0) {
              const startTimes = sessionResult.pairs
                .map(pair => pair.start_time)
                .filter(time => time)
                .sort();
              
              if (startTimes.length > 0) {
                // Convert from HH:MM:SS to HH:MM format
                const formattedSessionStartTime = startTimes[0].slice(0, 5);
                setSessionStartTime(formattedSessionStartTime);
              }
            }
            
            // Extract unique student IDs from pairs with null check for student2
            const studentIds = Array.from(
              new Set(
                sessionResult.pairs.flatMap((pair) => {
                  const ids = [];
                  if (pair.student1?.id) ids.push(pair.student1.id);
                  if (pair.student2?.id) ids.push(pair.student2.id);
                  return ids;
                })
              )
            );

            setSelectedStudents(studentIds);
            setPairs(
              sessionResult.pairs.map((pair) => ({
                driver: pair.student1?.id,
                drivingTimeFrom: pair.start_time,
                drivingTimeTo: pair.end_time,
                observer: pair.student2?.id,
                observingTimeFrom: pair.start_time, // Backend doesn't separate observing times
                observingTimeTo: pair.end_time,
              }))
            );
            
            setStudents(students);
          }
        } else {
          // For create mode, fetch only instructors initially
          const instructorsResponse = await fetchInstructorsOnly();
          instructors = instructorsResponse.instructors;
          students = []; // Start with empty students array
        }
        
        // Transform instructors to add name field
        const transformedInstructors = instructors.map(instructor => ({
          ...instructor,
          name: instructor.user ? `${instructor.user.first_name} ${instructor.user.last_name}` : instructor.email || 'Unknown'
        }));
        
        setInstructors(transformedInstructors);
        if (isEdit) {
          setStudents(students);
        }

        setLoading(false);
      } catch (err) {
        console.error(err.message);
        setLoading(false);
      }
    };

    fetchData();
  }, [id, reset, isEdit]);

  // Helper function to convert 12-hour format to 24-hour format
  const convertTo24Hour = (time12h) => {
    if (!time12h) return '';
    
    // If already in 24-hour format, return as is
    if (!/AM|PM/i.test(time12h)) {
      return time12h;
    }
    
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    
    if (hours === '12') {
      hours = '00';
    }
    
    if (modifier.toUpperCase() === 'PM') {
      hours = parseInt(hours, 10) + 12;
    }
    
    return `${hours.toString().padStart(2, '0')}:${minutes}:00`;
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

    if (selectedStudents.length < 2) {
      toast({
        title: "Error",
        description: "Please select at least 2 students.",
        variant: "destructive",
      });
      return;
    }

    if (pairs.length === 0) {
      toast({
        title: "Error",
        description: "Please generate student pairings.",
        variant: "destructive",
      });
      return;
    }

    // Convert to 12-hour format with AM/PM if necessary
    let formattedSessionStartTime = sessionStartTime;
    if (!/AM|PM/i.test(sessionStartTime)) {
      const timeParts = sessionStartTime.split(":");
      let hours = parseInt(timeParts[0], 10);
      const minutes = timeParts[1];
      let suffix = hours >= 12 ? "PM" : "AM";
      if (hours === 0) {
        hours = 12;
      } else if (hours > 12) {
        hours -= 12;
      }
      formattedSessionStartTime = `${hours
        .toString()
        .padStart(2, "0")}:${minutes} ${suffix}`;
    }

    setLoading(true);
    try {
      const sessionData = {
        session_date: format(selectedDate, "yyyy-MM-dd"), // Backend expects YYYY-MM-DD format
        notes: "", // Add notes field if needed
        pairs: pairs.map((pair) => ({
          student1_id: pair.driver,
          student2_id: pair.observer,
          start_time: convertTo24Hour(pair.drivingTimeFrom),
          end_time: convertTo24Hour(pair.drivingTimeTo),
          notes: pair.notes || "",
        })),
      };

      // Add instructor_id for create operations
      if (!isEdit) {
        sessionData.instructor_id = selectedInstructor;
      }

      console.log(sessionData);

      let response;
      if (isEdit) {
        response = await updateDrivingSession(id, sessionData);
        toast({
          title: "Success",
          description: "Driving session updated successfully.",
          variant: "success",
        });
      } else {
        response = await createDrivingSession(sessionData);
        toast({
          title: "Success",
          description: "Driving session created successfully.",
          variant: "success",
        });
      }
      navigate("/admin/driving-sessions"); // Redirect on success
    } catch (error) {
      console.error("Failed to create/update driving session", error);
      toast({
        title: "Error",
        description: "Failed to create/update driving session.",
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

  const handleInstructorChange = async (instructorId) => {
    setSelectedInstructor(instructorId);
    setValue("instructor_id", instructorId);
    setOpenInstructor(false);
    
    // Clear existing selections and pairs when instructor changes
    setSelectedStudents([]);
    setPairs([]);
    
    // Fetch students for the selected instructor without showing full page loading
    try {
      setLoadingStudents(true);
      const prerequisites = await fetchPrerequisitesForInstructor(instructorId);
      setStudents(prerequisites.students);
      
      // Calculate and store session counts in Zustand
      const sessionCounts = new Map();
      prerequisites.students.forEach(student => {
        if (student.driving_sessions && Array.isArray(student.driving_sessions)) {
          const sessionCount = student.driving_sessions.length;
          sessionCounts.set(student.id, sessionCount);
          console.log(`📊 Student ${student.first_name} ${student.last_name} (${student.id}): ${sessionCount} sessions`);
        } else {
          sessionCounts.set(student.id, 0);
        }
      });
      
      // Store in Zustand
      const { setSessionCounts } = useSessionCountStore.getState();
      setSessionCounts(sessionCounts);
      console.log('📊 Session counts stored in Zustand:', sessionCounts);
      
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

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setValue("session_date", format(date, "yyyy-MM-dd"));
  };

  const generatePairs = () => {
    if (!sessionStartTime) {
      toast({
        title: "Error",
        description: "Please enter the session start time.",
        variant: "destructive",
      });
      return;
    }

    if (selectedStudents.length < 2) {
      toast({
        title: "Error",
        description: "Please select at least 2 students.",
        variant: "destructive",
      });
      return;
    }

    // Convert session start time to Date object
    const initialTime = new Date(
      `${format(selectedDate, "yyyy-MM-dd")}T${sessionStartTime}`
    );
    let pairs = [];
    let currentTime = initialTime;

    // Track driving and observing times for each student
    let drivingTimes = new Map();
    let observingTimes = new Map();

    selectedStudents.forEach((student, index) => {
      let nextStudent;
      if (index === selectedStudents.length - 1) {
        // For the last student, pair them with the previous student instead of the first one
        nextStudent = selectedStudents[selectedStudents.length - 2];
      } else {
        nextStudent = selectedStudents[(index + 1) % selectedStudents.length];
      }

      // Calculate driving times for the current student
      if (observingTimes.has(student)) {
        const observedTimes = observingTimes.get(student);
        currentTime = observedTimes.observingTimeFrom; // The time when this student has finished observing
      }

      const drivingTimeFrom = currentTime;
      const drivingTimeTo = addMinutes(drivingTimeFrom, 50);

      // Calculate observing times for the next student
      let observingTimeFrom;
      let observingTimeTo;

      if (drivingTimes.has(nextStudent)) {
        const drivenTimes = drivingTimes.get(nextStudent);
        observingTimeFrom = drivenTimes.drivingTimeFrom;
        observingTimeTo = drivenTimes.drivingTimeTo;
      } else {
        observingTimeFrom = drivingTimeTo;
        observingTimeTo = addMinutes(observingTimeFrom, 50);
      }

      pairs.push({
        driver: student,
        drivingTimeFrom: format(drivingTimeFrom, "hh:mm a"),
        drivingTimeTo: format(drivingTimeTo, "hh:mm a"),
        observer: nextStudent,
        observingTimeFrom: format(observingTimeFrom, "hh:mm a"),
        observingTimeTo: format(observingTimeTo, "hh:mm a"),
      });

      // Save driving times for the current student
      drivingTimes.set(student, {
        drivingTimeFrom: drivingTimeFrom,
        drivingTimeTo: drivingTimeTo,
      });

      // Save observing times for the next student
      observingTimes.set(nextStudent, {
        observingTimeFrom: observingTimeFrom,
        observingTimeTo: observingTimeTo,
      });

      currentTime = observingTimeTo; // Move to the next time slot
    });

    setPairs(pairs);
    setOpenDriver(new Array(pairs.length).fill(false));
    setOpenObserver(new Array(pairs.length).fill(false));
  };

  const renderPairs = () => {
    return pairs
      .map((pair, index) => {
        try {
          const driver = students.find((s) => s.id === pair.driver);
          // Add null check for observer
          const observer = pair.observer
            ? students.find((s) => s.id === pair.observer)
            : null;

          return (
            <li
              key={index}
              className="relative flex flex-col lg:grid lg:grid-cols-8 gap-4 lg:gap-x-6 items-start lg:items-center justify-center px-4 py-5 hover:bg-gray-50 dark:hover:bg-gray-800 sm:px-6 max-w-full overflow-hidden"
            >
              {/* Driver Section - Mobile: Full width, Desktop: 2 columns */}
              <div className="w-full lg:col-span-2">
                <Label htmlFor={`driver-${index}`}>Driver</Label>
                <Popover
                  open={openDriver[index]}
                  onOpenChange={(isOpen) =>
                    setOpenDriver((prev) =>
                      prev.map((open, i) => (i === index ? isOpen : open))
                    )
                  }
                  className="w-full"
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openDriver[index]}
                      className="w-full justify-between"
                    >
                      {driver
                        ? `${driver.first_name} ${driver.last_name}`
                        : "Select driver..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    side="bottom"
                    align="left"
                    className="w-[--radix-popover-trigger-width] max-h-[--radix-popover-content-available-height] p-0"
                  >
                    <Command>
                      <CommandInput placeholder="Search driver..." />
                      <CommandEmpty>No driver found.</CommandEmpty>
                      <CommandGroup>
                        <CommandList>
                          {selectedStudents.map((studentId) => {
                            const student = students.find(
                              (s) => s.id === studentId
                            );
                            return (
                              <CommandItem
                                key={studentId}
                                value={student.first_name}
                                onSelect={() => {
                                  setPairs((prev) =>
                                    prev.map((p, i) =>
                                      i === index
                                        ? { ...p, driver: studentId }
                                        : p
                                    )
                                  );
                                  setOpenDriver((prev) =>
                                    prev.map((open, i) =>
                                      i === index ? false : open
                                    )
                                  );
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    pair.driver === studentId
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {student.first_name} {student.last_name}
                              </CommandItem>
                            );
                          })}
                        </CommandList>
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Driver's Time Section - Mobile: Full width, Desktop: 2 columns */}
              <div className="w-full lg:col-span-2 justify-center items-center flex flex-col gap-y-2">
                <Label htmlFor={`driver-${index}`}>Driver's Time</Label>
                <Badge className="text-sm" variant="secondary">
                  {pair.drivingTimeFrom} - {pair.drivingTimeTo}
                </Badge>
              </div>

              {/* Observer Section - Mobile: Full width, Desktop: 2 columns */}
              <div className="w-full lg:col-span-2">
                <Label htmlFor={`observer-${index}`}>Observes</Label>
                <Popover
                  open={openObserver[index]}
                  onOpenChange={(isOpen) =>
                    setOpenObserver((prev) =>
                      prev.map((open, i) => (i === index ? isOpen : open))
                    )
                  }
                  className="w-full"
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openObserver[index]}
                      className="w-full justify-between"
                    >
                      {observer
                        ? `${observer.first_name} ${observer.last_name}`
                        : "Select observer..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    side="bottom"
                    align="left"
                    className="w-[--radix-popover-trigger-width] max-h-[--radix-popover-content-available-height] p-0"
                  >
                    <Command>
                      <CommandInput placeholder="Search observer..." />
                      <CommandEmpty>No observer found.</CommandEmpty>
                      <CommandGroup>
                        <CommandList>
                          {selectedStudents.map((studentId) => {
                            const student = students.find(
                              (s) => s.id === studentId
                            );
                            return (
                              <CommandItem
                                key={studentId}
                                value={student.first_name}
                                onSelect={() => {
                                  setPairs((prev) =>
                                    prev.map((p, i) =>
                                      i === index
                                        ? { ...p, observer: studentId }
                                        : p
                                    )
                                  );
                                  setOpenObserver((prev) =>
                                    prev.map((open, i) =>
                                      i === index ? false : open
                                    )
                                  );
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    pair.observer === studentId
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {student.first_name} {student.last_name}
                              </CommandItem>
                            );
                          })}
                        </CommandList>
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Observation Time Section - Mobile: Full width, Desktop: 2 columns */}
              <div className="w-full lg:col-span-2 justify-center items-center flex flex-col gap-y-2">
                <Label htmlFor={`driver-${index}`}>Observation Time</Label>
                <Badge className="text-sm" variant="secondary">
                  {pair.observingTimeFrom} - {pair.observingTimeTo}
                </Badge>
              </div>
            </li>
          );
        } catch (error) {
          console.error("Error rendering pair:", error);
          return null;
        }
      })
      .filter(Boolean); // Filter out any null items if errors occurred
  };

  const handleSessionStartTimeChange = (e) => {
    setSessionStartTime(e.target.value);
  };

  const renderSelectedAvatars = () => {
    try {
      const maxVisible = 6;
      const validStudents = selectedStudents
        .map((studentId) => students.find((s) => s.id === studentId))
        .filter((student) => student != null);

      const visibleStudents = validStudents.slice(0, maxVisible);
      const extraCount = validStudents.length - maxVisible;

      return (
        <div className="flex flex-wrap -space-x-0.5 h-auto max-w-full overflow-hidden">
          {visibleStudents.map((student) => (
            <div
              key={student.id}
              className="h-8 w-8 rounded-full bg-gray-300 dark:bg-gray-600 ring-2 ring-white dark:ring-gray-800 flex items-center justify-center"
            >
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {student.first_name.charAt(0)}
              </span>
            </div>
          ))}
          {extraCount > 0 && (
            <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700 ring-2 ring-white dark:ring-gray-800 flex items-center justify-center">
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                +{extraCount} more
              </span>
            </div>
          )}
        </div>
      );
    } catch (error) {
      console.error("Error rendering avatars:", error);
      return <div className="flex flex-wrap -space-x-0.5 h-auto max-w-full overflow-hidden"></div>;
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

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 max-w-full overflow-hidden">
          <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-6 max-w-full overflow-hidden">
            <div className="w-full space-y-6 max-w-full overflow-hidden">
              <Card className="xl:col-span-2 max-w-full overflow-hidden">
                <CardHeader className="flex pb-2 max-w-full overflow-hidden">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 max-w-full overflow-hidden">
                    <div className="grid gap-2">
                      <div>
                        <CardTitle>General Information</CardTitle>
                      </div>
                      <CardDescription>
                        Fill in the form below to create a new driving session.
                      </CardDescription>
                    </div>

                    <div className="whitespace-nowrap">
                      <Button type="submit" className="whitespace-nowrap">
                        <SaveAll className="w-4 h-4 mr-2" />
                        Save Session
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="max-w-full overflow-hidden">
                  <div className="mb-4">
                    {errorMessages.length > 0 && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{errorMessages}</AlertDescription>
                      </Alert>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-full">
                    {/* Session Date */}
                    <div className="w-full">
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
                    <div className="w-full">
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
                    <div className="w-full">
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
                      />
                    </div>

                    {errors.exampleRequired && (
                      <span>This field is required</span>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="xl:col-span-2 max-w-full overflow-hidden">
                <CardHeader className="flex flex-col sm:flex-row justify-between gap-4 max-w-full overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="grid gap-2">
                      <div>
                        <CardTitle>Students</CardTitle>
                      </div>
                      <CardDescription>
                        {loadingStudents 
                          ? "Loading students..." 
                          : selectedInstructor 
                            ? "Pick the students for the driving session." 
                            : "Select an instructor first to load students."}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 max-w-full overflow-hidden">
                    {loadingStudents ? (
                      <Spinner className="h-6 w-6" />
                    ) : (
                      <>
                        {renderSelectedAvatars()}
                        <StudentPicker
                          students={students}
                          selectedStudents={selectedStudents}
                          setSelectedStudents={setSelectedStudents}
                          disabled={!selectedInstructor || loadingStudents}
                        />
                      </>
                    )}
                  </div>
                </CardHeader>
              </Card>

              <Card className="xl:col-span-2 max-w-full overflow-hidden">
                <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 max-w-full overflow-hidden">
                  <div className="grid gap-2">
                    <div>
                      <CardTitle>Pairings</CardTitle>
                    </div>
                    <CardDescription>
                      Generate and manage student pairings for this session
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={generatePairs}
                    className="whitespace-nowrap"
                  >
                    Generate Pairing{" "}
                    <Sparkles className="w-4 h-4 ml-2 text-black/60 dark:text-gray-400" />
                  </Button>
                </CardHeader>
                <CardContent className="max-w-full overflow-hidden">
                  <ul
                    role="list"
                    className="divide-y divide-gray-100 dark:divide-gray-700 overflow-hidden bg-white dark:bg-gray-900 shadow-sm ring-1 ring-gray-900/5 dark:ring-gray-700/50 sm:rounded-xl"
                  >
                    {pairs.length > 0 ? (
                      renderPairs()
                    ) : (
                      <button
                        type="button"
                        className="relative block w-full rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 p-12 text-center hover:border-gray-400 dark:hover:border-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                      >
                        <Workflow className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500 font-normal" />
                        <span className="mt-2 block text-sm font-normal text-gray-900 dark:text-gray-100">
                          Click <strong>Generate Pairing</strong> to create
                          student pairs
                        </span>
                      </button>
                    )}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default UpdateDrivingSession;
