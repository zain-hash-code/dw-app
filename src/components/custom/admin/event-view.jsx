import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useEvents } from "@/context/events-context";
import {
  X,
  Clock,
  MapPin,
  Calendar,
  ExternalLink,
  Text,
  User,
} from "lucide-react";
import { EventDeleteForm } from "@/components/custom/admin/event-delete-form";
import { EventEditForm } from "@/components/custom/admin/event-edit-form";
import { Separator } from "@/components/ui/separator";
import { useMediaQuery } from "@/hooks/use-media-query";
import PropTypes from "prop-types";

export function EventView({
  event,
  googleCalendarId,
  onEventUpdate,
  guest = false,
}) {
  const { eventViewOpen, setEventViewOpen } = useEvents();
  const isMobile = useMediaQuery("(max-width: 768px)");

  const formatTime = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Event content component - shared between mobile and desktop
  const EventContent = () => (
    <div className="space-y-6">
      {/* Date and Time Section */}
      <div className="grid grid-cols-2 gap-x-8 gap-y-2 items-start">
        {/* Start */}
        <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
          <Calendar className="h-4 w-4" />
          <span className="font-medium">Start</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
          <Calendar className="h-4 w-4" />
          <span className="font-medium">End</span>
        </div>
        <div className="ml-7 space-y-2">
          <div className="text-sm">
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {formatDate(event?.start)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Clock className="h-4 w-4" />
            <span>{formatTime(event?.start)}</span>
          </div>
        </div>
        <div className="ml-7 space-y-2">
          <div className="text-sm">
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {formatDate(event?.end)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Clock className="h-4 w-4" />
            <span>{formatTime(event?.end)}</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Student Section */}
      {event?.student_schedule && (
        <>
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
              <User className="h-4 w-4" />
              <span className="font-medium">Assigned Student</span>
            </div>
            <div className="ml-7">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {event.student_schedule.student?.full_name ||
                    `${event.student_schedule.student?.first_name || ""} ${
                      event.student_schedule.student?.last_name || ""
                    }`.trim() ||
                    "Unknown Student"}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  {event.student_schedule.student?.email}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Status:
                  </span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      event.student_schedule.status === "scheduled"
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                    }`}
                  >
                    {event.student_schedule.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <Separator />
        </>
      )}

      {/* Location Section */}
      {event?.location && (
        <>
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
              <MapPin className="h-4 w-4" />
              <span className="font-medium">Location</span>
            </div>
            <div className="ml-7">
              <p className="text-sm text-gray-900 dark:text-gray-100">
                {event.location}
              </p>
            </div>
          </div>
          <Separator />
        </>
      )}

      {/* Description Section */}
      {event?.description && (
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm text-gray-900 dark:text-gray-100">
            <Text className="h-4 w-4" />
            <span className="font-medium">Description</span>
          </div>
          <div className="ml-7">
            <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap break-words">
              {event.description}
            </div>
          </div>
        </div>
      )}

      {/* Links Section */}
      {(event?.htmlLink || event?.hangoutLink) && (
        <>
          <Separator />
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
              <ExternalLink className="h-4 w-4" />
              <span className="font-medium">Links</span>
            </div>
            <div className="ml-7 space-y-2">
              {event?.htmlLink && (
                <a
                  href={event.htmlLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline"
                >
                  View in Google Calendar
                </a>
              )}
              {event?.hangoutLink && (
                <a
                  href={event.hangoutLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline"
                >
                  Join Google Meet
                </a>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );

  // Action buttons component - shared between mobile and desktop
  const ActionButtons = () => (
    <>
      {!guest && (
        <EventDeleteForm
          id={event?.id}
          title={event?.title}
          googleCalendarId={googleCalendarId}
          onEventUpdate={onEventUpdate}
        />
      )}
      {!guest && (
        <EventEditForm
          oldEvent={event}
          event={event}
          isDrag={false}
          displayButton={true}
          googleCalendarId={googleCalendarId}
          onEventUpdate={onEventUpdate}
        />
      )}
    </>
  );

  // Mobile Drawer
  if (isMobile) {
    return (
      <Drawer open={eventViewOpen} onOpenChange={setEventViewOpen}>
        <DrawerContent className="max-h-[85vh] flex flex-col">
          <DrawerHeader className="text-left flex-shrink-0">
            <DrawerTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100 break-words leading-tight">
              {event?.title}
            </DrawerTitle>
          </DrawerHeader>

          <div className="flex-1 overflow-y-auto px-4 pb-4 min-h-0">
            <EventContent />
          </div>

          <DrawerFooter className="border-t bg-background flex-shrink-0">
            <div className="flex gap-2">
              <ActionButtons />
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }

  // Desktop AlertDialog
  return (
    <AlertDialog open={eventViewOpen} onOpenChange={setEventViewOpen}>
      <AlertDialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <AlertDialogHeader className="flex-shrink-0">
          <AlertDialogTitle className="flex flex-row justify-between items-start">
            <div className="flex-1 pr-4 min-w-0">
              <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 break-words leading-tight">
                {event?.title}
              </h1>
            </div>
            <AlertDialogCancel
              onClick={() => setEventViewOpen(false)}
              className="h-8 w-8 p-0 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex-shrink-0"
            >
              <X className="h-4 w-4" />
            </AlertDialogCancel>
          </AlertDialogTitle>
          <AlertDialogDescription>
            View and manage event details, including date, time, location, and
            assigned student information.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex-1 overflow-y-auto min-h-0">
          <EventContent />
        </div>

        <AlertDialogFooter className="mt-6 flex-shrink-0">
          <ActionButtons />
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

EventView.propTypes = {
  event: PropTypes.shape({
    id: PropTypes.string,
    title: PropTypes.string,
    start: PropTypes.string,
    end: PropTypes.string,
    location: PropTypes.string,
    description: PropTypes.string,
    htmlLink: PropTypes.string,
    hangoutLink: PropTypes.string,
    student_schedule: PropTypes.shape({
      student_id: PropTypes.number,
      status: PropTypes.string,
      student: PropTypes.shape({
        id: PropTypes.number,
        first_name: PropTypes.string,
        last_name: PropTypes.string,
        email: PropTypes.string,
        full_name: PropTypes.string,
      }),
    }),
  }),
  googleCalendarId: PropTypes.string,
  onEventUpdate: PropTypes.func,
  guest: PropTypes.bool,
};
