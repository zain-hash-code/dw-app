import React from "react";
import { DateRangePicker } from "@nextui-org/react";
import { parseDate, getLocalTimeZone, today } from "@internationalized/date";
import { useDateFormatter } from "@react-aria/i18n";
import PropTypes from 'prop-types';

const DateRangePickerComponent = ({
  initialDate,
  onDateChange,
  className,
}) => {
  const [date, setDate] = React.useState({
    start: parseDate(initialDate?.from || today(getLocalTimeZone()).toString()),
    end: parseDate(initialDate?.to || today(getLocalTimeZone()).add({ days: 20 }).toString()),
  });

  let formatter = useDateFormatter({ dateStyle: "long" });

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
