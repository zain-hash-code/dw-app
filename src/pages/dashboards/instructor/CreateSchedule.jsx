import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Clock, MapPin, Plus, Trash2, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { createSchedule, sendScheduleEmail, fetchCalendarEvents } from "@/services/instructor/calendarService";
import { fetchStudents } from "@/services/instructor/studentService";
import { fetchPrerequisites } from "@/services/instructor/OneOnOneSessionService";
import { Checkbox } from "@/components/ui/checkbox";

const SCHEDULE_TYPES = [
  { value: "TeenBTW", label: "Teen BTW (7-day package)" },
  { value: "AdultBTW", label: "Adult BTW (7-day package)" },
  { value: "ReExamLessons", label: "Re-Exam Lessons" },
  { value: "Refresher", label: "Refresher Course" },
  { value: "OneOnOne", label: "One-on-One Session" },
  { value: "Custom", label: "Custom Package" },
];

const SESSION_STATUS = [
  { value: "Scheduled", label: "Scheduled" },
  { value: "Completed", label: "Completed" },
  { value: "Canceled", label: "Canceled" },
  { value: "NoShow", label: "No Show" },
];

const CreateSchedule = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [instructorId, setInstructorId] = useState(null);
  const [sendEmail, setSendEmail] = useState(true);
  const [existingEvents, setExistingEvents] = useState([]);

  const [formData, setFormData] = useState({
    student_id: "",
    type: "",
    notes: "",
    sessions: [
      {
        start_time: "",
        end_time: "",
        location: "",
        notes: "",
        status: "Scheduled",
      },
    ],
  });

  useEffect(() => {
    loadData();
  }, []);

  // Separate effect to handle URL parameters after students are loaded
  useEffect(() => {
    if (loadingStudents) return; // Wait for students to load
    
    // Check for URL parameters and pre-fill data
    const startParam = searchParams.get("start");
    const endParam = searchParams.get("end");
    const studentIdParam = searchParams.get("studentId");
    const slotsParam = searchParams.get("slots");
    
    console.log("📥 Processing URL params after students loaded:", { 
      studentIdParam, 
      slotsParam, 
      studentsCount: students.length 
    });
    
    // Handle single slot (original behavior)
    if (startParam && endParam && !slotsParam) {
      setFormData((prev) => ({
        ...prev,
        student_id: studentIdParam || prev.student_id,
        sessions: [
          {
            ...prev.sessions[0],
            start_time: startParam,
            end_time: endParam,
          },
        ],
      }));
    }
    
    // Handle multiple slots from Quick Schedule Mode
    if (studentIdParam && slotsParam) {
      try {
        console.log("📥 Received URL params:", { studentIdParam, slotsParam });
        const slots = JSON.parse(slotsParam);
        console.log("📅 Parsed slots:", slots);
        
        // Verify student exists in the loaded students list
        const selectedStudent = students.find(s => s.id === studentIdParam);
        console.log("👤 Found student:", selectedStudent);
        
        const sessions = slots.map(slot => ({
          start_time: slot.start,
          end_time: slot.end,
          location: "",
          notes: "",
          status: "Scheduled",
        }));
        
        console.log("🎯 Created sessions:", sessions);
        
        setFormData((prev) => ({
          ...prev,
          student_id: studentIdParam,
          sessions: sessions,
        }));
        
        toast({
          title: "Schedule Pre-filled",
          description: `Loaded ${slots.length} time slots for ${selectedStudent ? selectedStudent.first_name + ' ' + selectedStudent.last_name : 'selected student'}.`,
        });
      } catch (error) {
        console.error("Error parsing slots:", error);
        toast({
          title: "Error",
          description: "Failed to load selected time slots.",
          variant: "destructive",
        });
      }
    }
  }, [searchParams, loadingStudents, students]);

  const loadData = async () => {
    try {
      setLoadingStudents(true);
      // Fetch instructor and students
      const { instructor, students } = await fetchPrerequisites();
      setInstructorId(instructor.id);
      setStudents(students || []);
      
      // Fetch existing calendar events for conflict checking
      // Get events for the next 6 months
      const today = new Date();
      const sixMonthsLater = new Date();
      sixMonthsLater.setMonth(today.getMonth() + 6);
      
      const eventsData = await fetchCalendarEvents({
        start_date: format(today, "yyyy-MM-dd"),
        end_date: format(sixMonthsLater, "yyyy-MM-dd"),
        source: "all",
      });
      
      if (eventsData && eventsData.events) {
        setExistingEvents(eventsData.events);
      }
    } catch (error) {
      console.error("Error loading data:", error);
      toast({
        title: "Error",
        description: "Failed to load instructor and students data",
        variant: "destructive",
      });
    } finally {
      setLoadingStudents(false);
    }
  };

  // Check if a time slot conflicts with existing events
  const checkTimeConflict = (startTime, endTime) => {
    if (!startTime || !endTime) return false;
    
    const newStart = new Date(startTime);
    const newEnd = new Date(endTime);
    
    return existingEvents.some((event) => {
      const eventStart = new Date(event.start);
      const eventEnd = new Date(event.end);
      
      // Check for overlap
      return (
        (newStart >= eventStart && newStart < eventEnd) ||
        (newEnd > eventStart && newEnd <= eventEnd) ||
        (newStart <= eventStart && newEnd >= eventEnd)
      );
    });
  };

  const handleAddSession = () => {
    setFormData({
      ...formData,
      sessions: [
        ...formData.sessions,
        {
          start_time: "",
          end_time: "",
          location: "",
          notes: "",
          status: "Scheduled",
        },
      ],
    });
  };

  const handleRemoveSession = (index) => {
    if (formData.sessions.length === 1) {
      toast({
        title: "Warning",
        description: "Schedule must have at least one session",
        variant: "destructive",
      });
      return;
    }
    const newSessions = formData.sessions.filter((_, i) => i !== index);
    setFormData({ ...formData, sessions: newSessions });
  };

  const handleSessionChange = (index, field, value) => {
    const newSessions = [...formData.sessions];
    
    // If start_time or end_time is being changed, check for conflicts
    if ((field === "start_time" || field === "end_time") && value) {
      const startTime = field === "start_time" ? value : newSessions[index].start_time;
      const endTime = field === "end_time" ? value : newSessions[index].end_time;
      
      // Only check if both times are set
      if (startTime && endTime) {
        const hasConflict = checkTimeConflict(startTime, endTime);
        
        if (hasConflict) {
          toast({
            title: "Time Slot Occupied",
            description: "This time slot conflicts with an existing schedule. Please choose a different time.",
            variant: "destructive",
          });
          return; // Don't update the field
        }
      }
    }
    
    newSessions[index][field] = value;
    
    // If start_time is changed, automatically set end_time to 1 hour later
    if (field === "start_time" && value) {
      // Parse the datetime-local string (YYYY-MM-DDTHH:mm) as local time
      const [datePart, timePart] = value.split('T');
      const [year, month, day] = datePart.split('-').map(Number);
      const [hours, minutes] = timePart.split(':').map(Number);
      
      // Create a Date object in local time
      const startDate = new Date(year, month - 1, day, hours, minutes);
      
      // Add 1 hour
      const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);
      
      // Format end date back to datetime-local format (YYYY-MM-DDTHH:mm) in local time
      const endYear = endDate.getFullYear();
      const endMonth = String(endDate.getMonth() + 1).padStart(2, '0');
      const endDay = String(endDate.getDate()).padStart(2, '0');
      const endHours = String(endDate.getHours()).padStart(2, '0');
      const endMinutes = String(endDate.getMinutes()).padStart(2, '0');
      
      const endTimeString = `${endYear}-${endMonth}-${endDay}T${endHours}:${endMinutes}`;
      
      // Check if the auto-calculated end time conflicts
      const hasConflict = checkTimeConflict(value, endTimeString);
      
      if (hasConflict) {
        toast({
          title: "Time Slot Occupied",
          description: "The selected start time would create a conflict with existing schedules. Please choose a different time.",
          variant: "destructive",
        });
        // Reset the start time
        newSessions[index][field] = "";
        setFormData({ ...formData, sessions: newSessions });
        return;
      }
      
      newSessions[index]["end_time"] = endTimeString;
    }
    
    setFormData({ ...formData, sessions: newSessions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.student_id) {
      toast({
        title: "Validation Error",
        description: "Please select a student",
        variant: "destructive",
      });
      return;
    }

    if (!formData.type) {
      toast({
        title: "Validation Error",
        description: "Please select a schedule type",
        variant: "destructive",
      });
      return;
    }

    // Validate sessions
    for (let i = 0; i < formData.sessions.length; i++) {
      const session = formData.sessions[i];
      if (!session.start_time || !session.end_time) {
        toast({
          title: "Validation Error",
          description: `Session ${i + 1}: Please set start and end times`,
          variant: "destructive",
        });
        return;
      }

      if (new Date(session.start_time) >= new Date(session.end_time)) {
        toast({
          title: "Validation Error",
          description: `Session ${i + 1}: End time must be after start time`,
          variant: "destructive",
        });
        return;
      }

      // Check for time conflicts with existing events
      const hasConflict = checkTimeConflict(session.start_time, session.end_time);
      if (hasConflict) {
        toast({
          title: "Time Conflict",
          description: `Session ${i + 1}: This time slot conflicts with an existing schedule. Please choose a different time.`,
          variant: "destructive",
        });
        return;
      }
    }

    try {
      setLoading(true);

      // Format sessions for API
      const sessionsData = formData.sessions.map((session) => ({
        start_time: new Date(session.start_time).toISOString(),
        end_time: new Date(session.end_time).toISOString(),
        location: session.location || "",
        notes: session.notes || "",
        status: session.status,
      }));

      // Validate instructor ID
      if (!instructorId) {
        toast({
          title: "Error",
          description: "Instructor information not found. Please refresh the page.",
          variant: "destructive",
        });
        return;
      }

      const payload = {
        student_id: formData.student_id,
        instructor_id: instructorId,
        type: formData.type,
        notes: formData.notes || "",
        sessions: sessionsData,
      };

      const response = await createSchedule(payload);

      // Send email if checkbox is checked
      if (sendEmail && response.id) {
        try {
          await sendScheduleEmail(response.id);
          toast({
            title: "Success",
            description: "Schedule created and email sent successfully",
          });
        } catch (emailError) {
          console.error("Error sending email:", emailError);
          toast({
            title: "Partial Success",
            description: "Schedule created but failed to send email",
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Success",
          description: "Schedule created successfully",
        });
      }

      // Navigate back to calendar with return date parameters and force reload
      const returnDate = searchParams.get("returnDate");
      const returnView = searchParams.get("returnView");
      
      if (returnDate && returnView) {
        navigate(`/instructor/calendar?returnDate=${returnDate}&returnView=${returnView}&reload=true`);
      } else {
        navigate(`/instructor/calendar?reload=true`);
      }
    } catch (error) {
      console.error("Error creating schedule:", error);
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to create schedule",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                const returnDate = searchParams.get("returnDate");
                const returnView = searchParams.get("returnView");
                
                if (returnDate && returnView) {
                  navigate(`/instructor/calendar?returnDate=${returnDate}&returnView=${returnView}&reload=true`);
                } else {
                  navigate("/instructor/calendar?reload=true");
                }
              }}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Create Schedule</h1>
              <p className="text-muted-foreground">
                Create a new lesson schedule for a student
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid gap-6">
              {/* Schedule Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Schedule Details</CardTitle>
                  <CardDescription>
                    Select student and package type
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="student">Student *</Label>
                    <Select
                      value={formData.student_id}
                      onValueChange={(value) =>
                        setFormData({ ...formData, student_id: value })
                      }
                      disabled={loadingStudents}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a student" />
                      </SelectTrigger>
                      <SelectContent>
                        {students.map((student) => (
                          <SelectItem key={student.id} value={student.id}>
                            {student.first_name} {student.last_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="type">Package Type *</Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value) =>
                        setFormData({ ...formData, type: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select package type" />
                      </SelectTrigger>
                      <SelectContent>
                        {SCHEDULE_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="notes">Schedule Notes</Label>
                    <Textarea
                      id="notes"
                      placeholder="Add any notes about this schedule..."
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({ ...formData, notes: e.target.value })
                      }
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Sessions */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Sessions</CardTitle>
                      <CardDescription>
                        Add individual lesson sessions. The system will prevent you from selecting time slots that conflict with existing schedules.
                      </CardDescription>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddSession}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Session
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {formData.sessions.map((session, index) => (
                    <div
                      key={index}
                      className="p-4 border rounded-lg space-y-4 relative"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">Session {index + 1}</h3>
                        {formData.sessions.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveSession(index)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label>Start Time *</Label>
                          <Input
                            type="datetime-local"
                            value={session.start_time}
                            onChange={(e) =>
                              handleSessionChange(
                                index,
                                "start_time",
                                e.target.value
                              )
                            }
                            required
                          />
                        </div>

                        <div className="grid gap-2">
                          <Label>End Time *</Label>
                          <Input
                            type="datetime-local"
                            value={session.end_time}
                            onChange={(e) =>
                              handleSessionChange(
                                index,
                                "end_time",
                                e.target.value
                              )
                            }
                            required
                          />
                        </div>
                      </div>

                      <div className="grid gap-2">
                        <Label>Location</Label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="Pickup address or meeting location"
                            value={session.location}
                            onChange={(e) =>
                              handleSessionChange(
                                index,
                                "location",
                                e.target.value
                              )
                            }
                            className="pl-10"
                          />
                        </div>
                      </div>

                      <div className="grid gap-2">
                        <Label>Session Notes</Label>
                        <Textarea
                          placeholder="Add notes for this session..."
                          value={session.notes}
                          onChange={(e) =>
                            handleSessionChange(index, "notes", e.target.value)
                          }
                          rows={2}
                        />
                      </div>

                      <div className="grid gap-2">
                        <Label>Status</Label>
                        <Select
                          value={session.status}
                          onValueChange={(value) =>
                            handleSessionChange(index, "status", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SESSION_STATUS.map((status) => (
                              <SelectItem
                                key={status.value}
                                value={status.value}
                              >
                                {status.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Email Option */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="sendEmail"
                      checked={sendEmail}
                      onCheckedChange={setSendEmail}
                    />
                    <label
                      htmlFor="sendEmail"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Send schedule email to student and instructor with ICS calendar file
                    </label>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex justify-end gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/instructor/calendar")}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Creating..." : "Create Schedule"}
                </Button>
              </div>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default CreateSchedule;
