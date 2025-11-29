import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Mail,
  Save,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  User,
} from "lucide-react";
import { format } from "date-fns";
import {
  fetchSchedule,
  updateSchedule,
  updateSession,
  deleteSchedule,
  sendScheduleEmail,
  fetchCalendarEvents,
} from "@/services/instructor/calendarService";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const SCHEDULE_TYPES = [
  { value: "TeenBTW", label: "Teen BTW (7-day package)" },
  { value: "AdultBTW", label: "Adult BTW (7-day package)" },
  { value: "ReExamLessons", label: "Re-Exam Lessons" },
  { value: "Refresher", label: "Refresher Course" },
  { value: "OneOnOne", label: "One-on-One Session" },
  { value: "Custom", label: "Custom Package" },
];

const SCHEDULE_STATUS = [
  { value: "Active", label: "Active" },
  { value: "Completed", label: "Completed" },
  { value: "Canceled", label: "Canceled" },
];

const SESSION_STATUS = [
  { value: "Scheduled", label: "Scheduled" },
  { value: "Completed", label: "Completed" },
  { value: "Canceled", label: "Canceled" },
  { value: "NoShow", label: "No Show" },
];

const ScheduleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [schedule, setSchedule] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [existingEvents, setExistingEvents] = useState([]);

  useEffect(() => {
    loadSchedule();
  }, [id]);

  const loadSchedule = async () => {
    try {
      setLoading(true);
      const data = await fetchSchedule(id);
      setSchedule(data);
      setSessions(data.sessions || []);
      
      // Fetch existing calendar events for conflict checking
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
      console.error("Error loading schedule:", error);
      toast({
        title: "Error",
        description: "Failed to load schedule",
        variant: "destructive",
      });
      navigate("/instructor/calendar");
    } finally {
      setLoading(false);
    }
  };

  // Check if a time slot conflicts with existing events (excluding current schedule's sessions)
  const checkTimeConflict = (startTime, endTime, currentSessionId = null) => {
    if (!startTime || !endTime) return false;
    
    const newStart = new Date(startTime);
    const newEnd = new Date(endTime);
    
    return existingEvents.some((event) => {
      // Skip events from the current schedule being edited
      if (event.extended_props?.schedule_id === id) {
        // But check if it's a different session within the same schedule
        if (currentSessionId && event.id === currentSessionId) {
          return false; // Don't conflict with itself
        }
        // Allow editing sessions within the same schedule
        return false;
      }
      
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

  const handleScheduleUpdate = async () => {
    try {
      setSaving(true);
      await updateSchedule(id, {
        type: schedule.type,
        status: schedule.status,
        notes: schedule.notes,
      });
      toast({
        title: "Success",
        description: "Schedule updated successfully",
      });
    } catch (error) {
      console.error("Error updating schedule:", error);
      toast({
        title: "Error",
        description: "Failed to update schedule",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSessionUpdate = async (sessionId, updates) => {
    try {
      // Check for time conflicts if start_time or end_time is being updated
      if (updates.start_time || updates.end_time) {
        // Get the current session to check its times
        const currentSession = sessions.find(s => s.id === sessionId);
        const startTime = updates.start_time || currentSession?.start_time;
        const endTime = updates.end_time || currentSession?.end_time;
        
        const hasConflict = checkTimeConflict(startTime, endTime, sessionId);
        
        if (hasConflict) {
          toast({
            title: "Time Conflict",
            description: "This time slot conflicts with an existing schedule. Please choose a different time.",
            variant: "destructive",
          });
          return;
        }
      }
      
      await updateSession(sessionId, updates);
      toast({
        title: "Success",
        description: "Session updated successfully",
      });
      loadSchedule();
    } catch (error) {
      console.error("Error updating session:", error);
      toast({
        title: "Error",
        description: "Failed to update session",
        variant: "destructive",
      });
    }
  };

  const handleSendEmail = async () => {
    try {
      await sendScheduleEmail(id);
      toast({
        title: "Success",
        description: "Schedule email sent successfully",
      });
    } catch (error) {
      console.error("Error sending email:", error);
      toast({
        title: "Error",
        description: "Failed to send schedule email",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteSchedule(id);
      toast({
        title: "Success",
        description: "Schedule deleted successfully",
      });
      navigate("/instructor/calendar");
    } catch (error) {
      console.error("Error deleting schedule:", error);
      toast({
        title: "Error",
        description: "Failed to delete schedule",
        variant: "destructive",
      });
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case "Active":
      case "Scheduled":
        return "default";
      case "Completed":
        return "secondary";
      case "Canceled":
        return "destructive";
      case "NoShow":
        return "outline";
      default:
        return "default";
    }
  };

  if (loading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="w-full h-[400px]" />
          </main>
        </div>
      </div>
    );
  }

  if (!schedule) {
    return null;
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/instructor/calendar")}
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Schedule Details</h1>
                <p className="text-muted-foreground">
                  View and edit schedule information
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleSendEmail}>
                <Mail className="h-4 w-4 mr-2" />
                Send Email
              </Button>
              <Button
                variant="destructive"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>

          <div className="grid gap-6">
            {/* Schedule Info */}
            <Card>
              <CardHeader>
                <CardTitle>Schedule Information</CardTitle>
                <CardDescription>
                  Student: {schedule.student_name}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Package Type</Label>
                    <Select
                      value={schedule.type}
                      onValueChange={(value) =>
                        setSchedule({ ...schedule, type: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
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
                    <Label>Status</Label>
                    <Select
                      value={schedule.status}
                      onValueChange={(value) =>
                        setSchedule({ ...schedule, status: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SCHEDULE_STATUS.map((status) => (
                          <SelectItem key={status.value} value={status.value}>
                            {status.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label>Schedule Notes</Label>
                  <Textarea
                    value={schedule.notes || ""}
                    onChange={(e) =>
                      setSchedule({ ...schedule, notes: e.target.value })
                    }
                    rows={3}
                  />
                </div>

                <Button onClick={handleScheduleUpdate} disabled={saving}>
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </CardContent>
            </Card>

            {/* Sessions */}
            <Card>
              <CardHeader>
                <CardTitle>Sessions ({sessions.length})</CardTitle>
                <CardDescription>Individual lesson sessions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {sessions.map((session, index) => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    index={index}
                    onUpdate={handleSessionUpdate}
                    getStatusBadgeVariant={getStatusBadgeVariant}
                  />
                ))}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Schedule</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this schedule? This will also
              delete all associated sessions. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

// Session Card Component
const SessionCard = ({ session, index, onUpdate, getStatusBadgeVariant }) => {
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    start_time: session.start_time
      ? format(new Date(session.start_time), "yyyy-MM-dd'T'HH:mm")
      : "",
    end_time: session.end_time
      ? format(new Date(session.end_time), "yyyy-MM-dd'T'HH:mm")
      : "",
    location: session.location || "",
    notes: session.notes || "",
    status: session.status,
  });

  const handleSave = async () => {
    const updates = {
      start_time: new Date(formData.start_time).toISOString(),
      end_time: new Date(formData.end_time).toISOString(),
      location: formData.location,
      notes: formData.notes,
      status: formData.status,
      send_email: false,
    };
    await onUpdate(session.id, updates);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="p-4 border rounded-lg space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Session {index + 1}</h3>
          <Badge variant={getStatusBadgeVariant(formData.status)}>
            {formData.status}
          </Badge>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label>Start Time</Label>
            <Input
              type="datetime-local"
              value={formData.start_time}
              onChange={(e) => {
                const newStartTime = e.target.value;
                // If start_time is changed, automatically set end_time to 1 hour later
                if (newStartTime) {
                  // Parse the datetime-local string as local time
                  const [datePart, timePart] = newStartTime.split('T');
                  const [year, month, day] = datePart.split('-').map(Number);
                  const [hours, minutes] = timePart.split(':').map(Number);

                  const startDate = new Date(year, month - 1, day, hours, minutes);
                  const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // Add 1 hour

                  // Format end date back to datetime-local format (YYYY-MM-DDTHH:mm) in local time
                  const yearEnd = endDate.getFullYear();
                  const monthEnd = (endDate.getMonth() + 1).toString().padStart(2, '0');
                  const dayEnd = endDate.getDate().toString().padStart(2, '0');
                  const hoursEnd = endDate.getHours().toString().padStart(2, '0');
                  const minutesEnd = endDate.getMinutes().toString().padStart(2, '0');

                  const endTimeString = `${yearEnd}-${monthEnd}-${dayEnd}T${hoursEnd}:${minutesEnd}`;
                  setFormData({ ...formData, start_time: newStartTime, end_time: endTimeString });
                } else {
                  setFormData({ ...formData, start_time: newStartTime });
                }
              }}
            />
          </div>

          <div className="grid gap-2">
            <Label>End Time</Label>
            <Input
              type="datetime-local"
              value={formData.end_time}
              onChange={(e) =>
                setFormData({ ...formData, end_time: e.target.value })
              }
            />
          </div>
        </div>

        <div className="grid gap-2">
          <Label>Location</Label>
          <Input
            value={formData.location}
            onChange={(e) =>
              setFormData({ ...formData, location: e.target.value })
            }
          />
        </div>

        <div className="grid gap-2">
          <Label>Notes</Label>
          <Textarea
            value={formData.notes}
            onChange={(e) =>
              setFormData({ ...formData, notes: e.target.value })
            }
            rows={2}
          />
        </div>

        <div className="grid gap-2">
          <Label>Status</Label>
          <Select
            value={formData.status}
            onValueChange={(value) =>
              setFormData({ ...formData, status: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SESSION_STATUS.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button onClick={handleSave}>Save</Button>
          <Button variant="outline" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 border rounded-lg space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Session {index + 1}</h3>
        <div className="flex items-center gap-2">
          <Badge variant={getStatusBadgeVariant(session.status)}>
            {session.status}
          </Badge>
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            Edit
          </Button>
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span>
            {session.start_time &&
              format(new Date(session.start_time), "PPp")}
            {session.end_time &&
              ` - ${format(new Date(session.end_time), "p")}`}
          </span>
        </div>

        {session.location && (
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span>{session.location}</span>
          </div>
        )}

        {session.notes && (
          <div className="flex items-start gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
            <span className="text-muted-foreground">{session.notes}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScheduleDetail;
