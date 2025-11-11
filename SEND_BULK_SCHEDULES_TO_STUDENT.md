React MD

Goal

Add a Send Schedule button on Admin Students page and Instructor Students page. Clicking it calls the API and shows a toast on success.

Service


	// src/services/studentService.js
	import axios from "@/utils/axios";
	
	export function sendStudentScheduleAsIcs(studentId, role = "admin") {
	  const base =
	    role === "instructor" ? "/api/instructor" : "/api/admin";
	  return axios
	    .post(`${base}/students/${encodeURIComponent(studentId)}/send-schedule`)
	    .then((r) => rPlans and Pricing
Choose the perfect plan for your journey

￼
GROK CODE FAST 1 IS AVAILABLE FOR FREE FOR A LIMITED TIME!
FREE

$0

per user / month

￼Download
2 week Pro trial
25 prompt credits/month
Across leading models (OpenAI, Claude, Gemini, xAI, and more)

￼
All premium models
Optional zero data retention
Unlimited SWE-1
Unlimited Fast Tab
Unlimited Command
Previews
1 App Deploy / day
PRO

POPULAR

$15

per user / month

￼Select plan
Everything in Free, plus:

500 prompt credits/month
Across leading models (OpenAI, Claude, Gemini, xAI, and more)

￼
SWE-1 model
Currently available at a promotional rate of 0 credits per prompt.

Add-on credits at $10/250 credits
5 App Deploys.data);
	}

UI usage example

Admin Students row action


	import { sendStudentScheduleAsIcs } from "@/services/studentService";
	import { useState } from "react";
	import { Button } from "@/components/ui/button";
	import { toast } from "@/components/ui/use-toast";
	
	function SendScheduleButton({ studentId, role = "admin" }) {
	  const [loading, setLoading] = useState(false);
	
	  const handleSend = async () => {
	    try {
	      setLoading(true);
	      await sendStudentScheduleAsIcs(studentId, role);
	      toast({ title: "Schedule sent", description: "Email with .ics sent to student" });
	    } catch (err) {
	      const msg = err?.message || "Failed to send schedule";
	      toast({ title: "Error", description: msg, variant: "destructive" });
	    } finally {
	      setLoading(false);
	    }
	  };
	
	  return (
	    <Button size="sm" onClick={handleSend} disabled={loading}>
	      {loading ? "Sending..." : "Send Schedule"}
	    </Button>
	  );
	}

Place the button


- Admin Students list row action: render <SendScheduleButton studentId={student.id} role="admin" />

- Instructor Students list row action: render <SendScheduleButton studentId={student.id} role="instructor" />

Notes


- One ICS with multiple events is supported and is exactly what the backend generates. Most calendar apps will import the entire set at once.

- Only future events are included. The controller filters out past events by comparing start to now.

- If you want to include instructor on the email CC, update the mailable to add ->cc($instructorEmail) based on your student to instructor relationship.

- If a student has no mappings yet, the API returns a friendly message and the UI shows a non-error toast.

Optional enhancements


- Add a confirm modal before sending.

- Add a spinner and disable while sending.

- Show the count of events that will be included before sending by calling a dry-run endpoint if desired.