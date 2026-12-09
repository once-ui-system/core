"use client";

import type { DateRange } from "@once-ui-system/core";
import { DateInput, DatePicker, dateRangePresets } from "@once-ui-system/core";
import React from "react";
import { useNowState, useRangeFromToday } from "./useNow";

// Basic DatePicker example with managed state
export function BasicDatePickerExample() {
  const [selectedDate, setSelectedDate] = useNowState();

  const handleDateChange = (newDate: Date) => {
    setSelectedDate(newDate);
  };

  return <DatePicker value={selectedDate} onValueChange={handleDateChange} />;
}

// DatePicker with time picker example
export function DateTimePickerExample() {
  const [dateTime, setDateTime] = useNowState();

  const handleDateTimeChange = (newDateTime: Date) => {
    setDateTime(newDateTime);
  };

  return <DatePicker value={dateTime} onValueChange={handleDateTimeChange} timePicker />;
}

// DatePicker in another locale, with its own words translated through labels
export function LocalizedDatePickerExample() {
  const [selectedDate, setSelectedDate] = useNowState();

  return (
    <DatePicker
      value={selectedDate}
      onValueChange={setSelectedDate}
      timePicker
      locale="de"
      labels={{
        previousMonth: "Vorheriger Monat",
        nextMonth: "Nächster Monat",
        month: (month) => `Monat: ${month}, Monat ändern`,
        year: (year) => `Jahr: ${year}, Jahr ändern`,
        backToCalendar: "Zurück zum Kalender",
        hours: "Stunden",
        minutes: "Minuten",
      }}
    />
  );
}

// DateRangePicker example
export function DateRangePickerExample() {
  const [dateRange, setDateRange] = useRangeFromToday(7);

  const handleRangeChange = (range: DateRange) => {
    setDateRange(range);
  };

  return <DatePicker range value={dateRange} onValueChange={handleRangeChange} />;
}

// DateRangePicker with custom styling example
export function DateRangePickerPresetsExample() {
  const [dateRange, setDateRange] = useRangeFromToday(7);

  const handleRangeChange = (range: DateRange) => {
    setDateRange(range);
  };

  return (
    <DatePicker
      range
      value={dateRange}
      onValueChange={handleRangeChange}
      size="l"
      style={{ border: "1px solid #e0e0e0", borderRadius: "8px", padding: "16px" }}
    />
  );
}

/** Saturdays and Sundays. */
const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

// DatePicker with blocked days: weekends can't be picked
export function BlockedDatesDatePickerExample() {
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>();

  return (
    <DatePicker value={selectedDate} onValueChange={setSelectedDate} isDateDisabled={isWeekend} />
  );
}

// Range picker with the built-in presets and one of its own
export function DateRangeWithPresetsExample() {
  const [dateRange, setDateRange] = React.useState<DateRange>({});

  return (
    <DatePicker
      range
      months={2}
      value={dateRange}
      onValueChange={setDateRange}
      presets={[
        ...dateRangePresets(),
        {
          label: "Next 14 days",
          range: () => {
            const start = new Date();
            const end = new Date(start);
            end.setDate(start.getDate() + 13);
            return { startDate: start, endDate: end };
          },
        },
      ]}
    />
  );
}

// Range picker held to 3 to 14 days
export function DateRangeLengthExample() {
  const [dateRange, setDateRange] = React.useState<DateRange>({});

  return (
    <DatePicker range value={dateRange} onValueChange={setDateRange} minRange={3} maxRange={14} />
  );
}

// DateInput range with the built-in presets, in German
export function DateRangeInputPresetsExample() {
  const [dateRange, setDateRange] = React.useState<DateRange>({});

  return (
    <DateInput
      range
      id="report-range"
      aria-label="Zeitraum"
      startLabel="Von"
      endLabel="Bis"
      locale="de"
      value={dateRange}
      onValueChange={setDateRange}
      presets
      labels={{
        presets: "Schnellauswahl",
        presetRanges: {
          today: "Heute",
          last7Days: "Letzte 7 Tage",
          last30Days: "Letzte 30 Tage",
          thisMonth: "Dieser Monat",
          lastMonth: "Letzter Monat",
        },
      }}
    />
  );
}
