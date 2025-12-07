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
} from "lucide-react";
import { Calendar as BigCalendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addWeeks, subWeeks, addMonths, subMonths, addDays, subDays, isSameDay, isToday, isSameMonth, startOfDay, endOfDay } from "date-fns";
import { enUS } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import {
  fetchCalendarEvents,
  sendScheduleEmail,
  updateSession,
  deleteSchedule,
} from "@/services/instructor/calendarService";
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

  // Track loading state
  const loadingRef = useRef(false);
  const isInitialMount = useRef(true);
  
  // Track if user is scrolling to prevent slot selection during scroll
  const scrollTimeoutRef = useRef(null);
  const isScrollingRef = useRef(false);
  
  // Track long press for mobile month view
  const longPressTimerRef = useRef(null);
  const longPressStartRef = useRef(null);
  const isLongPressRef = useRef(false);
  
  // Track valid selection - only set when long press completes on mobile month view
  const [validMobileSelection, setValidMobileSelection] = useState(null);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768 && currentView === "month") {
        setCurrentView("day");
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [currentView]);

  // Detect scrolling to prevent slot selection during scroll
  useEffect(() => {
    const handleScroll = () => {
      isScrollingRef.current = true;
      
      // Clear existing timeout
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      
      // Set scrolling to false after scroll stops for 150ms
      scrollTimeoutRef.current = setTimeout(() => {
        isScrollingRef.current = false;
      }, 150);
    };

    // Listen to scroll events on both day view and month view containers
    const timeContent = document.querySelector('.rbc-time-content');
    const monthView = document.querySelector('.rbc-month-view');
    const mainContent = document.querySelector('main');
    
    if (timeContent) {
      timeContent.addEventListener('scroll', handleScroll, { passive: true });
    }
    if (monthView) {
      monthView.addEventListener('scroll', handleScroll, { passive: true });
    }
    if (mainContent) {
      mainContent.addEventListener('scroll', handleScroll, { passive: true });
    }

    return () => {
      if (timeContent) {
        timeContent.removeEventListener('scroll', handleScroll);
      }
      if (monthView) {
        monthView.removeEventListener('scroll', handleScroll);
      }
      if (mainContent) {
        mainContent.removeEventListener('scroll', handleScroll);
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [currentView]);

  // Handle long press for mobile month view - custom implementation since selectable is disabled
  useEffect(() => {
    if (!isMobile || currentView !== 'month') return;

    let touchedDateCell = null;

    const handleTouchStart = (e) => {
      // Clear any existing timer
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
      
      // Reset valid selection
      setValidMobileSelection(null);
      isLongPressRef.current = false;
      isScrollingRef.current = false;
      
      // Find the date cell that was touched
      const target = e.target;
      const dateCell = target.closest('.rbc-date-cell');
      const dayBg = target.closest('.rbc-day-bg');
      
      if (dateCell || dayBg) {
        touchedDateCell = dateCell || dayBg;
        
        longPressStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          time: Date.now()
        };
        
        // Start long press timer (500ms)
        longPressTimerRef.current = setTimeout(() => {
          if (!isScrollingRef.current && touchedDateCell) {
            isLongPressRef.current = true;
            console.log("✅ Long press activated on date cell");
            
            // Find the date from the cell
            let clickedDate = null;
            
            // Try to get date from rbc-date-cell
            if (dateCell) {
              const dateButton = dateCell.querySelector('.rbc-button-link');
              if (dateButton) {
                const dayNumber = parseInt(dateButton.textContent, 10);
                if (!isNaN(dayNumber)) {
                  clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), dayNumber);
                }
              }
            }
            
            // If we found a valid date, set it and switch to day view
            if (clickedDate) {
              console.log("📅 Long press complete, switching to day view for:", clickedDate);
              setCurrentDate(clickedDate);
              setCurrentView("day");
            }
          }
        }, 500);
      }
    };

    const handleTouchMove = (e) => {
      if (!longPressStartRef.current) return;
      
      const touch = e.touches[0];
      const deltaX = Math.abs(touch.clientX - longPressStartRef.current.x);
      const deltaY = Math.abs(touch.clientY - longPressStartRef.current.y);
      
      // If moved more than 5px, it's a scroll - cancel long press
      if (deltaX > 5 || deltaY > 5) {
        isScrollingRef.current = true;
        if (longPressTimerRef.current) {
          clearTimeout(longPressTimerRef.current);
        }
        isLongPressRef.current = false;
        touchedDateCell = null;
        setValidMobileSelection(null);
      }
    };

    const handleTouchEnd = () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
      
      touchedDateCell = null;
      
      setTimeout(() => {
        isScrollingRef.current = false;
        isLongPressRef.current = false;
        longPressStartRef.current = null;
      }, 100);
    };

    const calendar = document.querySelector('.rbc-calendar');
    if (calendar) {
      calendar.addEventListener('touchstart', handleTouchStart, { passive: true });
      calendar.addEventListener('touchmove', handleTouchMove, { passive: true });
      calendar.addEventListener('touchend', handleTouchEnd, { passive: true });
    }

    return () => {
      if (calendar) {
        calendar.removeEventListener('touchstart', handleTouchStart);
        calendar.removeEventListener('touchmove', handleTouchMove);
        calendar.removeEventListener('touchend', handleTouchEnd);
      }
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
    };
  }, [isMobile, currentView, currentDate]);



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
  // const handleSelectSlot = (slotInfo) => {
  //   const { start, end, action, box } = slotInfo;

  //   console.log("🖱️ Slot selected:", { start, end, action, box, currentView, isScrolling: isScrollingRef.current });

  //   // If user is scrolling, ignore the selection
  //   if (isScrollingRef.current) {
  //     console.log("⏭️ Ignoring selection - user is scrolling");
  //     return;
  //   }

  //   const startDate = new Date(start);
  //   const endDate = new Date(end);
    
  //   // Check if this is a time slot selection (has specific hours/minutes) vs a date selection (midnight to midnight)
  //   const hasSpecificTime = startDate.getHours() !== 0 || startDate.getMinutes() !== 0 || 
  //                          endDate.getHours() !== 0 || endDate.getMinutes() !== 0;
    
  //   console.log("⏰ Time check:", { 
  //     hasSpecificTime, 
  //     startHours: startDate.getHours(), 
  //     startMinutes: startDate.getMinutes(),
  //     endHours: endDate.getHours(),
  //     endMinutes: endDate.getMinutes()
  //   });

  //   // Disable date clicking in month view on mobile
  //   if (currentView === "month" && !hasSpecificTime) {
  //     if (isMobile) {
  //       console.log("⏭️ Ignoring month view date click on mobile");
  //       return;
  //     }
      
  //     // Desktop: switch to day view for that date
  //     console.log("📅 Month view date click detected, switching to day view for:", startDate);
  //     setCurrentDate(new Date(start));
  //     setCurrentView("day");
  //     return;
  //   }

  //   // For day view (or month view with time selection), handle time slot selection for creating schedules
  //   console.log("🕐 Processing time slot selection for schedule creation");
    
  //   // Check if the slot is occupied by any event
  //   const isOccupied = events.some((event) => {
  //     const eventStart = new Date(event.start);
  //     const eventEnd = new Date(event.end);
  //     const slotStart = new Date(start);
  //     const slotEnd = new Date(end);

  //     // Check for overlap
  //     return (
  //       (slotStart >= eventStart && slotStart < eventEnd) ||
  //       (slotEnd > eventStart && slotEnd <= eventEnd) ||
  //       (slotStart <= eventStart && slotEnd >= eventEnd)
  //     );
  //   });

  //   // If slot is occupied, show a toast and don't navigate
  //   if (isOccupied) {
  //     console.log("⚠️ Time slot is occupied");
  //     toast({
  //       title: "Time Slot Occupied",
  //       description: "This time slot is already booked. Please select a free slot.",
  //       variant: "destructive",
  //     });
  //     return;
  //   }

  //   // Calculate end time as 1 hour after start time
  //   const startTime = new Date(start);
  //   const endTime = new Date(startTime);
  //   endTime.setHours(endTime.getHours() + 1);

  //   // Format times for URL parameters
  //   const startTimeStr = format(startTime, "yyyy-MM-dd'T'HH:mm");
  //   const endTimeStr = format(endTime, "yyyy-MM-dd'T'HH:mm");
    
  //   // Pass current date and view for return navigation
  //   const returnDate = format(currentDate, "yyyy-MM-dd");
  //   const returnView = currentView;

  //   console.log("✅ Navigating to create schedule with:", { startTimeStr, endTimeStr, returnDate, returnView });

  //   // Navigate to create schedule page with pre-filled times and return parameters
  //   navigate(`/instructor/calendar/create?start=${encodeURIComponent(startTimeStr)}&end=${encodeURIComponent(endTimeStr)}&returnDate=${returnDate}&returnView=${returnView}`);
  // };



