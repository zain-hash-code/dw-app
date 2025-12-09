import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { DayPicker } from "react-day-picker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { format, startOfMonth, endOfMonth, startOfDay } from "date-fns";
import { fetchCalendarEvents } from "@/services/instructor/calendarService";
import "react-day-picker/dist/style.css";

export function CalendarWidget() {
  const [selected, setSelected] = useState(new Date());
  const [monthEvents, setMonthEvents] = useState([]);

  // Load events for the current month
  useEffect(() => {
    const loadMonthEvents = async () => {
      const monthStart = startOfMonth(selected);
      const monthEnd = endOfMonth(selected);
      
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
  }, [selected]);

  // Get event count for a specific date
  const getEventCountForDate = (date) => {
    const dateStr = format(startOfDay(date), 'yyyy-MM-dd');
    return monthEvents.filter(event => {
      const eventDateStr = format(startOfDay(new Date(event.start)), 'yyyy-MM-dd');
      return eventDateStr === dateStr;
    }).length;
  };

  // Custom day content to show event count badge
  const CustomDayContent = (props) => {
    const eventCount = getEventCountForDate(props.date);
    
    return (
      <div className="relative w-full h-full flex items-center justify-center">
        <span>{format(props.date, 'd')}</span>
        {eventCount > 0 && (
          <span className="absolute bottom-0 right-0 bg-primary text-primary-foreground text-[9px] font-semibold rounded-full min-w-[14px] h-[14px] flex items-center justify-center px-0.5">
            {eventCount}
          </span>
        )}
      </div>
    );
  };

  return (
    <Link to="/instructor/calendar" className="block h-full">
      <Card className="cursor-pointer hover:bg-accent/50 transition-colors h-full dark:bg-gray-800 dark:border-gray-700 flex flex-col">
        <CardHeader className="pb-3 flex-shrink-0">
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2 dark:text-white">
              <CalendarIcon className="h-5 w-5" />
              Calendar
            </CardTitle>
            <span className="text-sm text-muted-foreground ml-2 dark:text-gray-400">
              {format(selected, "MMMM yyyy")}
            </span>
          </div>
        </CardHeader>
        <CardContent className="pb-4 overflow-hidden flex-1 flex flex-col justify-center">
          <style>{`
            .calendar-widget .rdp {
              --rdp-cell-size: 32px;
              --rdp-accent-color: hsl(var(--primary));
              --rdp-background-color: hsl(var(--primary) / 0.1);
              margin: 0;
              width: 100%;
            }
            .calendar-widget .rdp-months {
              justify-content: center;
              width: 100%;
            }
            .calendar-widget .rdp-month {
              width: 100%;
              max-width: 100%;
            }
            .calendar-widget .rdp-table {
              width: 100%;
              max-width: 100%;
            }
            .calendar-widget .rdp-caption {
              display: none;
            }
            .calendar-widget .rdp-head_cell {
              color: hsl(var(--muted-foreground));
              font-size: 0.7rem;
              font-weight: 500;
              text-transform: uppercase;
              padding: 0;
            }
            .calendar-widget .rdp-cell {
              padding: 1px;
            }
            .calendar-widget .rdp-day {
              border-radius: 0.375rem;
              font-size: 0.8rem;
              transition: all 0.2s;
              width: 100%;
              height: 32px;
              position: relative;
              padding: 2px;
            }
            .calendar-widget .rdp-day:hover:not(.rdp-day_selected) {
              background-color: hsl(var(--accent));
            }
            .calendar-widget .rdp-day_selected {
              background-color: hsl(var(--primary));
              color: hsl(var(--primary-foreground));
              font-weight: 600;
            }
            .calendar-widget .rdp-day_selected .absolute {
              background-color: hsl(var(--primary-foreground));
              color: hsl(var(--primary));
            }
            .calendar-widget .rdp-day_today:not(.rdp-day_selected) {
              font-weight: 600;
              color: hsl(var(--primary));
              background-color: hsl(var(--primary) / 0.1);
            }
            .calendar-widget .rdp-day_outside {
              color: hsl(var(--muted-foreground) / 0.5);
            }
            .calendar-widget .rdp-day_outside .absolute {
              opacity: 0.5;
            }
            
            @media (min-width: 1024px) {
              .calendar-widget .rdp {
                --rdp-cell-size: 36px;
              }
              .calendar-widget .rdp-day {
                height: 36px;
                font-size: 0.875rem;
              }
              .calendar-widget .rdp-head_cell {
                font-size: 0.75rem;
              }
              .calendar-widget .rdp-cell {
                padding: 2px;
              }
              .calendar-widget .rdp-day .absolute {
                font-size: 10px;
                min-width: 16px;
                height: 16px;
              }
            }
          `}</style>
          <div className="calendar-widget w-full overflow-hidden">
            <DayPicker
              mode="single"
              selected={selected}
              onSelect={setSelected}
              showOutsideDays={true}
              className="pointer-events-none w-full"
              components={{
                DayContent: CustomDayContent
              }}
            />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default CalendarWidget;
