import { useEffect, useState } from "react";
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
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
import { StudentPicker } from "@/components/custom/dashboard/instructor/StudentPicker";

import {
  createDrivingSession,
  fetchDrivingSession,
  updateDrivingSession,
  fetchPrerequisites,
  fetchDrivingSessionForEdit,
} from "@/services/instructor/drivingSessionService";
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
  const [newErrorMessages, setNewErrorMessages] = useState([]);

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
      session_date: format(new Date(), "yyyy-MM-dd"),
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
        console.log('📥 Fetching prerequisites...');
        const { instructor, students } = await fetchPrerequisites();
        console.log('✅ Prerequisites fetched:', { instructor, students });
        
        setSelectedInstructor(instructor.id);
        setValue("instructor_id", instructor.id);
        
        // Sort students in descending order by name (Z to A)
        const sortedStudents = [...students].sort((a, b) => {
          const nameA = `${a.first_name} ${a.last_name}`.toLowerCase();
          const nameB = `${b.first_name} ${b.last_name}`.toLowerCase();
          return nameB.localeCompare(nameA);
        });
        
        setStudents(sortedStudents);
        setInstructors([instructor]);

        if (isEdit) {
          console.log('📥 Fetching driving session for edit:', id);
          const result = await fetchDrivingSessionForEdit(id);
          console.log('✅ Driving session fetched:', result);
          
          if (result) {
            setSelectedDate(new Date(result.session_date));
            setValue("session_date", result.session_date);
            
            // Django API structure: pairs have student1 and student2
            if (result.pairs && result.pairs.length > 0) {
              // Extract unique student IDs from pairs
              const studentIds = Array.from(
                new Set(
                  result.pairs.flatMap((pair) => {
                    const ids = [];
                    if (pair.student1?.id) ids.push(pair.student1.id);
                    if (pair.student2?.id) ids.push(pair.student2.id);
                    // Support legacy structure
                    if (pair.student1_id) ids.push(pair.student1_id);
                    if (pair.student2_id) ids.push(pair.student2_id);
                    return ids;
                  })
                )
              );

              setSelectedStudents(studentIds);
              
              // Convert Django pairs to frontend format
              setPairs(
                result.pairs.map((pair) => ({
                  driver: pair.student1?.id || pair.student1_id,
                  drivingTimeFrom: pair.start_time || '09:00',
                  drivingTimeTo: pair.end_time || '10:00',
                  observer: pair.student2?.id || pair.student2_id,
                  observingTimeFrom: pair.start_time || '09:00',
                  observingTimeTo: pair.end_time || '10:00',
                }))
              );
            }
          }
        }
        setLoading(false);
      } catch (err) {
        console.error('❌ Error fetching data:', err);
        console.error('Error details:', err.response?.data);
        toast({
          title: "Error",
          description: err.response?.data?.detail || err.message || "Failed to load data",
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    fetchData();
  }, [id, reset, isEdit]);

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

    setLoading(true);
    try {
      // Helper function to convert 12-hour time to 24-hour format
      const convertTo24Hour = (time12h) => {
        if (!time12h) {
          throw new Error('Time value is missing');
        }
        
        try {
          // If already in 24-hour format (HH:MM or HH:MM:SS), return as is
          if (!time12h.includes('AM') && !time12h.includes('PM') && !time12h.includes('am') && !time12h.includes('pm')) {
            // Add seconds if not present
            if (time12h.includes(':') && time12h.split(':').length === 2) {
              return `${time12h}:00`;
            }
            // If already has seconds, return as is
            if (time12h.includes(':') && time12h.split(':').length === 3) {
              return time12h;
            }
            // Invalid format
            throw new Error(`Invalid time format: ${time12h}`);
          }
          
          // Parse 12-hour format (e.g., "06:11 AM")
          const parsedTime = parse(time12h, "hh:mm a", new Date());
          if (isNaN(parsedTime.getTime())) {
            throw new Error(`Failed to parse time: ${time12h}`);
          }
          // Convert to 24-hour format with seconds (e.g., "06:11:00" or "18:11:00")
          return format(parsedTime, "HH:mm:ss");
        } catch (e) {
          console.error('Time conversion error:', e, 'for time:', time12h);
          // Fallback: try to extract time and assume it's already in 24-hour format
          const cleanedTime = time12h.replace(/\s*(AM|PM|am|pm)\s*/gi, '');
          if (cleanedTime.includes(':') && cleanedTime.split(':').length === 2) {
            return `${cleanedTime}:00`;
          }
          throw new Error(`Unable to convert time format: ${time12h}`);
        }
      };

      // Validate pairs have required fields
      for (let i = 0; i < pairs.length; i++) {
        const pair = pairs[i];
        if (!pair.driver || !pair.observer) {
          toast({
            title: "Error",
            description: `Pair ${i + 1}: Please ensure both driver and observer are selected.`,
            variant: "destructive",
          });
          setLoading(false);
          return;
        }
        if (!pair.drivingTimeFrom || !pair.drivingTimeTo) {
          toast({
            title: "Error",
            description: `Pair ${i + 1}: Please ensure both start and end times are set. You may need to regenerate pairs.`,
            variant: "destructive",
          });
          setLoading(false);
          return;
        }
      }

      // Debug: Log pairs before conversion
      console.log('🔍 Pairs before conversion:', pairs);
      
      // Convert to Django API format
      const sessionData = {
        session_date: format(selectedDate, "yyyy-MM-dd"),
        notes: "",
        pairs: pairs.map((pair, index) => {
          // Debug: Log each pair
          console.log(`🔍 Processing pair ${index + 1}:`, pair);
          
          // Check if pair has required fields
          if (!pair.driver || !pair.observer) {
            throw new Error(`Pair ${index + 1}: Missing driver or observer`);
          }
          
          if (!pair.drivingTimeFrom || !pair.drivingTimeTo) {
            throw new Error(`Pair ${index + 1}: Missing drivingTimeFrom or drivingTimeTo. Pair data: ${JSON.stringify(pair)}`);
          }
          
          try {
            const startTime = convertTo24Hour(pair.drivingTimeFrom);
            const endTime = convertTo24Hour(pair.drivingTimeTo);

            console.log(`✅ Pair ${index + 1} converted: ${startTime} - ${endTime}`);

            // Validate converted times
            if (!startTime || !endTime) {
              throw new Error(`Failed to convert time format. Start: ${startTime}, End: ${endTime}`);
            }

            // Validate start_time < end_time
            // Handle midnight crossover: if end time is earlier in the day than start time,
            // it means the end time is on the next day, which is valid for sessions crossing midnight
            const [startHours, startMinutes, startSeconds] = startTime.split(':').map(Number);
            const [endHours, endMinutes, endSeconds] = endTime.split(':').map(Number);
            
            // Calculate total minutes for comparison
            const startTotalMinutes = startHours * 60 + startMinutes + (startSeconds || 0) / 60;
            const endTotalMinutes = endHours * 60 + endMinutes + (endSeconds || 0) / 60;
            
            // If end time is earlier in the day than start time, it means it crosses midnight
            // This is valid (e.g., 23:36:00 to 00:26:00 means 11:36 PM to 12:26 AM next day)
            // Only invalid if end time is on same day and is before or equal to start time
            // We consider it invalid only if:
            // 1. End time is on same day (endTotalMinutes > startTotalMinutes) but end <= start (shouldn't happen)
            // 2. Or if both are 0 (edge case)
            // Actually, if endTotalMinutes < startTotalMinutes, it's a midnight crossover - allow it
            // If endTotalMinutes === startTotalMinutes, they're equal - invalid
            // If endTotalMinutes > startTotalMinutes, it's normal same-day - valid
            if (endTotalMinutes === startTotalMinutes) {
              throw new Error(`End time (${endTime}) must be after start time (${startTime})`);
            }
            // If endTotalMinutes < startTotalMinutes, it's a midnight crossover - this is valid, allow it

            const pairData = {
              student1_id: pair.driver,
              student2_id: pair.observer,
              start_time: startTime,
              end_time: endTime,
              notes: pair.notes || "",
            };
            
            console.log(`✅ Pair ${index + 1} final data:`, pairData);
            return pairData;
          } catch (error) {
            console.error(`❌ Error processing pair ${index + 1}:`, error);
            throw new Error(`Pair ${index + 1}: ${error.message}`);
          }
        }),
      };

      console.log('📤 Submitting session data:', JSON.stringify(sessionData, null, 2));

      let response;
      if (isEdit) {
        response = await updateDrivingSession(id, sessionData);
        toast({
          title: "Success",
          description: "Driving session updated successfully.",
        });
      } else {
        response = await createDrivingSession(sessionData);
        toast({
          title: "Success",
          description: "Driving session created successfully.",
        });
      }
      navigate("/instructor/driving-sessions"); // Redirect on success
    } catch (error) {
      console.error("❌ Failed to create/update driving session", error);
      console.error("Error response:", error.response?.data);
      
      // Handle Django validation errors
      if (error.response?.data) {
        const errorData = error.response.data;
        const errorMessages = [];
        
        // Extract error messages from Django response
        if (typeof errorData === 'object') {
          Object.entries(errorData).forEach(([field, messages]) => {
            if (Array.isArray(messages)) {
              errorMessages.push(...messages);
            } else if (typeof messages === 'string') {
              errorMessages.push(messages);
            }
          });
        }
        
        if (errorMessages.length > 0) {
          setNewErrorMessages([...new Set(errorMessages)]);
        }
      }
      
      toast({
        title: "Error",
        description: error.response?.data?.detail || error.message || "Failed to create/update driving session.",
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

  const handleInstructorChange = (instructorId) => {
    setSelectedInstructor(instructorId);
    setValue("instructor_id", instructorId);
    setOpenInstructor(false);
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
    pairs.sort((a, b) => {
      const timeA = parseTime(a.drivingTimeTo);
      const timeB = parseTime(b.drivingTimeTo);
      console.log(`Comparing ${timeA} and ${timeB}`);
      return timeA.localeCompare(timeB);
    });

    setPairs(pairs);
    setOpenDriver(new Array(pairs.length).fill(false));
    setOpenObserver(new Array(pairs.length).fill(false));
  };

  const parseTime = (timeStr) => {
    const [time, modifier] = timeStr.split(" ");
    let [hours, minutes] = time.split(":");

    hours = parseInt(hours, 10);

    if (hours === 12) {
      hours = 0;
    }

    if (modifier === "PM") {
      hours += 12;
    }

    // Ensure hours is a string and use padStart
    return `${String(hours).padStart(2, "0")}:${minutes}`;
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
              className="relative grid grid-cols-8 gap-6 items-center justify-center px-4 py-5 hover:bg-gray-50 sm:px-6"
            >
              {/* Driver Combobox */}
              <div className="col-span-4 lg:col-span-2">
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
                                    prev.map((p, i) => {
                                      if (i === index) {
                                        // Preserve all fields including time fields
                                        return { ...p, driver: studentId };
                                      }
                                      return p;
                                    })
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

              <div className="col-span-4 lg:col-span-2 justify-center items-center flex flex-col gap-y-2">
                <Label htmlFor={`driver-${index}`}>Driver's Time</Label>
                <Badge className="text-sm" variant="secondary">
                  {pair.drivingTimeFrom} - {pair.drivingTimeTo}
                </Badge>
              </div>

              {/* Observes Combobox */}
              <div className="col-span-4 lg:col-span-2">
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
                                    prev.map((p, i) => {
                                      if (i === index) {
                                        // Preserve all fields including time fields
                                        return { ...p, observer: studentId };
                                      }
                                      return p;
                                    })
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

              <div className="col-span-4 lg:col-span-2 justify-center items-center flex flex-col gap-y-2">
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
    } catch (error) {
      console.error("Error rendering avatars:", error);
      return <div className="flex -space-x-0.5 h-auto"></div>;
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
                        <CardTitle>General Information</CardTitle>
                      </div>
                      <CardDescription className="hidden md:block">
                        Fill in the form below to create a new driving session.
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
                            disabled // Disable the field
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
                                    value={instructor.name || instructor.email}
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
                                      {instructor.name || instructor.email || 'Instructor'}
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
                      />
                    </div>

                    {errors.exampleRequired && (
                      <span>This field is required</span>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="xl:col-span-2">
                <CardHeader className="flex flex-row justify-between">
                  <div className="flex items-center justify-between">
                    <div className="grid gap-2">
                      <div>
                        <CardTitle>Students</CardTitle>
                      </div>
                      <CardDescription className="hidden md:block">
                        Pick the students for the driving session.
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex flex-row items-center gap-x-4">
                    {renderSelectedAvatars()}
                    <StudentPicker
                      students={students}
                      selectedStudents={selectedStudents}
                      setSelectedStudents={setSelectedStudents}
                    />
                  </div>
                </CardHeader>
              </Card>

              <Card className="xl:col-span-2">
                <CardHeader className="flex flex-row justify-between items-center">
                  <div className="grid gap-2">
                    <div>
                      <CardTitle>Pairings</CardTitle>
                    </div>
                    <CardDescription className="hidden md:block">
                      Generate and manage student pairings for this session
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={generatePairs}
                  >
                    Generate Pairing{" "}
                    <Sparkles className="w-4 h-4 ml-2 text-black/60" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <ul
                    role="list"
                    className="divide-y divide-gray-100 overflow-hidden bg-white shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl"
                  >
                    {pairs.length > 0 ? (
                      renderPairs()
                    ) : (
                      <button
                        type="button"
                        className="relative block w-full rounded-lg border-2 border-dashed border-gray-300 p-12 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                      >
                        <Workflow className="mx-auto h-12 w-12 text-gray-400 font-normal" />
                        <span className="mt-2 block text-sm font-normal text-gray-900">
                          Click <strong>"Generate Pairing"</strong> to create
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
