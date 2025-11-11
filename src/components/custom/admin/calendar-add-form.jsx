"use client";

import { useState } from "react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlusIcon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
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
import { createCalendar } from "@/services/admin/googleService";
import { ToastAction } from "@/components/ui/toast";
import { useMediaQuery } from "@/hooks/use-media-query";
import { InstructorPicker } from "@/components/ui/instructor-picker";
import useUserStore from "@/services/stores/userStore";

const calendarAddFormSchema = z.object({
  summary: z
    .string({ required_error: "Please enter a calendar name." })
    .min(1, { message: "Must provide a name for this calendar." })
    .max(255, { message: "Calendar name must be less than 255 characters." }),
  description: z
    .string()
    .max(1024, { message: "Description must be less than 1024 characters." })
    .optional(),
  timeZone: z
    .string({ required_error: "Please select a timezone." })
    .min(1, { message: "Must select a timezone for this calendar." }),
  location: z
    .string()
    .max(255, { message: "Location must be less than 255 characters." })
    .optional(),
  instructor_id: z.string().optional(),
});

export function CalendarAddForm({ onCalendarCreated, displayButton = true }) {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const { user } = useUserStore();

  const form = useForm({
    resolver: zodResolver(calendarAddFormSchema),
    defaultValues: {
      summary: "",
      description: "",
      timeZone: "America/New_York",
      location: "",
      instructor_id: "",
    },
  });

  // Common timezone options
  const timezoneOptions = [
    { value: "America/New_York", label: "Eastern Time (ET)" }, // Virginia
    { value: "America/Chicago", label: "Central Time (CT)" },
    { value: "America/Denver", label: "Mountain Time (MT)" },
    { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
    { value: "America/Anchorage", label: "Alaska Time (AKT)" },
    { value: "Pacific/Honolulu", label: "Hawaii–Aleutian Time (HAT)" },
    { value: "America/Phoenix", label: "Arizona (no DST)" },
    { value: "UTC", label: "UTC" },
  ];

  async function onSubmit(data) {
    try {
      // Filter out empty optional fields
      const calendarData = {
        summary: data.summary,
        timeZone: data.timeZone,
        ...(data.description && { description: data.description }),
        ...(data.location && { location: data.location }),
        ...(data.instructor_id && { instructor_id: data.instructor_id }),
      };

      const newCalendar = await createCalendar(calendarData);

      // Reset form
      form.reset({
        summary: "",
        description: "",
        timeZone: "America/New_York",
        location: "",
        instructor_id: "",
      });

      // Close drawer/dialog
      setOpen(false);

      // Call callback to refresh calendars list
      if (onCalendarCreated) {
        onCalendarCreated(newCalendar);
      }

      toast({
        title: "Calendar created!",
        description: `"${newCalendar.summary}" has been created successfully.`,
        action: (
          <ToastAction altText="Click here to dismiss notification">
            Dismiss
          </ToastAction>
        ),
      });
    } catch (error) {
      console.error("Failed to create calendar:", error);
      toast({
        title: "Failed to create calendar",
        description:
          error.message || "An error occurred while creating the calendar",
        variant: "destructive",
      });
    }
  }

  // Form content JSX - inline to prevent re-creation
  const formContent = (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2.5">
        <FormField
          control={form.control}
          name="summary"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Calendar Name *</FormLabel>
              <FormControl>
                <Input placeholder="My Driving Calendar" {...field} />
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
                  placeholder="Calendar for managing driving lessons and appointments"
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
          name="timeZone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Timezone *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a timezone" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {timezoneOptions.map((timezone) => (
                    <SelectItem key={timezone.value} value={timezone.value}>
                      {timezone.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input placeholder="New York, NY" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {user?.role_id === 1 && (
          <FormField
            control={form.control}
            name="instructor_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Assign to Instructor (Optional)</FormLabel>
                <FormControl>
                  <InstructorPicker
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Select an instructor"
                    searchPlaceholder="Search instructors..."
                    emptyMessage="No instructors found."
                    width="100%"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
      </form>
    </Form>
  );

  // Action buttons component - shared between mobile and desktop
  const ActionButtons = () => (
    <>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction type="submit" onClick={form.handleSubmit(onSubmit)}>
        Create Calendar
      </AlertDialogAction>
    </>
  );

  // Mobile Drawer
  if (isMobile) {
    return (
      <>
        {displayButton && (
          <Button
            className="w-24 md:w-28 text-xs md:text-sm"
            variant="default"
            onClick={() => setOpen(true)}
          >
            <PlusIcon className="md:h-5 md:w-5 h-5 w-5" />
            <p>Add Calendar</p>
          </Button>
        )}
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent className="max-h-[90vh]">
            <DrawerHeader className="text-left">
              <DrawerTitle className="text-xl font-bold">
                Create New Calendar
              </DrawerTitle>
            </DrawerHeader>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              {formContent}
            </div>

            <DrawerFooter className="border-t bg-background">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={form.handleSubmit(onSubmit)}
                  className="flex-1"
                >
                  Create Calendar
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
    <AlertDialog open={open} onOpenChange={setOpen}>
      {displayButton && (
        <AlertDialogTrigger className="flex" asChild>
          <Button
            className="w-24 md:w-28 text-xs md:text-sm"
            variant="default"
            onClick={() => setOpen(true)}
          >
            <PlusIcon className="md:h-5 md:w-5 h-3 w-3" />
            <p>Add Calendar</p>
          </Button>
        </AlertDialogTrigger>
      )}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Create New Calendar</AlertDialogTitle>
        </AlertDialogHeader>

        {formContent}

        <AlertDialogFooter className="pt-2">
          <ActionButtons />
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
