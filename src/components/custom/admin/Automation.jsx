import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import {
  getAutomationStatus,
  toggleAutomationStatus,
  processInstructorPayments,
} from "@/services/admin/authService";
import { Label } from "@/components/ui/label";
import { Settings } from "lucide-react";
const Automation = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Control sidebar open/close state
  const [automationEnabled, setAutomationEnabled] = useState(false); // Control switch state
  const [isProcessing, setIsProcessing] = useState(false); // Control processing state
  useEffect(() => {
    // Fetch automation status
    const fetchAutomationStatus = async () => {
      try {
        const automationStatus = await getAutomationStatus();
        // Check if automation exists and has a status property
        if (automationStatus?.automation?.status !== undefined) {
          setAutomationEnabled(automationStatus.automation.status == 1);
        } else {
          // Default to false if automation data is not available
          setAutomationEnabled(false);
        }
      } catch (error) {
        console.error("Failed to fetch automation status", error);
        // Default to false on error
        setAutomationEnabled(false);
      }
    };

    fetchAutomationStatus();
  }, []);

  const handleProcessInstructorPayments = async () => {
    try {
      setIsProcessing(true);
      await processInstructorPayments();
      setIsProcessing(false);
    } catch (error) {
      console.error("Failed to process instructor payments", error);
      setIsProcessing(false);
    }
  };

  // Toggle automation status when switch is toggled
  const handleToggleAutomation = async () => {
    try {
      setAutomationEnabled(!automationEnabled);
      await toggleAutomationStatus();
    } catch (error) {
      console.error("Failed to toggle automation status", error);
      // Revert the state change on error
      setAutomationEnabled(automationEnabled);
    }
  };

  return (
    <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
      <SheetTrigger asChild>
        <a
          href="#"
          className="flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary text-muted-foreground"
        >
          <Settings className="h-4 w-4" />
          Automation
        </a>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Manage Automation</SheetTitle>
          <SheetDescription>
            Use the switch below to enable or disable automation.
          </SheetDescription>
        </SheetHeader>

        {/* Radix Switch for Automation */}
        <div className="items-center py-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="airplane-mode"
              checked={automationEnabled}
              onCheckedChange={handleToggleAutomation}
            />
            <Label htmlFor="airplane-mode">Automation</Label>
          </div>
        </div>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Process payments for instructors based on their assigned students
            and payment type (hourly rate or percentage). This will calculate
            payments for all packages with duration (minutes/hours).
          </p>
          <Button
            onClick={handleProcessInstructorPayments}
            disabled={isProcessing}
          >
            {isProcessing ? "Processing..." : "Process Instructor Payments"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default Automation;
