"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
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
import { PlusIcon, RefreshCw } from "lucide-react";
import { HexColorPicker } from "react-colorful";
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
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  fetchStudentsForCalendar,
  fetchInstructorStudentsForCalendar,
} from "@/services/admin/googleService";
import useUserStore from "@/services/stores/userStore";
import PropTypes from "prop-types";

// Map an arbitrary hex color to the nearest Google Calendar colorId (1..11)
const GOOGLE_EVENT_COLORS = [
  { id: 1, hex: "#a4bdfc" }, // Lavender
  { id: 2, hex: "#7ae7bf" }, // Sage
  { id: 3, hex: "#dbadff" }, // Grape
  { id: 4, hex: "#ff887c" }, // Flamingo
  { id: 5, hex: "#fbd75b" }, // Banana
  { id: 6, hex: "#ffb878" }, // Tangerine
  { id: 7, hex: "#46d6db" }, // Peacock
  { id: 8, hex: "#e1e1e1" }, // Graphite
  { id: 9, hex: "#5484ed" }, // Blueberry
  { id: 10, hex: "#51b749" }, // Basil
  { id: 11, hex: "#dc2127" }, // Tomato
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

const eventAddFormSchema = z.object({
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

export function EventAddForm({
  start,
  end,
  googleCalendarId,
  onEventUpdate,
  displayButton = true,
}) {
  const { events, addEvent } = useEvents();
  const { eventAddOpen, setEventAddOpen } = useEvents();
  const { addEvent: addGoogleEvent } = useGoogleCalendar();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const { user } = useUserStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(eventAddFormSchema),
  });

  useEffect(() => {
    form.reset({
      title: "",
      description: "",
      start: start,
      end: end,
      color: "#76c7ef",
      student_id: "",
    });
  }, [form, start, end]);

  async function onSubmit(data) {
    try {
      setIsSubmitting(true);
      const hasStudent = data.student_id && data.student_id.trim() !== "";
      const shouldNotify = hasStudent && data.notify;

      const newEvent = {
        id: String(events.length + 1),
        title: data.title,
        description: data.description,
        start: data.start,
        end: data.end,
        color: data.color,
        backgroundColor: data.color,
        student_id: data.student_id || "",
      };

      if (googleCalendarId) {
        // Add to Google Calendar
        await addGoogleEvent(googleCalendarId, {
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
        // Local event addition
        addEvent(newEvent);
      }

      setEventAddOpen(false);

      toast({
        title: "Event added!",
        action: (
          <ToastAction altText={"Click here to dismiss notification"}>
            Dismiss
          </ToastAction>
        ),
      });
    } catch (error) {
      console.error("Failed to add event:", error);
      toast({
        title: "Failed to add event",
        description:
          error.message || "An error occurred while adding the event",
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
                  className="max-h-36"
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
          onClick={() => setEventAddOpen(false)}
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
              Adding...
            </>
          ) : (
            "Add Event"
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
                Creating...
              </>
            ) : (
              "Create & Notify"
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
            className="w-24 md:w-28 text-xs md:text-sm"
            variant="default"
            onClick={() => setEventAddOpen(true)}
          >
            <PlusIcon className="md:h-5 md:w-5 h-5 w-5" />
            <p>Add Event</p>
          </Button>
        )}
        <Drawer open={eventAddOpen} onOpenChange={setEventAddOpen}>
          <DrawerContent className="max-h-[90vh]">
            <DrawerHeader className="text-left">
              <DrawerTitle className="text-xl font-bold">Add Event</DrawerTitle>
            </DrawerHeader>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              {formContent}
            </div>

            <DrawerFooter className="border-t bg-background">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setEventAddOpen(false)}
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
                      Adding...
                    </>
                  ) : (
                    "Add Event"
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
                          Creating...
                        </>
                      ) : (
                        "Create & Notify"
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
    <AlertDialog open={eventAddOpen} onOpenChange={setEventAddOpen}>
      {displayButton && (
        <AlertDialogTrigger className="flex" asChild>
          <Button
            className="w-24 md:w-28 text-xs md:text-sm"
            variant="default"
            onClick={() => setEventAddOpen(true)}
          >
            <PlusIcon className="md:h-5 md:w-5 h-3 w-3" />
            <p>Add Event</p>
          </Button>
        </AlertDialogTrigger>
      )}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Add Event</AlertDialogTitle>
          <AlertDialogDescription>
            Create a new event with title, description, date, time, color, and
            assigned student.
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

EventAddForm.propTypes = {
  start: PropTypes.instanceOf(Date),
  end: PropTypes.instanceOf(Date),
  googleCalendarId: PropTypes.string,
  onEventUpdate: PropTypes.func,
  displayButton: PropTypes.bool,
};
