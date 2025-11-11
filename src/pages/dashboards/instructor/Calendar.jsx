import React, { useEffect, useState } from "react";
import {
  listEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from "@/services/admin/googleService";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import CalendarErrorAlert from "@/components/ui/calendar-error-alert";
import {
  Calendar as CalendarIcon,
  RefreshCw,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";
import { EventsProvider, useEvents } from "@/context/events-context";
import CalendarNew from "@/components/ui/calendar-new";
import { useMediaQuery } from "@/hooks/use-media-query";
import useUserStore from "@/services/stores/userStore";
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";

// Google Calendar color mapping
const GOOGLE_EVENT_COLORS = {
  1: "#a4bdfc", // Lavender
  2: "#7ae7bf", // Sage
  3: "#dbadff", // Grape
  4: "#ff887c", // Flamingo
  5: "#fbd75b", // Banana
  6: "#ffb878", // Tangerine
  7: "#46d6db", // Peacock
  8: "#e1e1e1", // Graphite
  9: "#5484ed", // Blueberry
  10: "#51b749", // Basil
  11: "#dc2127", // Tomato
};

const getGoogleColorHex = (colorId) => {
  return GOOGLE_EVENT_COLORS[colorId] || "#AEC6E4";
};

// Transform Google Calendar events to the format expected by the calendar component
const transformGoogleEvents = (googleEvents) => {
  if (!googleEvents || !Array.isArray(googleEvents)) return [];

  return googleEvents.map((event) => ({
    id: event.id,
    title: event.summary || "Untitled Event",
    start: event.start?.dateTime || event.start?.date,
    end: event.end?.dateTime || event.end?.date,
    backgroundColor:
      event.backgroundColor || event.colorId
        ? getGoogleColorHex(event.colorId)
        : "#AEC6E4",
    description: event.description || "",
    location: event.location || "",
    status: event.status || "confirmed",
    htmlLink: event.htmlLink || "",
    hangoutLink: event.hangoutLink || "",
  }));
};

// Google Calendar View Component
const GoogleCalendarView = ({ calendarId, calendarName, onRefreshEvents }) => {
  const { setEvents } = useEvents();

  // Transform Google Calendar events and update the context
  React.useEffect(() => {
    const fetchAndTransformEvents = async () => {
      try {
        const eventsData = await listEvents(calendarId);
        const transformedEvents = transformGoogleEvents(eventsData.items || []);
        setEvents(transformedEvents);
      } catch (error) {
        console.error("Failed to fetch instructor events:", error);
        // The error will be handled by the parent component
      }
    };

    if (calendarId) {
      fetchAndTransformEvents();
    }
  }, [calendarId, setEvents]);

  const handleEventUpdate = async () => {
    // This will be called when events are added/edited/deleted
    // Call the parent component's refresh function
    if (onRefreshEvents) {
      await onRefreshEvents();
    }
  };

  return (
    <CalendarNew
      googleCalendarId={calendarId}
      googleCalendarName={calendarName}
      onEventUpdate={handleEventUpdate}
      guest={false}
    />
  );
};

export default function Calendar() {
  const { user } = useUserStore();
  const [calendar, setCalendar] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const isMobile = useMediaQuery("(max-width: 768px)");

  useEffect(() => {
    const fetchCalendarData = async () => {
      if (!user?.calendar_id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // For now, we'll just use the calendar_id as the calendar info
        // In the future, you might want to add a getCalendar API
        setCalendar({
          id: user.calendar_id,
          summary: "Your Calendar",
          description: "Personal calendar for driving lessons",
        });

        // Fetch events using the existing listEvents API
        const eventsData = await listEvents(user.calendar_id);
        setEvents(eventsData.items || []);
      } catch (err) {
        console.error("Failed to fetch calendar data:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCalendarData();
  }, [user?.calendar_id]);

  const handleRefreshEvents = async () => {
    if (!user?.calendar_id) return;

    try {
      const eventsData = await listEvents(user.calendar_id);
      setEvents(eventsData.items || []);
    } catch (err) {
      console.error("Failed to refresh events:", err);
      setError(err);
    }
  };

  const handleCopyPublicUrl = async () => {
    if (!user?.id) return;

    const publicUrl = `${window.location.origin}/view-schedule/${user.id}`;

    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy URL:", err);
    }
  };

  // If user doesn't have a calendar_id, show message
  if (!user?.calendar_id) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="w-full">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5" />
                    Calendar
                  </CardTitle>
                  <CardDescription>
                    Your personal calendar for managing driving lessons and
                    appointments
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      You don't have a calendar assigned to your account. Please
                      contact an administrator to assign a calendar.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // Show loading state
  if (loading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="w-full">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5" />
                    <Skeleton className="h-6 w-48" />
                  </CardTitle>
                  <Skeleton className="h-4 w-64" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-10 w-full" />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="w-full">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5" />
                    Calendar Error
                  </CardTitle>
                  <CardDescription>
                    There was an issue loading your calendar
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <CalendarErrorAlert
                    error={error}
                    onRetry={() => window.location.reload()}
                    isInstructor={true}
                  />
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <EventsProvider>
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col bg-muted/40 gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="w-full">
              <Card className="xl:col-span-2">
                <CardHeader className="flex flex-row items-center">
                  <div className="grid gap-2">
                    <CardTitle className="flex items-center gap-2">
                      <CalendarIcon className="h-5 w-5" />
                      {calendar?.summary || "Your Calendar"}
                    </CardTitle>
                    <CardDescription>
                      Manage your driving lessons and appointments
                    </CardDescription>
                  </div>
                  <div className="flex gap-2 ml-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyPublicUrl}
                      disabled={!user?.id}
                    >
                      {copied ? (
                        <>
                          <Check className="mr-2 h-4 w-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="mr-2 h-4 w-4" />
                          Copy Public URL
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRefreshEvents}
                      disabled={loading}
                    >
                      <RefreshCw
                        className={`mr-2 h-4 w-4 ${
                          loading ? "animate-spin" : ""
                        }`}
                      />
                      Refresh
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {error && (
                    <div className="mb-6">
                      <CalendarErrorAlert
                        error={error}
                        onRetry={handleRefreshEvents}
                        isInstructor={true}
                      />
                    </div>
                  )}

                  <GoogleCalendarView
                    calendarId={user.calendar_id}
                    calendarName={calendar?.summary || "Your Calendar"}
                    onRefreshEvents={handleRefreshEvents}
                  />
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </EventsProvider>
  );
}
