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
    <Link to="/instructor/calendar" className="block">
      <Card className="cursor-pointer hover:bg-accent/50 transition-colors h-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Calendar
            </CardTitle>
            <span className="text-sm text-muted-foreground">
              {format(selected, "MMMM yyyy")}
            </span>
          </div>
        </CardHeader>
        <CardContent className="pb-4">
          <style>{`
            .calendar-widget .rdp {
              --rdp-cell-size: 36px;
              --rdp-accent-color: hsl(var(--primary));
              --rdp-background-color: hsl(var(--primary) / 0.1);
              margin: 0;
            }
            .calendar-widget .rdp-months {
              justify-content: center;
            }
            .calendar-widget .rdp-month {
              width: 100%;
            }
            .calendar-widget .rdp-caption {
              display: none;
            }
            .calendar-widget .rdp-head_cell {
              color: hsl(var(--muted-foreground));
              font-size: 0.75rem;
              font-weight: 500;
              text-transform: uppercase;
            }
            .calendar-widget .rdp-cell {
              padding: 2px;
            }
            .calendar-widget .rdp-day {
              border-radius: 0.375rem;
              font-size: 0.875rem;
              transition: all 0.2s;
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
          `}</style>
          <div className="calendar-widget">
            <DayPicker
              mode="single"
              selected={selected}
              onSelect={setSelected}
              showOutsideDays={true}
              className="pointer-events-none"
            />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default CalendarWidget;
