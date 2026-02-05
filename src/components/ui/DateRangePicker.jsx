/**
 * @fileoverview Date Range Picker Component
 * 
 * A date range selection component built on NextUI's DateRangePicker.
 * Allows users to select a start and end date with:
 * - Calendar interface
 * - Date formatting
 * - Timezone support
 * - Controlled component pattern
 * 
 * This component is used for filtering data by date ranges,
 * scheduling, and report generation.
 * 
 * @module components/ui/DateRangePicker
 */

import React from "react";
import { DateRangePicker } from "@nextui-org/react";
import { parseDate, getLocalTimeZone, today } from "@internationalized/date";
import { useDateFormatter } from "@react-aria/i18n";
import PropTypes from 'prop-types';

/**
 * DateRangePickerComponent
 * 
 * A controlled date range picker with automatic date formatting.
 * Manages internal state and notifies parent of changes.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Object} [props.initialDate] - Initial date range
 * @param {string} [props.initialDate.from] - Start date in ISO format
 * @param {string} [props.initialDate.to] - End date in ISO format
 * @param {Function} [props.onDateChange] - Callback fired when date range changes
 * @param {string} [props.className] - Additional CSS classes
 * 
 * @returns {JSX.Element} Date range picker component
 * 
 * @example
 * ```jsx
 * const [dateRange, setDateRange] = useState({
 *   from: '2024-01-01',
 *   to: '2024-01-31'
 * });
 * 
 * <DateRangePickerComponent
 *   initialDate={dateRange}
 *   onDateChange={setDateRange}
 *   className="my-4"
 * />
 * ```
 */
const DateRangePickerComponent = ({
  initialDate,
  onDateChange,
  className,
}) => {
  // Initialize date range with provided values or defaults
  const [date, setDate] = React.useState({
    start: parseDate(initialDate?.from || today(getLocalTimeZone()).toString()),
    end: parseDate(initialDate?.to || today(getLocalTimeZone()).add({ days: 20 }).toString()),
  });

  // Create date formatter for display
  let formatter = useDateFormatter({ dateStyle: "long" });

  // Notify parent component of date changes
  React.useEffect(() => {
    if (onDateChange) {
      onDateChange({
        from: date.start.toDate(getLocalTimeZone()),
        to: date.end.toDate(getLocalTimeZone()),
      });
    }
  }, [date, onDateChange]);

  return (
    <div className={className}>
      <DateRangePicker
        label="Select a date range"
        value={date}
        onChange={setDate}
        className="w-fit"
      />
      <p className="text-default-500 text-sm mt-2">
        {date
          ? `${formatter.formatRange(
              date.start.toDate(getLocalTimeZone()),
              date.end.toDate(getLocalTimeZone())
            )}`
          : "Pick a date"}
      </p>
    </div>
  );
};

DateRangePickerComponent.propTypes = {
  initialDate: PropTypes.shape({
    from: PropTypes.string,
    to: PropTypes.string,
  }),
  onDateChange: PropTypes.func,
  className: PropTypes.string,
};

export default DateRangePickerComponent;
