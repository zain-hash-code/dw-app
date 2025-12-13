import { useEffect, useState, useCallback, useRef } from "react";
import Topbar from "@/components/custom/instructor/Topbar";
import Sidebar from "@/components/custom/instructor/Sidebar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Plus,
  Mail,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  User,
  ChevronLeft,
  ChevronRight,
  Edit,
  Trash2,
  X,
} from "lucide-react";
import { Calendar as BigCalendar, momentLocalizer } from "react-big-calendar";
import { DayPicker } from "react-day-picker";
import moment from "moment";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addWeeks, subWeeks, addMonths, subMonths, addDays, subDays, isSameDay, isToday, isSameMonth, startOfDay, endOfDay } from "date-fns";
import { enUS } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "react-day-picker/dist/style.css";
import {
  fetchCalendarEvents,
  sendScheduleEmail,
  updateSession,
  deleteSchedule,
  deleteSession,
} from "@/services/instructor/calendarService";
import { fetchStudents } from "@/services/instructor/studentService";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Setup localizer with moment
const localizer = momentLocalizer(moment);

// Custom styles for React Big Calendar
const calendarStyles = `
  .rbc-calendar {
    font-family: inherit;
    min-height: 750px;
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
    box-sizing: border-box;
  }
  
  .rbc-month-view {
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
    box-sizing: border-box;
  }
  
  .rbc-month-row {
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
    box-sizing: border-box;
  }
  
  .rbc-row {
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
    box-sizing: border-box;
  }
  
  .rbc-row-content {
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
    box-sizing: border-box;
  }
  
  .rbc-row-segment {
    box-sizing: border-box;
  }
  
  .rbc-header {
    padding: 0.75rem;
    font-weight: 600;
    border-bottom: 1px solid hsl(var(--border));
    box-sizing: border-box;
  }
  
  .rbc-today {
    background-color: hsl(var(--accent) / 0.3) !important;
  }
  
  .rbc-off-range-bg {
    background-color: hsl(var(--muted) / 0.3);
  }
  
  .rbc-event {
    cursor: pointer;
    padding: 0.25rem 0.5rem;
    border-radius: 0.25rem;
    border: none !important;
    font-size: 0.875rem;
  }
  
  .rbc-event:hover {
    opacity: 0.9;
  }
  
  .rbc-event-content {
    font-weight: 500;
  }
  
  .rbc-time-slot {
    border-top: 1px solid hsl(var(--border));
  }
  
  .rbc-time-header-content {
    border-left: 1px solid hsl(var(--border));
  }
  
  .rbc-day-slot .rbc-time-slot {
    border-top: 1px solid hsl(var(--border) / 0.5);
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .rbc-day-slot .rbc-time-slot:hover,
  .rbc-day-slot .rbc-time-slot:active {
    background-color: hsl(var(--primary) / 0.1);
    transition: background-color 0.2s;
  }
  
  .rbc-time-slot.rbc-time-slot:hover,
  .rbc-time-slot.rbc-time-slot:active {
    background-color: hsl(var(--primary) / 0.1);
  }
  
  /* Mobile touch support */
  @media (hover: none) and (pointer: coarse) {
    .rbc-day-slot .rbc-time-slot {
      cursor: pointer;
      -webkit-user-select: none;
      user-select: none;
    }
    
    .rbc-day-slot .rbc-time-slot:active {
      background-color: hsl(var(--primary) / 0.2);
    }
  }
  
  /* Highlight for today */
  .rbc-today {
    background-color: hsl(var(--accent) / 0.3) !important;
  }
  
  .rbc-header.rbc-today {
    background-color: hsl(var(--accent) / 0.2) !important;
  }
  
  /* Day view specific styles */
  .rbc-time-view {
    border: 1px solid hsl(var(--border));
  }
  
  .rbc-time-content {
    border-top: 1px solid hsl(var(--border));
    overflow-y: auto !important;
  }
  
  .rbc-time-header {
    border-bottom: 1px solid hsl(var(--border));
  }
  
  .rbc-time-header-content {
    border-left: 1px solid hsl(var(--border));
  }
  
  /* Ensure day view displays properly */
  .rbc-time-view .rbc-day-slot {
    width: 100%;
  }
  
  .rbc-time-view .rbc-time-column {
    min-width: 80px;
  }
  
  /* Make calendar fill container */
  .calendar-container {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  
  .calendar-container .rbc-calendar {
    flex: 1;
    height: auto !important; 
  }
  
  /* Mobile responsive */
  @media (max-width: 768px) {
    .rbc-calendar {
      min-height: 600px;
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: hidden !important;
      box-sizing: border-box !important;
    }
    
    .rbc-month-view {
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: hidden !important;
      box-sizing: border-box !important;
    }
    
    .rbc-month-row {
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: hidden !important;
      box-sizing: border-box !important;
    }
    
    .rbc-row {
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: hidden !important;
      box-sizing: border-box !important;
      display: flex !important;
      flex-wrap: nowrap !important;
    }
    
    .rbc-row-content {
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: hidden !important;
      box-sizing: border-box !important;
    }
    
    .rbc-row-segment {
      width: 100% !important;
      box-sizing: border-box !important;
    }
    
    .rbc-header {
      padding: 0.5rem;
      font-size: 0.75rem;
      min-width: 0 !important;
      flex: 1 !important;
      box-sizing: border-box !important;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    
    .rbc-date-cell {
      padding: 0.25rem;
      font-size: 0.75rem;
      box-sizing: border-box !important;
    }
    
    .rbc-day-bg {
      box-sizing: border-box !important;
    }
    
    .rbc-event {
      font-size: 0.75rem;
      padding: 0.125rem 0.25rem;
    }
    
    .rbc-toolbar {
      flex-direction: column;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }
    
    .rbc-toolbar button {
      padding: 0.375rem 0.75rem;
      font-size: 0.75rem;
    }
    
    .rbc-time-view {
      height: auto !important;
      width: 100%;
      overflow-x: hidden;
    }

    .rbc-time-content {
      height: auto !important;
      width: 100%;
      overflow-x: hidden;
    }
    
    /* Prevent horizontal scroll */
    .calendar-container {
      width: 100%;
      overflow-x: hidden;
    }
    
    .calendar-container .rbc-calendar {
      width: 100%;
      max-width: 100%;
    }
  }

  /* Selected slot styling */
  .rbc-time-slot.selected-slot {
    background-color: hsl(var(--primary) / 0.2) !important;
    border: 2px solid hsl(var(--primary)) !important;
    position: relative;
  }
  
  .rbc-time-slot.selected-slot:hover {
    background-color: hsl(var(--primary) / 0.3) !important;
  }

  /* Delete button only for the first slot of each selected range */
  .rbc-time-slot.selected-slot-first::after {
    content: '×';
    position: absolute;
    top: 2px;
    right: 2px;
    width: 18px;
    height: 18px;
    background: hsl(var(--destructive));
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: bold;
    line-height: 1;
    cursor: pointer;
    opacity: 0.9;
    transition: all 0.2s;
    z-index: 10;
  }

  .rbc-time-slot.selected-slot-first:hover::after {
    opacity: 1;
    transform: scale(1.1);
    background: hsl(var(--destructive) / 0.9);
  }
`;

