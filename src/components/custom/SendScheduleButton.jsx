import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Calendar } from "lucide-react";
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
import { sendStudentScheduleAsIcs as adminSendSchedule } from "@/services/admin/studentService";
import { sendStudentScheduleAsIcs as instructorSendSchedule } from "@/services/instructor/studentService";

function SendScheduleButton({ studentId, role = "admin", variant = "button" }) {
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleSend = async () => {
    try {
      setLoading(true);
      setDialogOpen(false);
      console.log("🔄 Starting to send schedule for student:", studentId);
      console.log("👤 Role:", role);

      const sendFunction =
        role === "instructor" ? instructorSendSchedule : adminSendSchedule;
      const response = await sendFunction(studentId, role);

      console.log("✅ Send schedule response:", response);

      // Check if the response indicates no events
      if (
        response &&
        ((response.message &&
          (response.message.includes("No upcoming events found") ||
            response.message.includes("No upcoming schedules found"))) ||
          (response.data &&
            response.data.message &&
            (response.data.message.includes("No upcoming events found") ||
              response.data.message.includes("No upcoming schedules found"))))
      ) {
        console.warn("⚠️ No upcoming schedules found for student");
        toast({
          title: "No Events Found",
          description: "Student has no upcoming schedules to send",
          variant: "destructive",
        });
      } else {
        const eventsCount = response?.events_count || 0;
        console.log(
          "✅ Schedule email sent successfully with",
          eventsCount,
          "events",
        );
        toast({
          title: "Schedule sent",
          description: `Email with .ics file sent to student${eventsCount > 0 ? ` (${eventsCount} event${eventsCount > 1 ? "s" : ""})` : ""}`,
        });
      }
    } catch (err) {
      console.error("❌ Failed to send schedule:", err);
      console.error("❌ Error details:", {
        message: err?.message,
        response: err?.response?.data,
        status: err?.response?.status,
      });

      // Extract detailed error message from response
      let errorMessage = "Failed to send schedule email";

      if (err?.response?.data) {
        const errorData = err.response.data;

        // Check for specific error fields
        if (errorData.email) {
          errorMessage = Array.isArray(errorData.email)
            ? errorData.email[0]
            : errorData.email;
        } else if (errorData.schedules) {
          errorMessage = Array.isArray(errorData.schedules)
            ? errorData.schedules[0]
            : errorData.schedules;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } else if (err?.message) {
        errorMessage = err.message;
      }

      console.error("❌ Final error message:", errorMessage);

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      console.log("🏁 Send schedule process completed");
    }
  };

  if (variant === "dropdown") {
    return (
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogTrigger asChild>
          <div
            className="flex items-center px-2 py-1.5 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground rounded-sm disabled:pointer-events-none disabled:opacity-50"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Calendar className="h-4 w-4 mr-2" />
                Send Schedule
              </>
            )}
          </div>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send Schedule</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to send the student's schedule? This will
              email them a calendar file (.ics) with their upcoming lesson
              times.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleSend} disabled={loading}>
              {loading ? "Sending..." : "Send Schedule"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  return (
    <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <AlertDialogTrigger asChild>
        <Button
          size="icon"
          disabled={loading}
          variant="outline"
          className="h-10 w-10 md:h-auto md:w-auto md:px-3 md:py-2"
          title="Send Student Schedule"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="hidden md:inline md:ml-2">Sending...</span>
            </>
          ) : (
            <>
              <Calendar className="h-4 w-4" />
              <span className="hidden md:inline md:ml-2">Send Schedule</span>
            </>
          )}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Send Schedule</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to send the student's schedule? This will
            email them a calendar file (.ics) with their upcoming lesson times.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleSend} disabled={loading}>
            {loading ? "Sending..." : "Send Schedule"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default SendScheduleButton;
