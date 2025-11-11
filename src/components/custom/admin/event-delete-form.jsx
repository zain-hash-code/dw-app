"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useEvents } from "@/context/events-context";
import { useGoogleCalendar } from "@/hooks/useGoogleCalendar";
import { ToastAction } from "@/components/ui/toast";
import { useMediaQuery } from "@/hooks/use-media-query";
import { RefreshCw } from "lucide-react";
import PropTypes from "prop-types";

export function EventDeleteForm({
  id,
  title,
  googleCalendarId,
  onEventUpdate,
}) {
  const { deleteEvent } = useEvents();
  const { eventDeleteOpen, setEventDeleteOpen, setEventViewOpen } = useEvents();
  const { removeEvent } = useGoogleCalendar();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const [isDeleting, setIsDeleting] = useState(false);

  const { toast } = useToast();

  async function onSubmit() {
    try {
      setIsDeleting(true);
      if (googleCalendarId) {
        // Delete from Google Calendar
        await removeEvent(googleCalendarId, id);

        // Call callback to refresh events
        if (onEventUpdate) {
          onEventUpdate();
        }
      } else {
        // Local event deletion
        deleteEvent(id);
      }

      setEventDeleteOpen(false);
      setEventViewOpen(false);

      toast({
        title: "Event deleted!",
        action: (
          <ToastAction altText={"Dismiss notification."}>Dismiss</ToastAction>
        ),
      });
    } catch (error) {
      console.error("Failed to delete event:", error);
      toast({
        title: "Failed to delete event",
        description:
          error.message || "An error occurred while deleting the event",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  // Content component - shared between mobile and desktop
  const DeleteContent = () => (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Delete {title}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
          Are you sure you want to delete this event? This action cannot be
          undone.
        </p>
      </div>
    </div>
  );

  // Action buttons component - shared between mobile and desktop
  const ActionButtons = () => (
    <>
      <AlertDialogCancel
        onClick={() => setEventDeleteOpen(false)}
        disabled={isDeleting}
      >
        Cancel
      </AlertDialogCancel>
      <Button
        variant="destructive"
        onClick={() => onSubmit()}
        disabled={isDeleting}
      >
        {isDeleting ? (
          <>
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
            Deleting...
          </>
        ) : (
          "Delete"
        )}
      </Button>
    </>
  );

  // Mobile Drawer
  if (isMobile) {
    return (
      <>
        <Button
          variant="destructive"
          onClick={() => setEventDeleteOpen(true)}
          className="w-full sm:w-auto"
          disabled={isDeleting}
        >
          {isDeleting ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Deleting...
            </>
          ) : (
            "Delete Event"
          )}
        </Button>
        <Drawer open={eventDeleteOpen} onOpenChange={setEventDeleteOpen}>
          <DrawerContent className="max-h-[60vh]">
            <DrawerHeader className="text-center">
              <DrawerTitle className="text-xl font-bold text-red-600">
                Delete Event
              </DrawerTitle>
            </DrawerHeader>

            <div className="flex-1 px-4 pb-4">
              <DeleteContent />
            </div>

            <DrawerFooter className="border-t bg-background">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setEventDeleteOpen(false)}
                  className="flex-1"
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => onSubmit()}
                  className="flex-1"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    "Delete"
                  )}
                </Button>
              </div>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  // Desktop AlertDialog
  return (
    <AlertDialog open={eventDeleteOpen} onOpenChange={setEventDeleteOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant="destructive"
          onClick={() => setEventDeleteOpen(true)}
          disabled={isDeleting}
        >
          {isDeleting ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Deleting...
            </>
          ) : (
            "Delete Event"
          )}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex flex-row justify-between items-center">
            <h1>Delete {title}</h1>
          </AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this event? This action cannot be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <ActionButtons />
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

EventDeleteForm.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  googleCalendarId: PropTypes.string,
  onEventUpdate: PropTypes.func,
};
