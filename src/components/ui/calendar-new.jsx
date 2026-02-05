/**
 * @fileoverview Enhanced Calendar Component with FullCalendar Integration
 * 
 * A comprehensive calendar component built on FullCalendar that provides:
 * - Multiple view types (day, week, month)
 * - Event creation, editing, and viewing
 * - Drag-and-drop event rescheduling
 * - Google Calendar integration support
 * - Custom event rendering with color coding
 * - Responsive design for mobile and desktop
 * - Guest mode for read-only access
 * 
 * This component integrates with the EventsContext for state management
 * and provides custom renderers for events, day headers, and day cells.
 * 
 * @module components/ui/calendar-new
 */

"use client";

import { useEvents } from "@/context/events-context";
import "@/styles/calendar.css";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import multiMonthPlugin from "@fullcalendar/multimonth";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";

import { useRef, useState } from "react";
import CalendarNav from "./calendar-nav";
import { earliestTime, latestTime } from "@/utils/data";
import { getDateFromMinutes } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { EventEditForm } from "@/components/custom/admin/event-edit-form";
import { EventView } from "@/components/custom/admin/event-view";
import { EventAddForm } from "@/components/custom/admin/event-add-form";

/**
 * Calendar Component
 * 
 * A feature-rich calendar component with event management capabilities.
 * Supports multiple views, drag-and-drop, and Google Calendar integration.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string|null} [props.googleCalendarId=null] - Google Calendar ID for integration
 * @param {string|null} [props.googleCalendarName=null] - Display name for Google Calendar
 * @param {Function|null} [props.onEventUpdate=null] - Callback fired when events are updated
 * @param {boolean} [props.guest=false] - Whether to render in guest mode (read-only)
 * 
 * @returns {JSX.Element} Full-featured calendar with event management
 * 
 * @example
 * ```jsx
 * // Admin calendar with full editing
 * <Calendar
 *   googleCalendarId="calendar@example.com"
 *   googleCalendarName="My Calendar"
 *   onEventUpdate={handleEventUpdate}
 *   guest={false}
 * />
 * 
 * // Guest calendar (read-only)
 * <Calendar guest={true} />
 * ```
 */
