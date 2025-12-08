import { useState } from "react";
import { Link } from "react-router-dom";
import { DayPicker } from "react-day-picker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import "react-day-picker/dist/style.css";

export function CalendarWidget() {
  const [selected, setSelected] = useState(new Date());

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
            }
            .calendar-widget .rdp-day:hover:not(.rdp-day_selected) {
              background-color: hsl(var(--accent));
            }
            .calendar-widget .rdp-day_selected {
              background-color: hsl(var(--primary));
              color: hsl(var(--primary-foreground));
              font-weight: 600;
            }
            .calendar-widget .rdp-day_today:not(.rdp-day_selected) {
              font-weight: 600;
              color: hsl(var(--primary));
              background-color: hsl(var(--primary) / 0.1);
            }
            .calendar-widget .rdp-day_outside {
              color: hsl(var(--muted-foreground) / 0.5);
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
            }
          `}</style>
          <div className="calendar-widget w-full overflow-hidden">
            <DayPicker
              mode="single"
              selected={selected}
              onSelect={setSelected}
              showOutsideDays={true}
              className="pointer-events-none w-full"
            />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default CalendarWidget;
