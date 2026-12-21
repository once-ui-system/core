import * as fns from "date-fns";
import { describe, expect, it, vi } from "vitest";
import * as own from "../modules/data/utils/dates";

/**
 * Core's chart date helpers stand in for date-fns, so a `date.format` written
 * for date-fns must write the same text. date-fns stays a devDependency for
 * this test only.
 */

const dates: Date[] = [];
for (const year of [
  1, 99, 1900, 1969, 1970, 1999, 2000, 2004, 2020, 2021, 2024, 2025, 2026, 2027,
]) {
  for (const [month, day] of [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 7],
    [1, 28],
    [1, 29],
    [2, 31],
    [5, 15],
    [9, 27],
    [11, 28],
    [11, 29],
    [11, 30],
    [11, 31],
  ]) {
    for (const [h, m, s, ms] of [
      [0, 0, 0, 0],
      [3, 5, 9, 7],
      [11, 59, 59, 999],
      [12, 0, 0, 0],
      [13, 30, 15, 250],
      [17, 45, 0, 40],
      [23, 1, 2, 3],
    ]) {
      const d = new Date(0);
      d.setFullYear(year, month, day);
      d.setHours(h, m, s, ms);
      dates.push(d);
    }
  }
}
dates.push(new Date(-62198755200000), new Date(253402300799999));

const letters = "GyYRuQqMLwIdDEeciabBhHKkmsSXxOztT";
const tokens: string[] = [];
for (const letter of letters) {
  for (let n = 1; n <= 7; n++) tokens.push(letter.repeat(n));
}
for (const letter of "yYQqMLwIdDecihHKkms") tokens.push(`${letter}o`);
const patterns = [
  ...tokens.filter((t) => !["D", "DD", "YY", "YYYY"].includes(t)),
  "P",
  "PP",
  "PPP",
  "PPPP",
  "PPPPP",
  "p",
  "pp",
  "ppp",
  "pppp",
  "Pp",
  "PPpp",
  "PPPppp",
  "PPPPpppp",
  "MMM d",
  "MMM d, yyyy",
  "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
  "EEEE, MMMM do 'at' h:mm a",
  "'It''s' h 'o''clock'",
  "''",
  "'unclosed quote",
  "dd/MM/yy HH:mm",
  "Q yyyy",
  "LLL ''yy",
  "w 'week of' Y",
  "I/R",
  "t T",
  "[d]-{M}",
];

describe("chart dates match date-fns", () => {
  it("format: every token and long format on a spread of dates", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const misses: string[] = [];
    for (const date of dates) {
      for (const pattern of patterns) {
        const want = fns.format(date, pattern);
        const got = own.format(date, pattern);
        if (want !== got) misses.push(`${date.toISOString()} ${pattern}: ${got} != ${want}`);
      }
    }
    warn.mockRestore();
    expect(misses.slice(0, 20)).toEqual([]);
  });

  it("format: throws where date-fns throws", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const date = new Date(2025, 0, 1);
    for (const pattern of ["D", "DD", "YY", "YYYY", "yyyy f", "Go", "j", "Po"]) {
      let want = "";
      let got = "";
      try {
        fns.format(date, pattern);
      } catch (error) {
        want = (error as Error).message;
      }
      try {
        own.format(date, pattern);
      } catch (error) {
        got = (error as Error).message;
      }
      expect(got, pattern).toBe(want);
    }
    expect(() => own.format(new Date(Number.NaN), "y")).toThrow("Invalid time value");
    warn.mockRestore();
  });

  it("parseISO: dates, times, zones, week and ordinal dates, and bad input", () => {
    const inputs = [
      "2025-01-01",
      "2025-01-01T00:00",
      "2025-01-01T13:45:30",
      "2025-01-01T13:45:30.123",
      "2025-01-01T13:45:30,5",
      "2025-01-01T13:45:30Z",
      "2025-01-01T13:45:30.123Z",
      "2025-01-01T13:45:30+02:00",
      "2025-01-01T13:45:30-0530",
      "2025-01-01T13:45:30+05",
      "2025-01-01 13:45",
      "20250101T134530",
      "2025-06",
      "2025",
      "20",
      "2025-032",
      "2025-W01",
      "2025-W01-3",
      "2026W537",
      "2024-02-29",
      "2025-02-29",
      "2025-13-01",
      "2025-00-10",
      "2025-01-32",
      "2025-01-01T24:00",
      "2025-01-01T24:01",
      "2025-01-01T12:60",
      "2025-01-01T12:00+02:60",
      "+002025-01-01",
      "-000001-01-01",
      "2025-01-01T12:00:00Zjunk",
      "13:45",
      "",
      "not a date",
      "2025-01-01T12:00:00T",
    ];
    for (const input of inputs) {
      const want = fns.parseISO(input).getTime();
      const got = own.parseISO(input).getTime();
      expect(Number.isNaN(got) ? "NaN" : got, input).toBe(Number.isNaN(want) ? "NaN" : want);
    }
  });

  it("calendar helpers", () => {
    for (const date of dates.filter((_, i) => i % 3 === 0)) {
      for (const fn of [
        "startOfWeek",
        "endOfWeek",
        "startOfMonth",
        "endOfMonth",
        "startOfYear",
        "endOfYear",
      ] as const) {
        expect(own[fn](date).getTime(), `${fn} ${date.toISOString()}`).toBe(
          fns[fn](date).getTime(),
        );
      }
      for (const n of [1, 2, 13]) {
        expect(own.subMonths(date, n).getTime()).toBe(fns.subMonths(date, n).getTime());
        expect(own.subYears(date, n).getTime()).toBe(fns.subYears(date, n).getTime());
        expect(own.subWeeks(date, n).getTime()).toBe(fns.subWeeks(date, n).getTime());
      }
      const other = dates[(dates.indexOf(date) * 7) % dates.length];
      expect(own.isSameDay(date, other)).toBe(fns.isSameDay(date, other));
      const interval = { start: other, end: dates[0] };
      expect(own.isWithinInterval(date, interval)).toBe(fns.isWithinInterval(date, interval));
    }
  });
});