export default function Calendar({
  googleCalendarId = null,
  googleCalendarName = null,
  onEventUpdate = null,
  guest = false,
}) {
  // Access events context for global event state management
  const { events, setEventAddOpen, setEventEditOpen, setEventViewOpen } =
    useEvents();

  // Reference to the FullCalendar component for API access
  const calendarRef = useRef(null);
  
  // Track the currently viewed date in the calendar
  const [viewedDate, setViewedDate] = useState(new Date());
  
  // Track selected date range for new events
  const [selectedStart, setSelectedStart] = useState(new Date());
  const [selectedEnd, setSelectedEnd] = useState(new Date());
  
  // Track event data for editing/viewing
  const [selectedOldEvent, setSelectedOldEvent] = useState();
  const [selectedEvent, setSelectedEvent] = useState();
  
  // Track whether the event change was triggered by drag-and-drop
  const [isDrag, setIsDrag] = useState(false);

  /**
   * Handles event click to open the event view dialog
   * 
   * @param {Object} info - FullCalendar event click info
   * @param {Object} info.event - The clicked event object
   */
  const handleEventClick = (info) => {
    // Extract event data including extended properties
    const event = {
      id: info.event.id,
      title: info.event.title,
      description: info.event.extendedProps.description,
      backgroundColor: info.event.backgroundColor,
      start: info.event.start,
      end: info.event.end,
      location: info.event.extendedProps.location,
      htmlLink: info.event.extendedProps.htmlLink,
      hangoutLink: info.event.extendedProps.hangoutLink,
      student_schedule: info.event.extendedProps.student_schedule,
    };

    setIsDrag(false);
    setSelectedOldEvent(event);
    setSelectedEvent(event);
    setEventViewOpen(true);
  };

  /**
   * Handles event changes (drag-and-drop or resize) to open the edit dialog
   * 
   * @param {Object} info - FullCalendar event change info
   * @param {Object} info.event - The modified event object
   * @param {Object} info.oldEvent - The original event object before modification
   */
  const handleEventChange = (info) => {
    // Capture both new and old event states for comparison
    const event = {
      id: info.event.id,
      title: info.event.title,
      description: info.event.extendedProps.description,
      backgroundColor: info.event.backgroundColor,
      start: info.event.start,
      end: info.event.end,
    };

    const oldEvent = {
      id: info.oldEvent.id,
      title: info.oldEvent.title,
      description: info.oldEvent.extendedProps.description,
      backgroundColor: info.oldEvent.backgroundColor,
      start: info.oldEvent.start,
      end: info.oldEvent.end,
    };

    setIsDrag(true);
    setSelectedOldEvent(oldEvent);
    setSelectedEvent(event);
    setEventEditOpen(true);
  };

  /**
   * Custom Event Item Renderer
   * 
   * Renders individual events with custom styling based on view type.
   * Displays event title and time with color coding.
   * 
   * @param {Object} props - Component props
   * @param {Object} props.info - FullCalendar event render info
   * @returns {JSX.Element} Styled event item
   */
  const EventItem = ({ info }) => {
    const { event } = info;
    const [left, right] = info.timeText.split(" - ");

    // Render different layouts for month view vs. time grid views
    return (
      <div className="overflow-hidden w-full">
        {info.view.type == "dayGridMonth" ? (
          <div
            style={{
              backgroundColor:
                event.backgroundColor ||
                event.extendedProps?.color ||
                event.color,
            }}
            className={`flex flex-col rounded-md w-full px-2 py-1 line-clamp-1 text-[0.5rem] sm:text-[0.6rem] md:text-xs`}
          >
            <p className="font-semibold text-gray-950 line-clamp-1 w-11/12">
              {event.title}
            </p>

            <p className="text-gray-800">{left}</p>
            <p className="text-gray-800">{right}</p>
          </div>
        ) : (
          <div
            style={{
              backgroundColor:
                event.backgroundColor ||
                event.extendedProps?.color ||
                event.color,
            }}
            className="flex flex-col space-y-0 text-[0.5rem] sm:text-[0.6rem] md:text-xs rounded-md px-2 py-1"
          >
            <p className="font-semibold w-full text-gray-950 line-clamp-1">
              {event.title}
            </p>
            <p className="text-gray-800 line-clamp-1">{`${left} - ${right}`}</p>
          </div>
        )}
      </div>
    );
  };

  /**
   * Custom Day Header Renderer
   * 
   * Renders day headers with different styles based on view type.
   * Highlights the current day with a circular indicator.
   * 
   * @param {Object} props - Component props
   * @param {Object} props.info - FullCalendar day header render info
   * @returns {JSX.Element} Styled day header
   */
  const DayHeader = ({ info }) => {
    const [weekday] = info.text.split(" ");

    // Render different header styles based on view type
    return (
      <div className="flex items-center h-full overflow-hidden">
        {info.view.type == "timeGridDay" ? (
          <div className="flex flex-col rounded-sm">
            <p>
              {info.date.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        ) : info.view.type == "timeGridWeek" ? (
          <div className="flex flex-col space-y-0.5 rounded-sm items-center w-full text-xs sm:text-sm md:text-md">
            <p className="flex font-semibold">{weekday}</p>
            {info.isToday ? (
              <div className="flex bg-black dark:bg-white h-6 w-6 rounded-full items-center justify-center text-xs sm:text-sm md:text-md">
                <p className="font-light dark:text-black text-white">
                  {info.date.getDate()}
                </p>
              </div>
            ) : (
              <div className="h-6 w-6 rounded-full items-center justify-center">
                <p className="font-light">{info.date.getDate()}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col rounded-sm">
            <p>{weekday}</p>
          </div>
        )}
      </div>
    );
  };

  /**
   * Custom Day Cell Renderer
   * 
   * Renders day numbers in the month view with special styling for today.
   * 
   * @param {Object} props - Component props
   * @param {Object} props.info - FullCalendar day cell render info
   * @returns {JSX.Element} Styled day cell
   */
  const DayRender = ({ info }) => {
    // Highlight today's date with a circular background
    return (
      <div className="flex">
        {info.view.type == "dayGridMonth" && info.isToday ? (
          <div className="flex h-7 w-7 rounded-full bg-black dark:bg-white items-center justify-center text-sm text-white dark:text-black">
            {info.dayNumberText}
          </div>
        ) : (
          <div className="flex h-7 w-7 rounded-full items-center justify-center text-sm">
            {info.dayNumberText}
          </div>
        )}
      </div>
    );
  };

  /**
   * Handles date selection in the calendar
   * Updates the selected start and end times for new event creation
   * 
   * @param {Object} info - FullCalendar date select info
   * @param {Date} info.start - Selected start date/time
   * @param {Date} info.end - Selected end date/time
   */
  const handleDateSelect = (info) => {
    setSelectedStart(info.start);
    setSelectedEnd(info.end);
  };

  // Calculate calendar time boundaries from configuration
  const earliestHour = getDateFromMinutes(earliestTime)
    .getHours()
    .toString()
    .padStart(2, "0");
  const earliestMin = getDateFromMinutes(earliestTime)
    .getMinutes()
    .toString()
    .padStart(2, "0");
  const latestHour = getDateFromMinutes(latestTime)
    .getHours()
    .toString()
    .padStart(2, "0");
  const latestMin = getDateFromMinutes(latestTime)
    .getMinutes()
    .toString()
    .padStart(2, "0");

  const calendarEarliestTime = `${earliestHour}:${earliestMin}`;
  const calendarLatestTime = `${latestHour}:${latestMin}`;

  return (
    <div className="space-y-5">
      <CalendarNav
        calendarRef={calendarRef}
        start={selectedStart}
        end={selectedEnd}
        viewedDate={viewedDate}
        guest={guest}
      />

      <Card className="p-3">
        <FullCalendar
          ref={calendarRef}
          timeZone="local"
          plugins={[
            dayGridPlugin,
            timeGridPlugin,
            multiMonthPlugin,
            interactionPlugin,
            listPlugin,
          ]}
          initialView="timeGridWeek"
          headerToolbar={false}
          slotMinTime={calendarEarliestTime}
          slotMaxTime={calendarLatestTime}
          allDaySlot={false}
          firstDay={1}
          height={"32vh"}
          displayEventEnd={true}
          windowResizeDelay={0}
          events={events}
          slotLabelFormat={{
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          }}
          eventTimeFormat={{
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          }}
          eventBorderColor={"black"}
          contentHeight={"auto"}
          expandRows={true}
          dayCellContent={(dayInfo) => <DayRender info={dayInfo} />}
          eventContent={(eventInfo) => <EventItem info={eventInfo} />}
          dayHeaderContent={(headerInfo) => <DayHeader info={headerInfo} />}
          eventClick={(eventInfo) => handleEventClick(eventInfo)}
          eventChange={
            guest ? undefined : (eventInfo) => handleEventChange(eventInfo)
          }
          select={guest ? undefined : handleDateSelect}
          datesSet={(dates) => setViewedDate(dates.view.currentStart)}
          dateClick={guest ? undefined : () => setEventAddOpen(true)}
          nowIndicator
          editable={!guest}
          selectable={!guest}
        />
      </Card>
      {!guest && (
        <>
          <EventAddForm
            start={selectedStart}
            end={selectedEnd}
            googleCalendarId={googleCalendarId}
            onEventUpdate={onEventUpdate}
            displayButton={false}
          />
          <EventEditForm
            oldEvent={selectedOldEvent}
            event={selectedEvent}
            isDrag={isDrag}
            displayButton={false}
            googleCalendarId={googleCalendarId}
            onEventUpdate={onEventUpdate}
          />
        </>
      )}
      <EventView
        event={selectedEvent}
        googleCalendarId={googleCalendarId}
        guest={guest}
        onEventUpdate={onEventUpdate}
      />
    </div>
  );
}
