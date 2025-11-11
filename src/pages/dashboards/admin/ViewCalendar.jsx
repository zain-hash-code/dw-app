import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useGoogleCalendar } from "@/hooks/useGoogleCalendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import CalendarErrorAlert from "@/components/ui/calendar-error-alert";
import { ArrowLeft, RefreshCw, Calendar } from "lucide-react";
import { EventsProvider, useEvents } from "@/context/events-context";
import CalendarNew from "@/components/ui/calendar-new";
import { useMediaQuery } from "@/hooks/use-media-query";
import { listCalendars, listEvents } from "@/services/admin/googleService";
import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import PropTypes from "prop-types";

// Transform Google Calendar events to the format expected by the calendar component
const transformGoogleEvents = (googleEvents) => {
  if (!googleEvents || !Array.isArray(googleEvents)) return [];

  return googleEvents.map((event) => ({
    id: event.id,
    title: event.summary || "Untitled Event",
    start: event.start?.dateTime || event.start?.date,
    end: event.end?.dateTime || event.end?.date,
    backgroundColor: "#AEC6E4", // Default color, can be enhanced later
    extendedProps: {
      description: event.description || "",
      location: event.location || "",
      status: event.status || "confirmed",
      htmlLink: event.htmlLink || "",
      hangoutLink: event.hangoutLink || "",
      student_schedule: event.student_schedule || null,
    },
  }));
};

// Google Calendar View Component
const GoogleCalendarView = ({
  events,
  calendarId,
  calendarName,
  onRefreshEvents,
}) => {
  const { setEvents } = useEvents();

  // Transform Google Calendar events and update the context
  React.useEffect(() => {
    const transformedEvents = transformGoogleEvents(events);
    setEvents(transformedEvents);
  }, [events, setEvents]);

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
    />
  );
};

GoogleCalendarView.propTypes = {
  events: PropTypes.array,
  calendarId: PropTypes.string,
  calendarName: PropTypes.string,
  onRefreshEvents: PropTypes.func,
};

