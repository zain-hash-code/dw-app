"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/components/ui/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { StudentPicker } from "@/components/ui/student-picker";
import { HexColorPicker } from "react-colorful";
import { RefreshCw } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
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
import { DateTimePicker } from "@/components/ui/datepicker";
import { useEvents } from "@/context/events-context";
import { useGoogleCalendar } from "@/hooks/useGoogleCalendar";
import { ToastAction } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import PropTypes from "prop-types";

// keep mapping helpers in sync with add form
const GOOGLE_EVENT_COLORS = [
  { id: 1, hex: "#a4bdfc" },
  { id: 2, hex: "#7ae7bf" },
  { id: 3, hex: "#dbadff" },
  { id: 4, hex: "#ff887c" },
  { id: 5, hex: "#fbd75b" },
  { id: 6, hex: "#ffb878" },
  { id: 7, hex: "#46d6db" },
  { id: 8, hex: "#e1e1e1" },
  { id: 9, hex: "#5484ed" },
  { id: 10, hex: "#51b749" },
  { id: 11, hex: "#dc2127" },
];

const hexToRgb = (hex) => {
  const clean = hex.replace("#", "");
  const bigint = parseInt(
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean,
    16
  );
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
};

const colorDistance = (c1, c2) => {
  const dr = c1.r - c2.r;
  const dg = c1.g - c2.g;
  const db = c1.b - c2.b;
  return dr * dr + dg * dg + db * db;
};

const nearestGoogleColorId = (hex) => {
  if (!hex) return undefined;
  let best = { id: undefined, dist: Number.POSITIVE_INFINITY };
  const rgb = hexToRgb(hex);
  for (const entry of GOOGLE_EVENT_COLORS) {
    const dist = colorDistance(rgb, hexToRgb(entry.hex));
    if (dist < best.dist) best = { id: entry.id, dist };
  }
  return best.id;
};

const eventEditFormSchema = z.object({
  id: z.string(),
  title: z
    .string({ required_error: "Please enter a title." })
    .min(1, { message: "Must provide a title for this event." }),
  description: z
    .string({ required_error: "Please enter a description." })
    .min(1, { message: "Must provide a description for this event." }),
  start: z.date({
    required_error: "Please select a start time",
    invalid_type_error: "That's not a date!",
  }),
  end: z.date({
    required_error: "Please select an end time",
    invalid_type_error: "That's not a date!",
  }),
  color: z
    .string({ required_error: "Please select an event color." })
    .min(1, { message: "Must provide a title for this event." }),
  student_id: z.string().optional(),
});

