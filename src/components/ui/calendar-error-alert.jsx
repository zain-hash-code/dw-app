import React from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, ExternalLink, Users, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const CalendarErrorAlert = ({ error, onRetry, isInstructor = false }) => {
  // Check if this is a calendar not found error
  const isCalendarNotFound =
    error?.code === 404 ||
    error?.message?.includes("Not Found") ||
    error?.errors?.some((err) => err.reason === "notFound");

  if (!isCalendarNotFound) {
    // Generic error handling
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {error?.message ||
            "An unexpected error occurred while loading the calendar."}
        </AlertDescription>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="mt-2"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        )}
      </Alert>
    );
  }

  // Calendar not found error with helpful guidance
  return (
    <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription className="space-y-3">
        <div>
          <strong>Calendar Not Found</strong>
          <p className="mt-1 text-sm">
            The calendar assigned to your account doesn't exist in the current
            connected Google account.
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-medium">Possible causes:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>
              The calendar was created in a different Google account than the
              one currently connected
            </li>
            <li>
              The calendar was deleted or moved to a different Google account
            </li>
            <li>The calendar ID in your profile is incorrect or outdated</li>
            <li>You don't have permission to access this calendar</li>
          </ul>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-medium">How to fix this:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            {isInstructor ? (
              <>
                <li>Contact your administrator to reassign a valid calendar</li>
                <li>
                  Make sure the calendar exists in the admin's connected Google
                  account
                </li>
                <li>
                  Verify the calendar is shared with the correct permissions
                </li>
              </>
            ) : (
              <>
                <li>
                  Check that the calendar exists in your connected Google
                  account
                </li>
                <li>
                  Go to Google Calendar and verify the calendar is still
                  available
                </li>
                <li>
                  Update the calendar assignment in the instructor's profile
                </li>
                <li>
                  Make sure you're connected to the correct Google account
                </li>
              </>
            )}
          </ul>
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open("https://calendar.google.com", "_blank")}
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            Open Google Calendar
          </Button>
        </div>

        {isInstructor && (
          <div className="mt-3 p-3 bg-muted rounded-md">
            <div className="flex items-start gap-2">
              <Users className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div className="text-sm">
                <p className="font-medium">Need help?</p>
                <p className="text-muted-foreground">
                  Contact your administrator to resolve this calendar access
                  issue.
                </p>
              </div>
            </div>
          </div>
        )}
      </AlertDescription>
    </Alert>
  );
};

export default CalendarErrorAlert;