export default function ViewCalendar() {
  const { calendarId } = useParams();
  const navigate = useNavigate();
  const { checkTokenStatus, loading, error } = useGoogleCalendar();

  const [calendar, setCalendar] = useState(null);
  const [events, setEvents] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [loadingCalendar, setLoadingCalendar] = useState(true);
  const [calendarError, setCalendarError] = useState(null);
  const isMobile = useMediaQuery("(max-width: 768px)");

  useEffect(() => {
    async function init() {
      try {
        setLoadingCalendar(true);
        setCalendarError(null);

        // Check if user is connected to Google
        const status = await checkTokenStatus();
        setIsConnected(Boolean(status.connected));

        if (!status.connected) {
          setLoadingCalendar(false);
          return;
        }

        // Fetch calendar details
        const calendarsResponse = await listCalendars();
        const calendars = calendarsResponse.items || [];
        const targetCalendar = calendars.find((cal) => cal.id === calendarId);

        if (!targetCalendar) {
          console.error("Calendar not found:", calendarId);
          setCalendarError({
            code: 404,
            message: "Calendar not found",
            errors: [
              { domain: "global", reason: "notFound", message: "Not Found" },
            ],
          });
          setLoadingCalendar(false);
          return;
        }

        setCalendar(targetCalendar);

        // Fetch events for this calendar
        const eventsResponse = await listEvents(calendarId);
        setEvents(eventsResponse.items || []);
      } catch (err) {
        console.error("Failed to initialize calendar view:", err);
        setCalendarError(err);
        setIsConnected(false);
      } finally {
        setLoadingCalendar(false);
      }
    }

    if (calendarId) {
      init();
    }
  }, [calendarId, checkTokenStatus]);

  const handleRefreshEvents = async () => {
    try {
      setCalendarError(null);
      const eventsResponse = await listEvents(calendarId);
      setEvents(eventsResponse.items || []);
    } catch (err) {
      console.error("Failed to refresh events:", err);
      setCalendarError(err);
    }
  };

  const handleBackToCalendars = () => {
    navigate("/admin/calendars");
  };

  if (loadingCalendar) {
    return (
      <EventsProvider>
        <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
          <Sidebar />
          <div className="flex flex-col">
            <Topbar />
            <main
              className={`flex flex-1 flex-col bg-muted/40 gap-4 ${
                isMobile ? "p-3" : "p-4 lg:gap-6 lg:p-6"
              }`}
            >
              <div className="w-full">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Loading Calendar...
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </main>
          </div>
        </div>
      </EventsProvider>
    );
  }

  if (!isConnected) {
    return (
      <EventsProvider>
        <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
          <Sidebar />
          <div className="flex flex-col">
            <Topbar />
            <main
              className={`flex flex-1 flex-col bg-muted/40 gap-4 ${
                isMobile ? "p-3" : "p-4 lg:gap-6 lg:p-6"
              }`}
            >
              <div className="w-full">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Google Calendar Not Connected
                    </CardTitle>
                    <CardDescription>
                      You need to connect your Google Calendar account to view
                      this calendar.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Alert>
                      <AlertDescription>
                        Please go back to the calendars page and connect your
                        Google Calendar account first.
                      </AlertDescription>
                    </Alert>
                    <Button onClick={handleBackToCalendars} className="mt-4">
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Back to Calendars
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </main>
          </div>
        </div>
      </EventsProvider>
    );
  }

  if (!calendar && !loadingCalendar) {
    return (
      <EventsProvider>
        <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
          <Sidebar />
          <div className="flex flex-col">
            <Topbar />
            <main
              className={`flex flex-1 flex-col bg-muted/40 gap-4 ${
                isMobile ? "p-3" : "p-4 lg:gap-6 lg:p-6"
              }`}
            >
              <div className="w-full">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Calendar Not Found
                    </CardTitle>
                    <CardDescription>
                      The requested calendar could not be found.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CalendarErrorAlert
                      error={
                        calendarError || {
                          code: 404,
                          message: "Calendar not found",
                          errors: [
                            {
                              domain: "global",
                              reason: "notFound",
                              message: "Not Found",
                            },
                          ],
                        }
                      }
                      onRetry={() => window.location.reload()}
                      isInstructor={false}
                    />
                    <Button onClick={handleBackToCalendars} className="mt-4">
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Back to Calendars
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </main>
          </div>
        </div>
      </EventsProvider>
    );
  }

  return (
    <EventsProvider>
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main
            className={`flex flex-1 flex-col bg-muted/40 gap-4 ${
              isMobile ? "px-1 py-3" : "p-4 lg:gap-6 lg:p-6"
            }`}
          >
            <div className="w-full">
              <div className="space-y-5">
                <div
                  className={`flex flex-wrap items-center gap-4 ${
                    isMobile ? "flex-col items-stretch gap-3" : ""
                  }`}
                >
                  <div className={isMobile ? "w-full" : ""}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleBackToCalendars}
                      className={`flex items-center gap-2 ${
                        isMobile ? "w-full justify-center" : ""
                      }`}
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span className={isMobile ? "" : ""}>
                        Back to Calendars
                      </span>
                    </Button>
                  </div>
                  <div className={isMobile ? "w-full text-center" : ""}>
                    <h2
                      className={`font-semibold tracking-tight ${
                        isMobile ? "text-xl" : "text-2xl"
                      }`}
                    >
                      {calendar.summary}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Google Calendar Events
                    </p>
                  </div>
                  <div
                    className={`flex items-center gap-2 ${
                      isMobile ? "w-full justify-center mt-2" : "ml-auto"
                    }`}
                  >
                    <Badge
                      variant="outline"
                      className="flex items-center gap-1"
                    >
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className={isMobile ? "text-xs" : ""}>
                        Connected
                      </span>
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRefreshEvents}
                      disabled={loading}
                      className={isMobile ? "w-auto px-4 justify-center" : ""}
                    >
                      <RefreshCw
                        className={`h-4 w-4 ${isMobile ? "mr-2" : "md:mr-2"} ${
                          loading ? "animate-spin" : ""
                        }`}
                      />
                      <span className={isMobile ? "" : ""}>
                        {isMobile ? "Refresh" : " Refresh"}
                      </span>
                    </Button>
                  </div>
                </div>

                {calendarError && (
                  <div className="mb-6">
                    <CalendarErrorAlert
                      error={calendarError}
                      onRetry={handleRefreshEvents}
                      isInstructor={false}
                    />
                  </div>
                )}

                {error && !calendarError && (
                  <Alert variant="destructive" className="mb-6">
                    <AlertDescription>
                      {error.message || "An error occurred while fetching data"}
                    </AlertDescription>
                  </Alert>
                )}

                <GoogleCalendarView
                  events={events}
                  calendarId={calendarId}
                  calendarName={calendar.summary}
                  onRefreshEvents={handleRefreshEvents}
                />
              </div>
            </div>
          </main>
        </div>
      </div>
    </EventsProvider>
  );
}
