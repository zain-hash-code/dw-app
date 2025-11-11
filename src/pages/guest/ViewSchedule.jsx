import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getPublicUserCalendar,
  getPublicUserCalendarEvents,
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
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  User,
  Phone,
  Mail,
  Car,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { EventsProvider, useEvents } from "@/context/events-context";
import CalendarNew from "@/components/ui/calendar-new";
import { useMediaQuery } from "@/hooks/use-media-query";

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

// Calendar View Component
const InstructorCalendarView = ({
  userId,
  instructorName,
  onRefreshEvents,
}) => {
  const { setEvents } = useEvents();

  // Transform Google Calendar events and update the context
  React.useEffect(() => {
    const fetchAndTransformEvents = async () => {
      try {
        const eventsData = await getPublicUserCalendarEvents(userId);
        const transformedEvents = transformGoogleEvents(eventsData.items || []);
        setEvents(transformedEvents);
      } catch (error) {
        console.error("Failed to fetch instructor events:", error);
      }
    };

    if (userId) {
      fetchAndTransformEvents();
    }
  }, [userId, setEvents]);

  const handleEventUpdate = async () => {
    // This will be called when events are added/edited/deleted
    // Call the parent component's refresh function
    if (onRefreshEvents) {
      await onRefreshEvents();
    }
  };

  return (
    <CalendarNew
      googleCalendarId={userId}
      googleCalendarName={instructorName}
      onEventUpdate={handleEventUpdate}
      guest={true}
    />
  );
};

export default function ViewSchedule() {
  const { userId } = useParams();
  const [instructor, setInstructor] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isMobile = useMediaQuery("(max-width: 768px)");

  useEffect(() => {
    const fetchInstructorData = async () => {
      if (!userId) {
        setLoading(false);
        setError("No instructor ID provided");
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch instructor calendar information
        const calendarData = await getPublicUserCalendar(userId);
        setInstructor(calendarData);

        // Fetch events
        const eventsData = await getPublicUserCalendarEvents(userId);
        setEvents(eventsData.items || []);
      } catch (err) {
        console.error("Failed to fetch instructor data:", err);
        setError(err.message || "Failed to load instructor schedule");
      } finally {
        setLoading(false);
      }
    };

    fetchInstructorData();
  }, [userId]);

  const handleRefreshEvents = async () => {
    if (!userId) return;

    try {
      const eventsData = await getPublicUserCalendarEvents(userId);
      setEvents(eventsData.items || []);
    } catch (err) {
      console.error("Failed to refresh events:", err);
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Header Skeleton */}
            <div className="text-center space-y-4">
              <Skeleton className="h-12 w-96 mx-auto" />
              <Skeleton className="h-6 w-64 mx-auto" />
            </div>

            {/* Instructor Info Skeleton */}
            <Card className="max-w-2xl mx-auto">
              <CardHeader className="text-center">
                <Skeleton className="h-8 w-48 mx-auto mb-2" />
                <Skeleton className="h-4 w-32 mx-auto" />
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center space-x-3">
                      <Skeleton className="h-5 w-5" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Calendar Skeleton */}
            <Card>
              <CardHeader>
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-64" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center gap-2 text-red-600">
                  <AlertCircle className="h-6 w-6" />
                  Schedule Not Available
                </CardTitle>
                <CardDescription>
                  There was an issue loading the instructor's schedule
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
                <div className="mt-4 text-center">
                  <Button
                    onClick={() => window.location.reload()}
                    variant="outline"
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Try Again
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <EventsProvider>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="text-center space-y-4">
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                Instructor Schedule
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">
                View available time slots and book your driving lessons
              </p>
            </div>

            {/* Instructor Information */}
            {instructor && (
              <Card className="max-w-2xl mx-auto">
                <CardHeader className="text-center">
                  <CardTitle className="flex items-center justify-center gap-2">
                    <User className="h-6 w-6 text-blue-600" />
                    {instructor.name || "Instructor"}
                  </CardTitle>
                  <CardDescription>
                    Professional Driving Instructor
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {instructor.phone && (
                      <div className="flex items-center space-x-3">
                        <Phone className="h-5 w-5 text-gray-500" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {instructor.phone}
                        </span>
                      </div>
                    )}
                    {instructor.email && (
                      <div className="flex items-center space-x-3">
                        <Mail className="h-5 w-5 text-gray-500" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {instructor.email}
                        </span>
                      </div>
                    )}
                    {instructor.license_number && (
                      <div className="flex items-center space-x-3">
                        <Car className="h-5 w-5 text-gray-500" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          License: {instructor.license_number}
                        </span>
                      </div>
                    )}
                    {instructor.plate_number && (
                      <div className="flex items-center space-x-3">
                        <MapPin className="h-5 w-5 text-gray-500" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          Vehicle: {instructor.plate_number}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Calendar */}
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <CalendarIcon className="h-6 w-6 text-blue-600" />
                      Available Schedule
                    </CardTitle>
                    <CardDescription>
                      Click on any time slot to view details or book a lesson
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRefreshEvents}
                    disabled={loading}
                  >
                    <Clock className="mr-2 h-4 w-4" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <InstructorCalendarView
                  userId={userId}
                  instructorName={instructor?.name || "Instructor"}
                  onRefreshEvents={handleRefreshEvents}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </EventsProvider>
  );
}
