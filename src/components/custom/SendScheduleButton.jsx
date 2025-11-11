import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Calendar } from "lucide-react";
import { sendStudentScheduleAsIcs as adminSendSchedule } from "@/services/admin/studentService";
import { sendStudentScheduleAsIcs as instructorSendSchedule } from "@/services/instructor/studentService";

function SendScheduleButton({ studentId, role = "admin", variant = "button" }) {
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    // Add confirmation dialog
    if (
      !window.confirm("Are you sure you want to send the student's schedule?")
    ) {
      return;
    }

    try {
      setLoading(true);
      const sendFunction =
        role === "instructor" ? instructorSendSchedule : adminSendSchedule;
      const response = await sendFunction(studentId, role);

      // Check if the response indicates no events
      if (
        response &&
        ((response.message &&
          response.message.includes("No upcoming events found")) ||
          (response.data &&
            response.data.message &&
            response.data.message.includes("No upcoming events found")))
      ) {
        toast({
          title: "No Events Found",
          description: "Student has no upcoming events to send",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Schedule sent",
          description: "Email with .ics sent to student",
        });
      }
    } catch (err) {
      const msg = err?.message || "Failed to send schedule";
      toast({
        title: "Error",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (variant === "dropdown") {
    return (
      <div
        onClick={handleSend}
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
    );
  }

  return (
    <Button
      size="sm"
      onClick={handleSend}
      disabled={loading}
      variant="outline"
      className="gap-2"
      title="Send Schedule"
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Sending...
        </>
      ) : (
        <>
          <Calendar className="h-4 w-4" />
          Send Schedule
        </>
      )}
    </Button>
  );
}

export default SendScheduleButton;
