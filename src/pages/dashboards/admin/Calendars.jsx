import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGoogleCalendar } from "@/hooks/useGoogleCalendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Calendar,
  RefreshCw,
  ExternalLink,
  Eye,
  Edit,
  Trash2,
  Download,
  LogOut,
  AlertTriangle,
  Lock,
} from "lucide-react";
import { EventsProvider } from "@/context/events-context";
import { useMediaQuery } from "@/hooks/use-media-query";
import { exportCalendarIcs } from "@/services/admin/googleService";

import Topbar from "@/components/custom/admin/Topbar";
import Sidebar from "@/components/custom/admin/Sidebar";
import { CalendarEditForm } from "@/components/custom/admin/calendar-edit-form";
import { CalendarAddForm } from "@/components/custom/admin/calendar-add-form";
export default function Calendars() {
  const navigate = useNavigate();
  const {
    connectToGoogle,
    disconnectGoogleAccount,
    checkTokenStatus,
    fetchCalendars,
    editCalendar,
    removeCalendar,
    loading,
    error,
  } = useGoogleCalendar();

  const [calendars, setCalendars] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [switchAccountDialogOpen, setSwitchAccountDialogOpen] = useState(false);
  const [editingCalendar, setEditingCalendar] = useState(null);
  const [deletingCalendar, setDeletingCalendar] = useState(null);
  const [editForm, setEditForm] = useState({
    summary: "",
    description: "",
    timeZone: "",
    instructor_id: "",
  });
  const isMobile = useMediaQuery("(max-width: 768px)");

  useEffect(() => {
    async function init() {
      try {
        const status = await checkTokenStatus(); // now calls /api/admin/google/token-status
        setIsConnected(Boolean(status.connected));

        if (status.connected) {
          const cals = await fetchCalendars();
          setCalendars(cals.items || []);
        }
      } catch (err) {
        console.error("Failed to initialize Google Calendar:", err);
        setIsConnected(false);
      }
    }
    init();
  }, [checkTokenStatus, fetchCalendars]);

  const handleViewCalendar = (calendarId) => {
    navigate(`/admin/calendar/${calendarId}`);
  };

  const handleEditCalendar = (calendar) => {
    setEditingCalendar(calendar);

    // Extract instructor_id from assigned_instructor data
    const instructorId = calendar.assigned_instructor?.instructor_id || "";

    setEditForm({
      summary: calendar.summary || "",
      description: calendar.description || "",
      timeZone: calendar.timeZone || "",
      instructor_id: instructorId,
    });
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    try {
      await editCalendar(editingCalendar.id, editForm);
      setEditDialogOpen(false);
      setEditingCalendar(null);
      setEditForm({
        summary: "",
        description: "",
        timeZone: "",
        instructor_id: "",
      });

      // Refresh calendars list
      const cals = await fetchCalendars();
      setCalendars(cals.items || []);
    } catch (err) {
      console.error("Failed to edit calendar:", err);
    }
  };

  const handleDeleteCalendar = (calendar) => {
    setDeletingCalendar(calendar);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await removeCalendar(deletingCalendar.id);
      setDeleteDialogOpen(false);
      setDeletingCalendar(null);

      // Refresh calendars list
      const cals = await fetchCalendars();
      setCalendars(cals.items || []);
    } catch (err) {
      console.error("Failed to delete calendar:", err);
    }
  };

  const handleExportCalendar = (calendar) => {
    try {
      // Export current month by default
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
        23,
        59,
        59
      );

      exportCalendarIcs(calendar.id, {
        timeMin: startOfMonth.toISOString(),
        timeMax: endOfMonth.toISOString(),
      });
    } catch (err) {
      console.error("Failed to export calendar:", err);
    }
  };

  const handleCalendarCreated = async () => {
    // Refresh calendars list
    try {
      const cals = await fetchCalendars();
      setCalendars(cals.items || []);
    } catch (err) {
      console.error("Failed to refresh calendars:", err);
    }
  };

  const handleSwitchAccount = async () => {
    try {
      await disconnectGoogleAccount();
      setSwitchAccountDialogOpen(false);
      setIsConnected(false);
      setCalendars([]);
      // Redirect to Google OAuth for new account
      connectToGoogle();
    } catch (err) {
      console.error("Failed to switch Google account:", err);
    }
  };

  if (!isConnected) {
    return (
      <EventsProvider>
        <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
          <Sidebar />
          <div className="flex flex-col">
            <Topbar />
            <main
              className={`flex flex-1 flex-col bg-muted/40 gap-4 ${
                isMobile ? "p-3" : "p-4 lg:gap-6 lg:p-6"
              }`}
            >
              <div className="w-full">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Google Calendar Integration
                    </CardTitle>
                    <CardDescription>
                      Connect your Google Calendar to manage driving lessons and
                      appointments
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Alert>
                      <AlertDescription>
                        You need to connect your Google Calendar account to use
                        this feature.
                      </AlertDescription>
                    </Alert>
                    <Button
                      onClick={connectToGoogle}
                      className="mt-4"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Connect Google Calendar
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </main>
          </div>
        </div>

        {/* Edit Calendar Dialog */}
        <CalendarEditForm
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          calendar={editingCalendar}
          editForm={editForm}
          setEditForm={setEditForm}
          onSave={handleSaveEdit}
          loading={loading}
        />

        {/* Delete Calendar Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the
                calendar &quot;{deletingCalendar?.summary}&quot; and all its
                events.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {loading ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete Calendar"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Switch Account Warning Dialog */}
        <AlertDialog
          open={switchAccountDialogOpen}
          onOpenChange={setSwitchAccountDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Switch Google Account
              </AlertDialogTitle>
              <AlertDialogDescription className="space-y-3">
                <p>
                  You are about to disconnect your current Google Calendar
                  account and connect a different one.
                </p>
                <div className="bg-amber-50 border border-amber-200 rounded-md p-3">
                  <p className="text-sm font-medium text-amber-800 mb-2">
                    ⚠️ Important Warning:
                  </p>
                  <ul className="text-sm text-amber-700 space-y-1 list-disc list-inside">
                    <li>
                      This action will break calendar integration for all
                      instructors currently using the Drive Well Driving School
                      Dashboard
                    </li>
                    <li>
                      Instructors will lose access to their scheduled lessons
                      and appointments
                    </li>
                    <li>
                      All existing calendar events and bookings may become
                      inaccessible
                    </li>
                    <li>
                      You will need to reconfigure calendar permissions for all
                      instructors
                    </li>
                  </ul>
                </div>
                <p className="text-sm text-muted-foreground">
                  Are you sure you want to proceed? Consider coordinating with
                  your team before making this change.
                </p>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleSwitchAccount}
                className="bg-amber-600 text-white hover:bg-amber-700"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Switching...
                  </>
                ) : (
                  "Yes, Switch Account"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </EventsProvider>
    );
  }

  return (
    <EventsProvider>
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main
            className={`flex flex-1 flex-col bg-muted/40 gap-4 ${
              isMobile ? "p-3" : "p-4 lg:gap-6 lg:p-6"
            }`}
          >
            <div className="w-full">
              {/* Google Calendar List View */}
              <Card className="xl:col-span-2">
                <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="grid gap-2 flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Google Calendar
                    </CardTitle>
                    <CardDescription>
                      Manage your Google Calendar integration and events
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-3 sm:ml-auto w-full sm:w-auto mt-3 sm:mt-0">
                    <Badge
                      variant="outline"
                      className="flex items-center gap-1"
                    >
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      Connected
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSwitchAccountDialogOpen(true)}
                      disabled={loading}
                      className="flex items-center gap-2"
                    >
                      <LogOut className="h-4 w-4" />
                      <span className="hidden xs:inline">Switch Account</span>
                      <span className="inline xs:hidden">Switch</span>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {error && (
                    <Alert variant="destructive" className="mb-6">
                      <AlertDescription>
                        {error.message ||
                          "An error occurred while fetching data"}
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Calendars Section */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Your Calendars</h3>
                      <CalendarAddForm
                        onCalendarCreated={handleCalendarCreated}
                      />
                    </div>

                    {loading ? (
                      <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                          <Skeleton key={i} className="h-10 w-full" />
                        ))}
                      </div>
                    ) : isMobile ? (
                      // Mobile Card Layout
                      <div className="space-y-4">
                        {calendars.map((cal) => (
                          <Card key={cal.id} className="p-4">
                            <div className="space-y-3">
                              <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-semibold text-sm truncate">
                                    {cal.summary}
                                  </h4>
                                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                    {cal.description || "No description"}
                                  </p>
                                </div>
                                <Badge
                                  variant="secondary"
                                  className="ml-2 flex-shrink-0"
                                >
                                  {cal.accessRole}
                                </Badge>
                              </div>

                              <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>{cal.timeZone || "No timezone"}</span>
                                <span>
                                  {cal.primary ? "Primary" : "Secondary"}
                                </span>
                              </div>

                              <div className="flex gap-2 pt-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleViewCalendar(cal.id)}
                                  disabled={loading}
                                  className="flex-1"
                                >
                                  <Eye className="h-3 w-3 mr-1" />
                                  View Calendar
                                </Button>
                              </div>
                              <div className="flex gap-2 pt-2">
                                {cal.accessRole === "owner" ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEditCalendar(cal)}
                                    disabled={loading}
                                    className="flex-1"
                                  >
                                    <Edit className="h-3 w-3 mr-1" />
                                    Edit
                                  </Button>
                                ) : (
                                  <div className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-xs text-muted-foreground bg-muted/50 rounded-md">
                                    <Lock className="h-3 w-3" />
                                    Read-only
                                  </div>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleExportCalendar(cal)}
                                  disabled={loading}
                                  className="flex-1"
                                >
                                  <Download className="h-3 w-3 mr-1" />
                                  Export
                                </Button>
                              </div>
                              <div className="flex gap-2 pt-2">
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleDeleteCalendar(cal)}
                                  disabled={loading}
                                  className="flex-1"
                                >
                                  <Trash2 className="h-3 w-3 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </Card>
                        ))}
                        {calendars.length === 0 && (
                          <div className="text-center py-8 text-muted-foreground">
                            <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                            <p>No calendars found</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      // Desktop Table Layout
                      <div className="overflow-x-auto border rounded-md">
                        <table className="min-w-full text-sm">
                          <thead className="bg-muted/50">
                            <tr>
                              <th className="text-left p-3">Summary</th>
                              <th className="text-left p-3">Description</th>
                              <th className="text-left p-3">Time Zone</th>
                              <th className="text-left p-3">Access</th>
                              <th className="text-left p-3">Primary</th>
                              <th className="text-left p-3">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {calendars.map((cal) => (
                              <tr key={cal.id} className="border-t">
                                <td className="p-3">{cal.summary}</td>
                                <td className="p-3 max-w-[320px] truncate">
                                  {cal.description || "—"}
                                </td>
                                <td className="p-3">{cal.timeZone || "—"}</td>
                                <td className="p-3">
                                  <Badge variant="secondary">
                                    {cal.accessRole}
                                  </Badge>
                                </td>
                                <td className="p-3">
                                  {cal.primary ? "Yes" : "No"}
                                </td>
                                <td className="p-3">
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleViewCalendar(cal.id)}
                                      disabled={loading}
                                    >
                                      View Calendar
                                    </Button>

                                    {cal.accessRole === "owner" ? (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleEditCalendar(cal)}
                                        disabled={loading}
                                      >
                                        <Edit className="h-3 w-3 mr-1" />
                                        Edit
                                      </Button>
                                    ) : (
                                      <div className="flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground bg-muted/50 rounded">
                                        <Lock className="h-3 w-3" />
                                        Read-only
                                      </div>
                                    )}
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleExportCalendar(cal)}
                                      disabled={loading}
                                    >
                                      <Download className="h-3 w-3 mr-1" />
                                      Export
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleDeleteCalendar(cal)}
                                      disabled={loading}
                                    >
                                      <Trash2 className="h-3 w-3 mr-1" />
                                      Delete
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                            {calendars.length === 0 && (
                              <tr>
                                <td
                                  colSpan={6}
                                  className="p-6 text-center text-muted-foreground"
                                >
                                  No calendars found
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>

      {/* Edit Calendar Dialog */}
      <CalendarEditForm
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        calendar={editingCalendar}
        editForm={editForm}
        setEditForm={setEditForm}
        onSave={handleSaveEdit}
        loading={loading}
      />

      {/* Delete Calendar Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              calendar &quot;{deletingCalendar?.summary}&quot; and all its
              events.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {loading ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Calendar"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Switch Account Warning Dialog */}
      <AlertDialog
        open={switchAccountDialogOpen}
        onOpenChange={setSwitchAccountDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Switch Google Account
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p>
                You are about to disconnect your current Google Calendar account
                and connect a different one.
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-md p-3">
                <p className="text-sm font-medium text-amber-800 mb-2">
                  ⚠️ Important Warning:
                </p>
                <ul className="text-sm text-amber-700 space-y-1 list-disc list-inside">
                  <li>
                    This action will break calendar integration for all
                    instructors currently using the Drive Well Driving School
                    Dashboard
                  </li>
                  <li>
                    Instructors will lose access to their scheduled lessons and
                    appointments
                  </li>
                  <li>
                    All existing calendar events and bookings may become
                    inaccessible
                  </li>
                  <li>
                    You will need to reconfigure calendar permissions for all
                    instructors
                  </li>
                </ul>
              </div>
              <p className="text-sm text-muted-foreground">
                Are you sure you want to proceed? Consider coordinating with
                your team before making this change.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSwitchAccount}
              className="bg-amber-600 text-white hover:bg-amber-700"
              disabled={loading}
            >
              {loading ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Switching...
                </>
              ) : (
                "Yes, Switch Account"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </EventsProvider>
  );
}