export function EventEditForm({
  oldEvent,
  event,
  isDrag,
  displayButton,
  googleCalendarId,
  onEventUpdate,
}) {
  const { addEvent, deleteEvent } = useEvents();
  const { eventEditOpen, setEventEditOpen } = useEvents();
  const { editEvent } = useGoogleCalendar();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(eventEditFormSchema),
  });

  const handleEditCancellation = () => {
    if (isDrag && oldEvent) {
      // Get student_id from student_schedule if available, otherwise fallback to oldEvent.student_id
      const currentStudentId = oldEvent?.student_schedule?.student_id
        ? String(oldEvent.student_schedule.student_id)
        : oldEvent?.student_id || "";

      const resetEvent = {
        id: oldEvent.id,
        title: oldEvent.title,
        description: oldEvent.description,
        start: oldEvent.start,
        end: oldEvent.end,
        color: oldEvent.backgroundColor,
        student_id: currentStudentId,
      };

      deleteEvent(oldEvent.id);
      addEvent(resetEvent);
    }
    setEventEditOpen(false);
  };

  useEffect(() => {
    // Get student_id from student_schedule if available (from Google Calendar API),
    // otherwise fallback to event.student_id (for local events)
    const currentStudentId = event?.student_schedule?.student_id
      ? String(event.student_schedule.student_id)
      : event?.student_id || "";

    form.reset({
      id: event?.id,
      title: event?.title,
      description: event?.description,
      start: event?.start,
      end: event?.end,
      color: event?.backgroundColor || event?.color,
      student_id: currentStudentId,
    });
  }, [form, event]);

  async function onSubmit(data) {
    try {
      setIsSubmitting(true);
      const hasStudent = data.student_id && data.student_id.trim() !== "";
      const shouldNotify = hasStudent && data.notify;

      const newEvent = {
        id: data.id,
        title: data.title,
        description: data.description,
        start: data.start,
        end: data.end,
        color: data.color,
        backgroundColor: data.color,
        student_id: data.student_id || "",
      };

      if (googleCalendarId) {
        // Update in Google Calendar
        await editEvent(googleCalendarId, data.id, {
          summary: data.title,
          description: data.description,
          start: {
            dateTime: data.start.toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          end: {
            dateTime: data.end.toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          colorId: nearestGoogleColorId(data.color),
          student_id: data.student_id || "",
          notify: shouldNotify,
        });

        // Call callback to refresh events
        if (onEventUpdate) {
          onEventUpdate();
        }
      } else {
        // Local event update
        deleteEvent(data.id);
        addEvent(newEvent);
      }

      setEventEditOpen(false);

      toast({
        title: "Event edited!",
        action: (
          <ToastAction altText={"Click here to dismiss notification"}>
            Dismiss
          </ToastAction>
        ),
      });
    } catch (error) {
      console.error("Failed to edit event:", error);
      toast({
        title: "Failed to edit event",
        description:
          error.message || "An error occurred while editing the event",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  // Form content JSX - inline to prevent re-creation
  const formContent = (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2.5">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="Standup Meeting" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Daily session"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="start"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel htmlFor="datetime">Start</FormLabel>
              <FormControl>
                <DateTimePicker
                  value={field.value}
                  onChange={field.onChange}
                  hourCycle={12}
                  granularity="minute"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="end"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel htmlFor="datetime">End</FormLabel>
              <FormControl>
                <DateTimePicker
                  value={field.value}
                  onChange={field.onChange}
                  hourCycle={12}
                  granularity="minute"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="color"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Color</FormLabel>
              <FormControl>
                <Popover>
                  <PopoverTrigger asChild className="cursor-pointer">
                    <div className="flex flex-row w-full items-center space-x-2 pl-2">
                      <div
                        className={`w-5 h-5 rounded-full cursor-pointer`}
                        style={{ backgroundColor: field.value }}
                      ></div>
                      <Input {...field} />
                    </div>
                  </PopoverTrigger>
                  <PopoverContent className="flex mx-auto items-center justify-center">
                    <HexColorPicker
                      className="flex"
                      color={field.value}
                      onChange={field.onChange}
                    />
                  </PopoverContent>
                </Popover>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="student_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Student (Optional)</FormLabel>
              <FormControl>
                <StudentPicker
                  value={field.value}
                  onChange={(newValue) => {
                    console.log("Form field onChange:", {
                      fieldValue: field.value,
                      newValue,
                    });
                    field.onChange(newValue);
                  }}
                  placeholder="Select a student"
                  searchPlaceholder="Search students..."
                  emptyMessage="No students found."
                  width="100%"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  );

  // Action buttons component - shared between mobile and desktop
  const ActionButtons = () => {
    const hasStudent =
      form.watch("student_id") && form.watch("student_id").trim() !== "";

    return (
      <>
        <AlertDialogCancel
          onClick={() => handleEditCancellation()}
          disabled={isSubmitting}
        >
          Cancel
        </AlertDialogCancel>
        <AlertDialogAction
          type="submit"
          onClick={form.handleSubmit(onSubmit)}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save"
          )}
        </AlertDialogAction>
        {hasStudent && (
          <AlertDialogAction
            type="submit"
            onClick={() =>
              form.handleSubmit((data) => onSubmit({ ...data, notify: true }))()
            }
            className="bg-green-600 hover:bg-green-700"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              "Edit & Notify"
            )}
          </AlertDialogAction>
        )}
      </>
    );
  };

  // Mobile Drawer
  if (isMobile) {
    return (
      <>
        {displayButton && (
          <Button
            className="w-full sm:w-24 text-xs md:text-sm mb-1"
            variant="default"
            onClick={() => setEventEditOpen(true)}
          >
            Edit Event
          </Button>
        )}
        <Drawer open={eventEditOpen} onOpenChange={setEventEditOpen}>
          <DrawerContent className="max-h-[90vh]">
            <DrawerHeader className="text-left">
              <DrawerTitle className="text-xl font-bold">
                Edit {event?.title}
              </DrawerTitle>
            </DrawerHeader>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              {formContent}
            </div>

            <DrawerFooter className="border-t bg-background">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleEditCancellation()}
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  onClick={form.handleSubmit(onSubmit)}
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save"
                  )}
                </Button>
                {form.watch("student_id") &&
                  form.watch("student_id").trim() !== "" && (
                    <Button
                      onClick={form.handleSubmit((data) =>
                        onSubmit({ ...data, notify: true })
                      )}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        "Edit & Notify"
                      )}
                    </Button>
                  )}
              </div>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  // Desktop AlertDialog
  return (
    <AlertDialog open={eventEditOpen} onOpenChange={setEventEditOpen}>
      {displayButton && (
        <AlertDialogTrigger asChild>
          <Button
            className="w-full sm:w-24 text-xs md:text-sm mb-1"
            variant="default"
            onClick={() => setEventEditOpen(true)}
          >
            Edit Event
          </Button>
        </AlertDialogTrigger>
      )}

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Edit {event?.title}</AlertDialogTitle>
          <AlertDialogDescription>
            Modify the event details including title, description, date, time,
            color, and assigned student.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {formContent}

        <AlertDialogFooter className="pt-2">
          <ActionButtons />
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

EventEditForm.propTypes = {
  oldEvent: PropTypes.shape({
    id: PropTypes.string,
    title: PropTypes.string,
    description: PropTypes.string,
    start: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
    end: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
    backgroundColor: PropTypes.string,
    color: PropTypes.string,
    student_id: PropTypes.string,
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
  event: PropTypes.shape({
    id: PropTypes.string,
    title: PropTypes.string,
    description: PropTypes.string,
    start: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
    end: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
    backgroundColor: PropTypes.string,
    color: PropTypes.string,
    student_id: PropTypes.string,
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
  isDrag: PropTypes.bool,
  displayButton: PropTypes.bool,
  googleCalendarId: PropTypes.string,
  onEventUpdate: PropTypes.func,
};