const Calendar = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [currentView, setCurrentView] = useState("day");
  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth < 1280);
  const [monthEvents, setMonthEvents] = useState([]); // Store events for the entire month
  
  // New scheduling functionality state
  const [schedulingMode, setSchedulingMode] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [students, setStudents] = useState([]);
  
  // Time picker dialog state
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [pendingSlot, setPendingSlot] = useState(null);
  const [customStartTime, setCustomStartTime] = useState("");
  const [customEndTime, setCustomEndTime] = useState("");

  // Track loading state
  const loadingRef = useRef(false);
  const isInitialMount = useRef(true);
  
  // Track long press for mobile slot selection
  const longPressTimerRef = useRef(null);
  const longPressStartRef = useRef(null);

  // Handle window resize and initial view setup
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsSmallScreen(window.innerWidth < 1280);
      // Force day view on screens below 1280px (includes iPad Pro, iPad, and mobile)
      if (window.innerWidth < 1280 && currentView === "month") {
        setCurrentView("day");
      }
    };

    // Check initial screen size on mount
    if (window.innerWidth < 1280 && currentView === "month") {
      setCurrentView("day");
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [currentView]);







  // Calculate date range based on current view
  const getDateRange = useCallback((date, view) => {
    let start, end;

    console.log("📆 Calculating date range for:", date, "view:", view);

    switch (view) {
      case "month":
        start = startOfMonth(date);
        end = endOfMonth(date);
        break;
      case "day":
        start = subDays(startOfDay(date), 1);
        end = addDays(endOfDay(date), 1);
        break;
      default:
        start = startOfMonth(date);
        end = endOfMonth(date);
    }

    const result = {
      start: format(start, "yyyy-MM-dd"),
      end: format(end, "yyyy-MM-dd"),
    };
    
    console.log("📆 Date range result:", result);
    return result;
  }, []);

  // Load calendar events
  const loadCalendarEvents = async (date, view) => {
    if (loadingRef.current) {
      console.log("⏳ Already loading, skipping...");
      return;
    }

    const { start, end } = getDateRange(date, view);
    
    console.log("🔍 Fetching events from", start, "to", end, "for date:", date);

    try {
      loadingRef.current = true;
      setLoading(true);

      const data = await fetchCalendarEvents({
        start_date: start,
        end_date: end,
        source: "all",
      });

      if (!data || !data.events) {
        console.log("📭 No events found");
        setEvents([]);
        loadingRef.current = false;
        setLoading(false);
        return;
      }

      console.log("📥 Received", data.events.length, "events from API");

      // Transform events for React Big Calendar
      // IMPORTANT: Filter out events that don't belong to the current day in day view
      const transformedEvents = data.events
        .map((event) => {
          const eventStart = moment(event.start).toDate();
          const eventEnd = moment(event.end).toDate();
          
          // For day view, only show events that start on the current day
          if (view === "day") {
            const currentDayStart = startOfDay(date);
            const currentDayEnd = endOfDay(date);
            
            console.log("🔍 Checking event:", event.title, "starts:", eventStart, "current day:", currentDayStart, "to", currentDayEnd);
            
            // Skip events that don't start on the current day
            if (eventStart < currentDayStart || eventStart > currentDayEnd) {
              console.log("⏭️ Skipping event (outside current day):", event.title);
              return null;
            }
            
            // If event ends after 11:59 PM, cap it at 11:59 PM
            if (eventEnd > currentDayEnd) {
              return {
                id: event.id,
                title: event.title,
                start: eventStart,
                end: currentDayEnd, // Cap at 11:59:59 PM
                allDay: false,
                resource: {
                  ...event.extended_props,
                  student_name: event.student_name,
                  instructor_name: event.instructor_name,
                  location: event.location,
                  status: event.status,
                  notes: event.notes,
                  type: event.type,
                  url: event.url,
                  schedule_id: event.extended_props?.schedule_id,
                  schedule_type: event.extended_props?.schedule_type,
                  color: event.color,
                },
              };
            }
          }
          
          return {
            id: event.id,
            title: event.title,
            start: eventStart,
            end: eventEnd,
            allDay: false,
            resource: {
              ...event.extended_props,
              student_name: event.student_name,
              instructor_name: event.instructor_name,
              location: event.location,
              status: event.status,
              notes: event.notes,
              type: event.type,
              url: event.url,
              schedule_id: event.extended_props?.schedule_id,
              schedule_type: event.extended_props?.schedule_type,
              color: event.color,
            },
          };
        })
        .filter(event => event !== null); // Remove filtered out events

      console.log("✅ Displaying", transformedEvents.length, "events on calendar for date:", date);
      setEvents(transformedEvents);
    } catch (error) {
      console.error("❌ Error loading calendar events:", error);
      toast({
        title: "Error",
        description: error.response?.data?.detail || error.message || "Failed to load calendar events",
        variant: "destructive",
      });
      setEvents([]);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  };

  // Handle URL parameters on mount
  useEffect(() => {
    const returnDate = searchParams.get("returnDate");
    const returnView = searchParams.get("returnView");
    const shouldReload = searchParams.get("reload");
    
    console.log("🔗 URL Parameters:", { returnDate, returnView, shouldReload });
    
    let dateToLoad = currentDate;
    let viewToLoad = currentView;
    
    // If returnDate and returnView are provided, set them
    if (returnDate) {
      const parsedDate = new Date(returnDate);
      console.log("📅 Parsing return date:", returnDate, "=>", parsedDate);
      if (!isNaN(parsedDate.getTime())) {
        dateToLoad = parsedDate;
        setCurrentDate(parsedDate);
      }
    }
    
    if (returnView) {
      console.log("👁️ Setting return view:", returnView);
      viewToLoad = returnView;
      setCurrentView(returnView);
    }
    
    // Clear URL parameters after reading them
    if (returnDate || returnView || shouldReload) {
      console.log("🧹 Clearing URL parameters");
      setSearchParams({});
      
      // Force reload events with the correct date/view immediately
      console.log("🔄 Force reloading events with date:", dateToLoad, "view:", viewToLoad);
      
      // Clear the loading ref to allow immediate reload
      loadingRef.current = false;
      
      // Call loadCalendarEvents directly with the parsed values
      setTimeout(() => {
        loadCalendarEvents(dateToLoad, viewToLoad);
      }, 100);
    }
  }, [searchParams]);

  // Load events when date or view changes (but not on initial mount if URL params exist)
  useEffect(() => {
    // Skip if URL params exist (they will handle the loading)
    if (searchParams.get("returnDate") || searchParams.get("returnView") || searchParams.get("reload")) {
      console.log("⏭️ Skipping normal load, URL params will handle it");
      return;
    }
    
    console.log("📅 Loading events for date:", currentDate, "view:", currentView);
    loadCalendarEvents(currentDate, currentView);
  }, [currentDate, currentView, searchParams]);

  // Load month events for the month picker on small screens
  useEffect(() => {
    if (isSmallScreen) {
      const loadMonthEvents = async () => {
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(currentDate);
        
        try {
          const data = await fetchCalendarEvents({
            start_date: format(monthStart, "yyyy-MM-dd"),
            end_date: format(monthEnd, "yyyy-MM-dd"),
            source: "all",
          });

          if (data && data.events) {
            setMonthEvents(data.events);
          } else {
            setMonthEvents([]);
          }
        } catch (error) {
          console.error("Error loading month events:", error);
          setMonthEvents([]);
        }
      };

      loadMonthEvents();
    }
  }, [currentDate, isSmallScreen]);

  // Handle event click
  const handleSelectEvent = (event) => {
    setSelectedEvent({
      id: event.id,
      title: event.title,
      start: event.start,
      end: event.end,
      ...event.resource,
    });
    setDialogOpen(true);
  };

  


// Handle slot selection (clicking on empty time slot or date)
const handleSelectSlot = (slotInfo) => {
  // If in scheduling mode, use the new slot click handler
  if (schedulingMode) {
    return handleSlotClick(slotInfo);
  }
  const { start, end, action, box } = slotInfo;
  
  console.log("🖱️ Slot selected:", { 
    start, 
    end, 
    action, 
    box, 
    currentView
  });

  // Ignore if action is 'click' but box is undefined (indicates a drag/scroll event)
  if (action === 'click' && !box) {
    console.log("⏭️ Ignoring selection - invalid click event");
    return;
  }

  // Ignore drag selection in month view
  if (currentView === 'month' && action === 'select') {
    console.log("⏭️ Ignoring drag selection in month view");
    return;
  }

  const startDate = new Date(start);
  const endDate = new Date(end);

  // Check if this is a time slot selection (has specific hours/minutes) vs a date selection (midnight to midnight)
  const hasSpecificTime =
    startDate.getHours() !== 0 ||
    startDate.getMinutes() !== 0 ||
    endDate.getHours() !== 0 ||
    endDate.getMinutes() !== 0;

  console.log("⏰ Time check:", {
    hasSpecificTime,
    startHours: startDate.getHours(),
    startMinutes: startDate.getMinutes(),
    endHours: endDate.getHours(),
    endMinutes: endDate.getMinutes(),
  });

  // Handle month view date selection (desktop only - mobile is disabled)
  if (currentView === "month" && !hasSpecificTime) {
    console.log("📅 Month view date click detected, switching to day view for:", startDate);
    setCurrentDate(new Date(start));
    setCurrentView("day");
    return;
  }

  // For day view (or month view with time selection), handle time slot selection for creating schedules
  console.log("🕐 Processing time slot selection for schedule creation");

  // Check if the slot is occupied by any event
  const isOccupied = events.some((event) => {
    const eventStart = new Date(event.start);
    const eventEnd = new Date(event.end);
    const slotStart = new Date(start);
    const slotEnd = new Date(end);

    // Check for overlap
    return (
      (slotStart >= eventStart && slotStart < eventEnd) ||
      (slotEnd > eventStart && slotEnd <= eventEnd) ||
      (slotStart <= eventStart && slotEnd >= eventEnd)
    );
  });

  // If slot is occupied, show a toast and don't navigate
  if (isOccupied) {
    console.log("⚠️ Time slot is occupied");
    toast({
      title: "Time Slot Occupied",
      description: "This time slot is already booked. Please select a free slot.",
      variant: "destructive",
    });
    return;
  }

  // Calculate end time as 1 hour after start time
  const startTime = new Date(start);
  const endTime = new Date(startTime);
  endTime.setHours(endTime.getHours() + 1);

  // Format times for URL parameters
  const startTimeStr = format(startTime, "yyyy-MM-dd'T'HH:mm");
  const endTimeStr = format(endTime, "yyyy-MM-dd'T'HH:mm");

  // Pass current date and view for return navigation
  const returnDate = format(currentDate, "yyyy-MM-dd");
  const returnView = currentView;

  console.log("✅ Navigating to create schedule with:", {
    startTimeStr,
    endTimeStr,
    returnDate,
    returnView,
  });

  // Navigate to create schedule page with pre-filled times and return parameters
  navigate(
    `/instructor/calendar/create?start=${encodeURIComponent(
      startTimeStr
    )}&end=${encodeURIComponent(endTimeStr)}&returnDate=${returnDate}&returnView=${returnView}`
  );
};





  // Handle navigation
  const handleNavigate = (action) => {
    // Handle Date objects from React Big Calendar internal navigation
    if (action instanceof Date) {
      setCurrentDate(action);
      return;
    }

    let newDate = currentDate;

    // Handle action strings from custom toolbar buttons
    switch (action) {
      case "PREV":
        if (currentView === "month") {
          newDate = subMonths(currentDate, 1);
        } else if (currentView === "day") {
          newDate = subDays(currentDate, 1);
        }
        break;
      case "NEXT":
        if (currentView === "month") {
          newDate = addMonths(currentDate, 1);
        } else if (currentView === "day") {
          newDate = addDays(currentDate, 1);
        }
        break;
      case "TODAY":
        newDate = new Date();
        break;
      default:
        console.warn("Unknown navigation action:", action);
        break;
    }

    setCurrentDate(newDate);
  };

  // Handle view change
  const handleViewChange = (view) => {
    setCurrentView(view);
  };

  // Custom event style
  const eventStyleGetter = (event) => {
    const color = event.resource?.color || "#3b82f6";
    return {
      style: {
        backgroundColor: color,
        borderColor: color,
        color: "#fff",
        borderRadius: "0.25rem",
      },
    };
  };

  // Custom day prop getter for today styling
  const dayPropGetter = (date) => {
    if (isToday(date)) {
      return {
        className: "rbc-today",
      };
    }
    return {};
  };

  // Custom slot prop getter for selected slots styling
  const slotPropGetter = (date) => {
    if (!schedulingMode || selectedSlots.length === 0) return {};
    
    const slotTime = date.getTime();
    
    // Check each selected slot to see if this calendar slot should be highlighted
    for (let i = 0; i < selectedSlots.length; i++) {
      const slot = selectedSlots[i];
      const slotStart = new Date(slot.start).getTime();
      const slotEnd = new Date(slot.end).getTime();
      
      // Use 60-minute calendar slot duration (configured with step={60} and timeslots={1})
      const calendarSlotEnd = slotTime + (60 * 60 * 1000);
      
      // Check if there's any overlap between this calendar slot and the selected time range
      // Fixed: Use proper overlap detection that works for any time difference
      const hasOverlap = (slotTime < slotEnd && calendarSlotEnd > slotStart);
      
      if (hasOverlap) {
        // This calendar slot overlaps with the selected time range
        
        // Determine if this should show the delete button
        // Show delete button on the calendar slot that best represents the start time
        let shouldShowDeleteButton = false;
        
        // Find the calendar slot that contains the start time or is closest to it
        const containsStart = (slotTime <= slotStart && calendarSlotEnd > slotStart);
        
        if (containsStart) {
          // This slot contains the start time, it should show the delete button
          shouldShowDeleteButton = true;
        } else {
          // Check if this is the closest slot to the start time among overlapping slots
          let isClosestToStart = true;
          
          // Check all possible 60-minute calendar slots to find the one closest to start time
          const dayStart = new Date(slotStart);
          dayStart.setHours(0, 0, 0, 0);
          
          for (let checkTime = dayStart.getTime(); checkTime < dayStart.getTime() + (24 * 60 * 60 * 1000); checkTime += (60 * 60 * 1000)) {
            if (checkTime === slotTime) continue; // Skip current slot
            
            const checkEnd = checkTime + (60 * 60 * 1000);
            const checkOverlap = (checkTime < slotEnd && checkEnd > slotStart);
            
            if (checkOverlap) {
              // This slot also overlaps, check if it's closer to start time
              const currentDistance = Math.abs(slotTime - slotStart);
              const checkDistance = Math.abs(checkTime - slotStart);
              
              if (checkDistance < currentDistance) {
                isClosestToStart = false;
                break;
              }
              
              // If distances are equal, prefer the slot that contains the start time
              if (checkDistance === currentDistance) {
                const checkContainsStart = (checkTime <= slotStart && checkEnd > slotStart);
                if (checkContainsStart && !containsStart) {
                  isClosestToStart = false;
                  break;
                }
              }
            }
          }
          
          shouldShowDeleteButton = isClosestToStart;
        }
        
        return {
          className: shouldShowDeleteButton ? "selected-slot selected-slot-first" : "selected-slot",
          'data-slot-start': slot.start,
          'data-slot-end': slot.end,
        };
      }
    }
    
    return {};
  };

  const handleSendEmail = async (scheduleId) => {
    try {
      await sendScheduleEmail(scheduleId);
      toast({
        title: "Success",
        description: "Schedule email sent successfully",
      });
      setDialogOpen(false);
    } catch (error) {
      console.error("Error sending email:", error);
      toast({
        title: "Error",
        description: "Failed to send schedule email",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSession = async () => {
    setDeleteDialogOpen(true);
  };

  const confirmDeleteSession = async () => {
    if (!selectedEvent?.id) return;

    setDeleting(true);
    try {
      await deleteSession(selectedEvent.id);
      toast({
        title: "Success",
        description: "Session deleted successfully",
      });
      setDialogOpen(false);
      setDeleteDialogOpen(false);
      // Reload calendar events
      loadCalendarEvents(currentDate, currentView);
    } catch (error) {
      console.error("Error deleting session:", error);
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to delete session",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case "Scheduled":
        return "default";
      case "Completed":
        return "secondary";
      case "Canceled":
        return "destructive";
      case "NoShow":
        return "outline";
      default:
        return "default";
    }
  };

  // Get dates that have events for the month picker
  const getDatesWithEvents = () => {
    return monthEvents.map(event => startOfDay(new Date(event.start)));
  };

  // Get event count for a specific date
  const getEventCountForDate = (date) => {
    const dateStr = format(startOfDay(date), 'yyyy-MM-dd');
    return monthEvents.filter(event => {
      const eventDateStr = format(startOfDay(new Date(event.start)), 'yyyy-MM-dd');
      return eventDateStr === dateStr;
    }).length;
  };

  // New scheduling functionality
  useEffect(() => {
    const loadStudents = async () => {
      try {
        const response = await fetchStudents({ page_size: 1000 });
        setStudents(response.data || []);
      } catch (error) {
        console.error("Error loading students:", error);
      }
    };
    loadStudents();
  }, []);

  // Add click handler for delete buttons on selected slots
  useEffect(() => {
    if (!schedulingMode) return;

    const handleSlotClick = (event) => {
      const target = event.target;
      const slotElement = target.closest('.rbc-time-slot.selected-slot-first');
      
      if (slotElement) {
        const rect = slotElement.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const clickY = event.clientY - rect.top;
        
        // Check if click is in the delete button area (top-right corner)
        const deleteButtonArea = {
          x: rect.width - 22,
          y: 0,
          width: 22,
          height: 22
        };
        
        if (clickX >= deleteButtonArea.x && clickX <= deleteButtonArea.x + deleteButtonArea.width &&
            clickY >= deleteButtonArea.y && clickY <= deleteButtonArea.y + deleteButtonArea.height) {
          
          event.preventDefault();
          event.stopPropagation();
          
          const slotStart = slotElement.getAttribute('data-slot-start');
          const slotEnd = slotElement.getAttribute('data-slot-end');
          
          if (slotStart && slotEnd) {
            removeSlotByTime(slotStart, slotEnd);
          }
        }
      }
    };

    document.addEventListener('click', handleSlotClick, true);
    
    return () => {
      document.removeEventListener('click', handleSlotClick, true);
    };
  }, [schedulingMode, selectedSlots]);

  const handleToggleSchedulingMode = () => {
    setSchedulingMode(!schedulingMode);
    setSelectedSlots([]);
    setSelectedStudent(null);
  };

  const handleStudentSelect = (studentId) => {
    const student = students.find(s => s.id === studentId);
    setSelectedStudent(student);
  };

  const handleSlotClick = (slotInfo) => {
    if (!schedulingMode || !selectedStudent) {
      // If not in scheduling mode, use original behavior
      return handleSelectSlot(slotInfo);
    }

    const { start, end } = slotInfo;
    const startTime = new Date(start);
    const endTime = new Date(end);

    // Check if slot is already selected
    const slotKey = `${startTime.getTime()}-${endTime.getTime()}`;
    const existingSlotIndex = selectedSlots.findIndex(slot => 
      `${new Date(slot.start).getTime()}-${new Date(slot.end).getTime()}` === slotKey
    );

    if (existingSlotIndex >= 0) {
      // Remove slot if already selected
      setSelectedSlots(prev => prev.filter((_, index) => index !== existingSlotIndex));
    } else {
      // Check if we've reached the 7-session limit
      if (selectedSlots.length >= 7) {
        toast({
          title: "Session Limit Reached",
          description: "You can only select up to 7 sessions per schedule. Remove a slot to add a new one.",
          variant: "destructive",
        });
        return;
      }

      // Open time picker dialog for custom time selection
      setPendingSlot({ start: startTime, end: endTime });
      setCustomStartTime(format(startTime, 'HH:mm'));
      setCustomEndTime(format(endTime, 'HH:mm'));
      setTimePickerOpen(true);
    }
  };

  const handleTimePickerConfirm = () => {
    if (!pendingSlot || !customStartTime || !customEndTime) {
      toast({
        title: "Invalid Time",
        description: "Please select both start and end times.",
        variant: "destructive",
      });
      return;
    }

    // Validate that end time is after start time
    const [startHour, startMin] = customStartTime.split(':').map(Number);
    const [endHour, endMin] = customEndTime.split(':').map(Number);
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    if (endMinutes <= startMinutes) {
      toast({
        title: "Invalid Time Range",
        description: "End time must be after start time.",
        variant: "destructive",
      });
      return;
    }

    // Create new slot with custom times
    const slotDate = format(pendingSlot.start, 'yyyy-MM-dd');
    const customStart = new Date(`${slotDate}T${customStartTime}`);
    const customEnd = new Date(`${slotDate}T${customEndTime}`);

    const newSlot = {
      start: format(customStart, "yyyy-MM-dd'T'HH:mm"),
      end: format(customEnd, "yyyy-MM-dd'T'HH:mm"),
      date: format(customStart, 'yyyy-MM-dd'),
      time: format(customStart, 'HH:mm'),
      endTime: format(customEnd, 'HH:mm'),
    };

    setSelectedSlots(prev => [...prev, newSlot]);
    setTimePickerOpen(false);
    setPendingSlot(null);
    setCustomStartTime("");
    setCustomEndTime("");

    toast({
      title: "Time Slot Added",
      description: `Added ${format(customStart, 'MMM dd, HH:mm')} - ${format(customEnd, 'HH:mm')}`,
    });
  };

  const handleTimePickerCancel = () => {
    setTimePickerOpen(false);
    setPendingSlot(null);
    setCustomStartTime("");
    setCustomEndTime("");
  };

  const handleCreateScheduleWithSlots = () => {
    if (!selectedStudent || selectedSlots.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please select a student and at least one time slot.",
        variant: "destructive",
      });
      return;
    }

    // Navigate to create schedule page with pre-filled data
    const queryParams = new URLSearchParams({
      studentId: selectedStudent.id,
      studentName: `${selectedStudent.first_name} ${selectedStudent.last_name}`,
      slots: JSON.stringify(selectedSlots),
      returnDate: format(currentDate, "yyyy-MM-dd"),
      returnView: currentView,
    });

    console.log("🚀 Navigating to create schedule with:", {
      studentId: selectedStudent.id,
      studentName: `${selectedStudent.first_name} ${selectedStudent.last_name}`,
      slots: selectedSlots,
      slotsJSON: JSON.stringify(selectedSlots),
    });

    navigate(`/instructor/calendar/create?${queryParams.toString()}`);
  };

  const clearSelectedSlots = () => {
    setSelectedSlots([]);
  };

  const removeSlot = (index) => {
    setSelectedSlots(prev => prev.filter((_, i) => i !== index));
  };

  const removeSlotByTime = (slotStart, slotEnd) => {
    const slotKey = `${new Date(slotStart).getTime()}-${new Date(slotEnd).getTime()}`;
    setSelectedSlots(prev => prev.filter(slot => 
      `${new Date(slot.start).getTime()}-${new Date(slot.end).getTime()}` !== slotKey
    ));
    
    toast({
      title: "Slot Removed",
      description: `Removed ${format(new Date(slotStart), 'MMM dd, HH:mm')} - ${format(new Date(slotEnd), 'HH:mm')}`,
    });
  };



  // Custom day content to show event count badge
  const CustomDayContent = (props) => {
    const eventCount = getEventCountForDate(props.date);
    
    return (
      <div className="relative w-full h-full flex items-center justify-center">
        <span>{format(props.date, 'd')}</span>
        {eventCount > 0 && (
          <span className="absolute bottom-0 right-0 bg-primary text-primary-foreground text-[10px] font-semibold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1">
            {eventCount}
          </span>
        )}
      </div>
    );
  };

  // Handle date selection from custom month picker
  const handleMonthPickerDateSelect = (date) => {
    if (date) {
      setCurrentDate(date);
      setCurrentView("day");
    }
  };

  // Handle month change in the custom month picker
  const handleMonthChange = (newMonth) => {
    setCurrentDate(newMonth);
    // Load events for the new month
    loadCalendarEvents(newMonth, "month");
  };

  // Custom toolbar component
  const CustomToolbar = (toolbar) => {
    const { label, onNavigate, onView, view } = toolbar;

    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate("PREV")}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate("TODAY")}
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate("NEXT")}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <h2 className="text-lg font-semibold ml-4">{label}</h2>
        </div>
        <div className="hidden xl:flex items-center gap-2">
          <Select value={view} onValueChange={(value) => onView(value)}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Month</SelectItem>
              <SelectItem value="day">Day</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    );
  };

  if (loading && events.length === 0) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
        <Sidebar />
        <div className="flex flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            <div className="flex items-center justify-between">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-10 w-40" />
            </div>
            <Skeleton className="w-full h-[600px]" />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr]">
      <style>{calendarStyles}</style>
      <Sidebar />
      <div className="flex flex-col">
        <Topbar />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 min-h-0 overflow-x-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">Calendar & Schedules</h1>
              <p className="text-muted-foreground text-sm sm:text-base">
                View and manage your lesson schedules
              </p>
            </div>
            {!schedulingMode && (
              <Button
                onClick={() => navigate("/instructor/calendar/create")}
                className="w-full sm:w-auto"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Schedule
              </Button>
            )}
          </div>

          <Card className="overflow-hidden flex-1 flex flex-col">
            <CardHeader className="pb-4 flex-shrink-0">
              <CardTitle className="text-lg sm:text-xl">Lesson Calendar</CardTitle>
              <CardDescription className="text-sm">
                {schedulingMode 
                  ? "Select a student and click on time slots to build a schedule (max 7 sessions)"
                  : isSmallScreen 
                    ? "Select a date from the calendar above to view that day's schedule"
                    : "Click on any event to view details or click on a free time slot to create a new schedule"
                }
              </CardDescription>
              
              {/* New Scheduling Mode UI */}
              <div className="mt-4 space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  <Button
                    variant={schedulingMode ? "default" : "outline"}
                    onClick={handleToggleSchedulingMode}
                    className="w-full sm:w-auto"
                  >
                    {schedulingMode ? "Exit Scheduling Mode" : "Quick Schedule Mode"}
                  </Button>
                  
                  {schedulingMode && (
                    <div className="flex-1 w-full sm:w-auto">
                      <Select value={selectedStudent?.id || ""} onValueChange={handleStudentSelect}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a student" />
                        </SelectTrigger>
                        <SelectContent>
                          {students.map((student) => (
                            <SelectItem key={student.id} value={student.id}>
                              {student.first_name} {student.last_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                {/* Selected Slots Display */}
                {schedulingMode && selectedSlots.length > 0 && (
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">Selected Time Slots ({selectedSlots.length}/7)</h4>
                        {selectedSlots.length >= 7 && (
                          <Badge variant="secondary" className="text-xs">
                            Limit Reached
                          </Badge>
                        )}
                      </div>
                      <Button variant="ghost" size="sm" onClick={clearSelectedSlots}>
                        Clear All
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {selectedSlots.map((slot, index) => (
                        <div key={index} className="flex items-center justify-between bg-background p-2 rounded border">
                          <span className="text-sm">
                            {format(new Date(slot.start), 'MMM dd, HH:mm')} - {format(new Date(slot.end), 'HH:mm')}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeSlot(index)}
                            className="h-6 w-6 p-0"
                          >
                            ×
                          </Button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-col sm:flex-row gap-2">
                      <Button
                        onClick={handleCreateScheduleWithSlots}
                        disabled={!selectedStudent || selectedSlots.length === 0}
                        className="w-full sm:w-auto"
                      >
                        Create Schedule ({selectedSlots.length} slots)
                      </Button>
                      {selectedSlots.length < 7 && (
                        <div className="text-xs text-muted-foreground self-center">
                          {7 - selectedSlots.length} more slots available
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-2 sm:p-6 flex-1 flex flex-col overflow-x-hidden">
              {/* Custom Month Picker for Small Screens */}
              {isSmallScreen && (
                <div className="mb-4 xl:hidden">
                  <style>{`
                    .custom-month-picker .rdp {
                      --rdp-cell-size: 40px;
                      --rdp-accent-color: hsl(var(--primary));
                      --rdp-background-color: hsl(var(--primary) / 0.1);
                      margin: 0 auto;
                    }
                    .custom-month-picker .rdp-months {
                      justify-content: center;
                    }
                    .custom-month-picker .rdp-month {
                      width: 100%;
                      max-width: 350px;
                    }
                    .custom-month-picker .rdp-caption {
                      display: none;
                    }
                    .custom-month-picker .rdp-caption_label {
                      display: none;
                    }
                    .custom-month-picker .rdp-nav {
                      position: absolute;
                      top: 0.5rem;
                      width: 100%;
                      display: flex;
                      justify-content: space-between;
                      padding: 0 0.5rem;
                      z-index: 10;
                    }
                    .custom-month-picker .rdp-nav_button {
                      width: 2rem;
                      height: 2rem;
                      border-radius: 0.375rem;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      transition: background-color 0.2s;
                      background-color: hsl(var(--background));
                      border: 1px solid hsl(var(--border));
                      cursor: pointer;
                      color: hsl(var(--foreground));
                    }
                    .custom-month-picker .rdp-nav_button:hover {
                      background-color: hsl(var(--accent));
                    }
                    .custom-month-picker .rdp-nav_button:disabled {
                      opacity: 0.3;
                      cursor: not-allowed;
                    }
                    .custom-month-picker .rdp-nav_button svg {
                      width: 1rem;
                      height: 1rem;
                    }
                    .dark .custom-month-picker .rdp-nav_button {
                      background-color: hsl(var(--background));
                      border-color: hsl(var(--border));
                      color: hsl(var(--foreground));
                    }
                    .dark .custom-month-picker .rdp-nav_button:hover {
                      background-color: hsl(var(--accent));
                    }
                    .custom-month-picker .rdp-head_cell {
                      color: hsl(var(--muted-foreground));
                      font-size: 0.75rem;
                      font-weight: 600;
                      text-transform: uppercase;
                      padding: 0.5rem 0;
                    }
                    .custom-month-picker .rdp-cell {
                      padding: 2px;
                    }
                    .custom-month-picker .rdp-day {
                      border-radius: 0.375rem;
                      font-size: 0.875rem;
                      transition: all 0.2s;
                      width: 100%;
                      height: 40px;
                      position: relative;
                      cursor: pointer;
                      padding: 2px;
                    }
                    .custom-month-picker .rdp-day:hover:not(.rdp-day_selected):not(.rdp-day_outside) {
                      background-color: hsl(var(--accent));
                    }
                    .custom-month-picker .rdp-day_selected {
                      background-color: hsl(var(--primary));
                      color: hsl(var(--primary-foreground));
                      font-weight: 600;
                    }
                    .custom-month-picker .rdp-day_selected .absolute {
                      background-color: hsl(var(--primary-foreground));
                      color: hsl(var(--primary));
                    }
                    .custom-month-picker .rdp-day_today:not(.rdp-day_selected) {
                      font-weight: 600;
                      color: hsl(var(--primary));
                      background-color: hsl(var(--primary) / 0.1);
                    }
                    .custom-month-picker .rdp-day_outside {
                      color: hsl(var(--muted-foreground) / 0.3);
                    }
                    .custom-month-picker .rdp-day_outside .absolute {
                      opacity: 0.5;
                    }
                  `}</style>
                  <Card className="dark:bg-gray-800 dark:border-gray-700">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between mb-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleMonthChange(subMonths(currentDate, 1))}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <CardTitle className="text-base text-center dark:text-white">
                          {format(currentDate, "MMMM yyyy")}
                        </CardTitle>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleMonthChange(addMonths(currentDate, 1))}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                      <CardDescription className="text-xs text-center dark:text-gray-400">
                        Numbers show event count for each day
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="custom-month-picker">
                      <DayPicker
                        mode="single"
                        selected={currentDate}
                        onSelect={handleMonthPickerDateSelect}
                        month={currentDate}
                        onMonthChange={handleMonthChange}
                        showOutsideDays={true}
                        captionLayout="dropdown-buttons"
                        components={{
                          DayContent: CustomDayContent
                        }}
                        modifiers={{
                          hasEvents: getDatesWithEvents()
                        }}
                        modifiersClassNames={{
                          hasEvents: 'has-events'
                        }}
                      />
                    </CardContent>
                  </Card>
                </div>
              )}
              
              <div className="calendar-container flex-1 overflow-x-hidden">
                <BigCalendar
                  localizer={localizer}
                  events={events}
                  startAccessor="start"
                  endAccessor="end"
                  style={{
                    height: isMobile ? 900 : currentView === "day" ? 1400 : 900,
                    minHeight: isMobile ? 900 : 900
                  }}
                  view={currentView}
                  onView={handleViewChange}
                  date={currentDate}
                  onNavigate={handleNavigate}
                  onSelectEvent={handleSelectEvent}
                  onSelectSlot={handleSelectSlot}
                  selectable={true}
                  eventPropGetter={eventStyleGetter}
                  dayPropGetter={dayPropGetter}
                  slotPropGetter={slotPropGetter}
                  components={{ toolbar: CustomToolbar }}
                  formats={{
                    dayFormat: 'ddd',
                    dayHeaderFormat: 'dddd, MMMM D',
                    dayRangeHeaderFormat: ({ start, end }) => {
                      if (currentView === "day") {
                        return moment(start).format('dddd, MMMM D, YYYY');
                      }
                      return `${moment(start).format('MMM D')} - ${moment(end).format('MMM D, YYYY')}`;
                    },
                    monthHeaderFormat: 'MMMM YYYY',
                    timeGutterFormat: 'h:mm A',
                    eventTimeRangeFormat: ({ start, end }) =>
                      `${moment(start).format('h:mm A')} - ${moment(end).format('h:mm A')}`,
                  }}
                  step={60}
                  timeslots={1}
                  min={new Date(
                    currentDate.getFullYear(),
                    currentDate.getMonth(),
                    currentDate.getDate(),
                    0,
                    0
                  )}
                  max={new Date(
                    currentDate.getFullYear(),
                    currentDate.getMonth(),
                    currentDate.getDate(),
                    23,
                    59
                  )}
                  scrollToTime={new Date(
                    currentDate.getFullYear(),
                    currentDate.getMonth(),
                    currentDate.getDate(),
                    8,
                    0
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Event Details Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Lesson Details</DialogTitle>
            <DialogDescription>
              {selectedEvent?.type === "session" ? "New Schedule System" : "Legacy Schedule"}
            </DialogDescription>
          </DialogHeader>

          {selectedEvent && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{selectedEvent.title}</h3>
                <Badge variant={getStatusBadgeVariant(selectedEvent.status)} className="mt-2">
                  {selectedEvent.status}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Student</p>
                    <p className="text-sm text-muted-foreground">{selectedEvent.student_name}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Time</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedEvent.start && format(new Date(selectedEvent.start), "PPp")}
                      {selectedEvent.end && ` - ${format(new Date(selectedEvent.end), "p")}`}
                    </p>
                  </div>
                </div>

                {selectedEvent.location && (
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">{selectedEvent.location}</p>
                    </div>
                  </div>
                )}

                {selectedEvent.notes && (
                  <div className="flex items-start gap-2">
                    <CalendarIcon className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Notes</p>
                      <p className="text-sm text-muted-foreground">{selectedEvent.notes}</p>
                    </div>
                  </div>
                )}

                {selectedEvent.schedule_type && (
                  <div>
                    <p className="text-sm font-medium">Package Type</p>
                    <p className="text-sm text-muted-foreground">{selectedEvent.schedule_type}</p>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 pt-4">
                {selectedEvent.schedule_id && (
                  <>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          navigate(`/instructor/calendar/schedules/${selectedEvent.schedule_id}`);
                          setDialogOpen(false);
                        }}
                      >
                        View Schedule
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          navigate(`/instructor/calendar/schedules/${selectedEvent.schedule_id}`);
                          setDialogOpen(false);
                        }}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        onClick={() => handleSendEmail(selectedEvent.schedule_id)}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Send Email
                      </Button>
                      <Button
                        variant="destructive"
                        className="flex-1"
                        onClick={() => handleDeleteSession()}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="dark:bg-gray-900 dark:border-gray-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="dark:text-white">Delete Session</AlertDialogTitle>
            <AlertDialogDescription className="dark:text-gray-400">
              Are you sure you want to delete this session? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting} className="dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteSession}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Time Picker Dialog */}
      <Dialog open={timePickerOpen} onOpenChange={setTimePickerOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Select Custom Time</DialogTitle>
            <DialogDescription>
              Choose your preferred start and end times for this slot
            </DialogDescription>
          </DialogHeader>

          {pendingSlot && (
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">
                Date: {format(pendingSlot.start, 'EEEE, MMMM dd, yyyy')}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start-time">Start Time</Label>
                  <Input
                    id="start-time"
                    type="time"
                    value={customStartTime}
                    onChange={(e) => setCustomStartTime(e.target.value)}
                    className="w-full"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="end-time">End Time</Label>
                  <Input
                    id="end-time"
                    type="time"
                    value={customEndTime}
                    onChange={(e) => setCustomEndTime(e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="text-xs text-muted-foreground">
                💡 Tip: You can select any time, not just hourly slots (e.g., 2:15 PM - 3:45 PM)
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleTimePickerCancel}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleTimePickerConfirm}
                >
                  Add Time Slot
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Calendar;