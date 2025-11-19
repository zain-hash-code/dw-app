import { useEffect, useState, useRef } from "react";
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
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Mail,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  User,
} from "lucide-react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import { format } from "date-fns";
import {
  fetchCalendarEvents,
  sendScheduleEmail,
} from "@/services/instructor/calendarService";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

const Calendar = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const calendarRef = useRef(null);
  
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentDateRange, setCurrentDateRange] = useState(null);

  // Track if we're already loading to prevent duplicate calls
  const loadingRef = useRef(false);
  const isInitialMount = useRef(true);

  const loadCalendarEvents = async (startDate, endDate) => {
    // Prevent duplicate calls
    if (loadingRef.current) {
      console.log("⏸️ Skipping duplicate calendar load request");
      return;
    }

    // Check if we're loading the same date range
    const dateRangeKey = `${startDate}-${endDate}`;
    if (currentDateRange === dateRangeKey) {
      console.log("⏸️ Same date range, skipping reload");
      return;
    }

    try {
      loadingRef.current = true;
      setLoading(true);
      setCurrentDateRange(dateRangeKey);
      
      const data = await fetchCalendarEvents({
        start_date: startDate,
        end_date: endDate,
        source: "all", // Show both new and legacy events
      });
      
      // Handle case where events might be undefined
      if (!data || !data.events) {
        console.warn("No events data received");
        setEvents([]);
        return;
      }
      
      // Transform events for FullCalendar
      const transformedEvents = data.events.map((event) => ({
        id: event.id,
        title: event.title,
        start: event.start,
        end: event.end,
        backgroundColor: event.color,
        borderColor: event.color,
        extendedProps: {
          ...event.extended_props,
          student_name: event.student_name,
          instructor_name: event.instructor_name,
          location: event.location,
          status: event.status,
          notes: event.notes,
          type: event.type,
          url: event.url,
        },
      }));
      
      setEvents(transformedEvents);
    } catch (error) {
      console.error("Error loading calendar events:", error);
      console.error("Error details:", error.response?.data || error.message);
      
      // Show more specific error message
      const errorMessage = error.response?.status === 404 
        ? "Calendar endpoint not found. Please check if the backend is running."
        : error.response?.data?.detail || error.message || "Failed to load calendar events";
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      
      // Set empty events to prevent UI issues
      setEvents([]);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  };

  const handleEventClick = (info) => {
    setSelectedEvent({
      id: info.event.id,
      title: info.event.title,
      start: info.event.start,
      end: info.event.end,
      ...info.event.extendedProps,
    });
    setDialogOpen(true);
  };

  const handleDateSet = (dateInfo) => {
    // Only load events when user navigates to different dates
    const startDate = format(dateInfo.start, "yyyy-MM-dd");
    const endDate = format(dateInfo.end, "yyyy-MM-dd");
    
    console.log("📆 Date range changed:", startDate, "to", endDate);
    
    // Allow first load, then use the duplicate prevention logic
    if (isInitialMount.current) {
      isInitialMount.current = false;
    }
    
    loadCalendarEvents(startDate, endDate);
  };

  const handleSendEmail = async (scheduleId) => {
    try {
      await sendScheduleEmail(scheduleId);
      toast({
        title: "Success",
        description: "Schedule email sent successfully",
      });
      setDialogOpen(false);
    } catch (error) {
      console.error("Error sending email:", error);
      toast({
        title: "Error",
        description: "Failed to send schedule email",
        variant: "destructive",
      });
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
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
            <div className="flex items-center justify-between">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-10 w-40" />
            </div>
            <Skeleton className="w-full h-[600px]" />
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Calendar & Schedules</h1>
              <p className="text-muted-foreground">
                View and manage your lesson schedules
              </p>
            </div>
            <Button onClick={() => navigate("/instructor/calendar/create")}>
              <Plus className="h-4 w-4 mr-2" />
              Create Schedule
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Lesson Calendar</CardTitle>
              <CardDescription>
                Click on any event to view details or send schedule emails
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FullCalendar
                ref={calendarRef}
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
                initialView="timeGridWeek"
                headerToolbar={{
                  left: "prev,next today",
                  center: "title",
                  right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
                }}
                events={events}
                eventClick={handleEventClick}
                datesSet={handleDateSet}
                height="auto"
                slotMinTime="06:00:00"
                slotMaxTime="22:00:00"
                allDaySlot={false}
                nowIndicator={true}
                editable={false}
                selectable={true}
                selectMirror={true}
                dayMaxEvents={true}
              />
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Event Details Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Lesson Details</DialogTitle>
            <DialogDescription>
              {selectedEvent?.type === "session" ? "New Schedule System" : "Legacy Schedule"}
            </DialogDescription>
          </DialogHeader>
          
          {selectedEvent && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{selectedEvent.title}</h3>
                <Badge variant={getStatusBadgeVariant(selectedEvent.status)} className="mt-2">
                  {selectedEvent.status}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Student</p>
                    <p className="text-sm text-muted-foreground">{selectedEvent.student_name}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Time</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedEvent.start && format(new Date(selectedEvent.start), "PPp")}
                      {selectedEvent.end && ` - ${format(new Date(selectedEvent.end), "p")}`}
                    </p>
                  </div>
                </div>

                {selectedEvent.location && (
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">{selectedEvent.location}</p>
                    </div>
                  </div>
                )}

                {selectedEvent.notes && (
                  <div className="flex items-start gap-2">
                    <CalendarIcon className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Notes</p>
                      <p className="text-sm text-muted-foreground">{selectedEvent.notes}</p>
                    </div>
                  </div>
                )}

                {selectedEvent.schedule_type && (
                  <div>
                    <p className="text-sm font-medium">Package Type</p>
                    <p className="text-sm text-muted-foreground">{selectedEvent.schedule_type}</p>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                {selectedEvent.schedule_id && (
                  <>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        navigate(`/instructor/calendar/schedules/${selectedEvent.schedule_id}`);
                        setDialogOpen(false);
                      }}
                    >
                      View Schedule
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={() => handleSendEmail(selectedEvent.schedule_id)}
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Send Email
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Calendar;