// Handle slot selection (clicking on empty time slot or date)
const handleSelectSlot = (slotInfo) => {
  const { start, end, action, box } = slotInfo;
  
  console.log("🖱️ Slot selected:", { 
    start, 
    end, 
    action, 
    box, 
    currentView, 
    isScrolling: isScrollingRef.current,
    isMobile
  });

  // CRITICAL: Block ALL selections in mobile month view - long press handler manages this separately
  if (isMobile && currentView === 'month') {
    console.log("⏭️ Blocking selection in mobile month view - use long press instead");
    return;
  }

  // CRITICAL FIX: If user is scrolling, ignore the selection
  if (isScrollingRef.current) {
    console.log("⏭️ Ignoring selection - user is scrolling");
    return;
  }

  // CRITICAL FIX: Ignore if action is 'click' but box is undefined (indicates a drag/scroll event)
  if (action === 'click' && !box) {
    console.log("⏭️ Ignoring selection - invalid click event (likely from scroll)");
    return;
  }

  // CRITICAL FIX: Ignore if action is 'select' (drag selection) in month view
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

  // Handle month view date selection
  if (currentView === "month" && !hasSpecificTime) {
    if (isMobile) {
      // On mobile, require long press (0.5 second hold)
      if (!isLongPressRef.current) {
        console.log("⏭️ Ignoring month view date click on mobile - long press required");
        return;
      }
      console.log("✅ Long press detected on mobile, switching to day view");
    }

    // Desktop or mobile with long press: switch to day view for that date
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

  const handleDeleteSchedule = async (scheduleId) => {
    setDeleteDialogOpen(true);
  };

  const confirmDeleteSchedule = async () => {
    if (!selectedEvent?.schedule_id) return;

    setDeleting(true);
    try {
      await deleteSchedule(selectedEvent.schedule_id);
      toast({
        title: "Success",
        description: "Schedule deleted successfully",
      });
      setDialogOpen(false);
      setDeleteDialogOpen(false);
      // Reload calendar events
      loadCalendarEvents(currentDate, currentView);
    } catch (error) {
      console.error("Error deleting schedule:", error);
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to delete schedule",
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
        <div className="flex items-center gap-2">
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
            <Button
              onClick={() => navigate("/instructor/calendar/create")}
              className="w-full sm:w-auto"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Schedule
            </Button>
          </div>

          <Card className="overflow-hidden flex-1 flex flex-col">
            <CardHeader className="pb-4 flex-shrink-0">
              <CardTitle className="text-lg sm:text-xl">Lesson Calendar</CardTitle>
              <CardDescription className="text-sm">
                Click on any event to view details or click on a free time slot to create a new schedule
              </CardDescription>
            </CardHeader>
            <CardContent className="p-2 sm:p-6 flex-1 flex flex-col overflow-x-hidden">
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
                  selectable={!(isMobile && currentView === 'month')}
                  eventPropGetter={eventStyleGetter}
                  dayPropGetter={dayPropGetter}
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
                        onClick={() => handleDeleteSchedule(selectedEvent.schedule_id)}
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
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Schedule</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this schedule? This action cannot be undone and will delete all sessions in this schedule.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteSchedule}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Calendar;