/**
 * The date helpers the charts use, kept in core so it needs no date library.
 *
 * `format` reads the same pattern grammar as date-fns 4 with its default
 * en-US locale (weeks start on Sunday, the first week holds 1 January), so a
 * chart's `date.format` written for date-fns keeps working. `parseISO` reads
 * ISO 8601 strings as date-fns does. A parity test checks both against
 * date-fns itself.
 */

const MS_DAY = 86_400_000;
const MS_WEEK = 7 * MS_DAY;

type Width = "narrow" | "short" | "abbreviated" | "wide";

const ERAS = {
  narrow: ["B", "A"],
  abbreviated: ["BC", "AD"],
  wide: ["Before Christ", "Anno Domini"],
};
const QUARTERS = {
  narrow: ["1", "2", "3", "4"],
  abbreviated: ["Q1", "Q2", "Q3", "Q4"],
  wide: ["1st quarter", "2nd quarter", "3rd quarter", "4th quarter"],
};
const MONTHS = {
  narrow: ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"],
  abbreviated: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  wide: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
};
const DAYS = {
  narrow: ["S", "M", "T", "W", "T", "F", "S"],
  short: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  abbreviated: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  wide: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};
type Period = "am" | "pm" | "midnight" | "noon" | "morning" | "afternoon" | "evening" | "night";
const LATER: Record<"morning" | "afternoon" | "evening" | "night", string> = {
  morning: "in the morning",
  afternoon: "in the afternoon",
  evening: "in the evening",
  night: "at night",
};
const PERIODS: Record<"narrow" | "abbreviated" | "wide", Record<Period, string>> = {
  narrow: { am: "a", pm: "p", midnight: "mi", noon: "n", ...LATER },
  abbreviated: { am: "AM", pm: "PM", midnight: "midnight", noon: "noon", ...LATER },
  wide: { am: "a.m.", pm: "p.m.", midnight: "midnight", noon: "noon", ...LATER },
};

const LONG_DATE = { P: "MM/dd/yyyy", PP: "MMM d, y", PPP: "MMMM do, y", PPPP: "EEEE, MMMM do, y" };
const LONG_TIME = { p: "h:mm a", pp: "h:mm:ss a", ppp: "h:mm:ss a z", pppp: "h:mm:ss a zzzz" };
const LONG_JOIN = { P: ", ", PP: ", ", PPP: " 'at' ", PPPP: " 'at' " };

function pad(value: number, length: number): string {
  const sign = value < 0 ? "-" : "";
  return sign + Math.abs(value).toString().padStart(length, "0");
}

function ordinal(value: number): string {
  const rem100 = value % 100;
  if (rem100 > 20 || rem100 < 10) {
    switch (rem100 % 10) {
      case 1:
        return `${value}st`;
      case 2:
        return `${value}nd`;
      case 3:
        return `${value}rd`;
    }
  }
  return `${value}th`;
}

/** Picks a name by the token's length: 1–3 abbreviated, 4 wide, 5 narrow, 6 short. */
function named(names: Partial<Record<Width, string[]>>, index: number, length: number, base = 3) {
  const width: Width =
    length === base + 2
      ? "narrow"
      : length === base + 3 && names.short
        ? "short"
        : length === base + 1 || length > base + 2
          ? "wide"
          : "abbreviated";
  return (names[width] ?? names.wide ?? [])[index];
}

// ---- calendar arithmetic (local time, as date-fns) -------------------------

function copy(date: Date | number): Date {
  return new Date(+date);
}

export function startOfDay(date: Date | number): Date {
  const out = copy(date);
  out.setHours(0, 0, 0, 0);
  return out;
}

/** True when both dates fall on the same local calendar day. */
export function isSameDay(left: Date | number, right: Date | number): boolean {
  return +startOfDay(left) === +startOfDay(right);
}

export function startOfWeek(date: Date | number, weekStartsOn = 0): Date {
  const out = copy(date);
  const day = out.getDay();
  out.setDate(out.getDate() - ((day < weekStartsOn ? 7 : 0) + day - weekStartsOn));
  out.setHours(0, 0, 0, 0);
  return out;
}

export function endOfWeek(date: Date | number, weekStartsOn = 0): Date {
  const out = copy(date);
  const day = out.getDay();
  out.setDate(out.getDate() + (day < weekStartsOn ? -7 : 0) + 6 - (day - weekStartsOn));
  out.setHours(23, 59, 59, 999);
  return out;
}

export function startOfMonth(date: Date | number): Date {
  const out = copy(date);
  out.setDate(1);
  out.setHours(0, 0, 0, 0);
  return out;
}

export function endOfMonth(date: Date | number): Date {
  const out = copy(date);
  out.setFullYear(out.getFullYear(), out.getMonth() + 1, 0);
  out.setHours(23, 59, 59, 999);
  return out;
}

export function startOfYear(date: Date | number): Date {
  const out = copy(date);
  out.setFullYear(out.getFullYear(), 0, 1);
  out.setHours(0, 0, 0, 0);
  return out;
}

export function endOfYear(date: Date | number): Date {
  const out = copy(date);
  out.setFullYear(out.getFullYear() + 1, 0, 0);
  out.setHours(23, 59, 59, 999);
  return out;
}

/** Adds months, keeping the day or landing on the month's last day (31 Mar − 1 month = 28/29 Feb). */
export function addMonths(date: Date | number, amount: number): Date {
  const out = copy(date);
  if (Number.isNaN(+out) || !amount) return out;
  const day = out.getDate();
  const end = copy(out);
  end.setMonth(out.getMonth() + amount + 1, 0);
  if (day >= end.getDate()) return end;
  out.setFullYear(end.getFullYear(), end.getMonth(), day);
  return out;
}

export const subMonths = (date: Date | number, amount: number) => addMonths(date, -amount);
export const subYears = (date: Date | number, amount: number) => addMonths(date, -amount * 12);
export function subWeeks(date: Date | number, amount: number): Date {
  const out = copy(date);
  if (amount) out.setDate(out.getDate() - amount * 7);
  return out;
}

/** True when the date falls between the interval's ends, inclusive, in either order. */
export function isWithinInterval(
  date: Date | number,
  interval: { start: Date | number; end: Date | number },
) {
  const time = +date;
  const [start, end] = [+interval.start, +interval.end].sort((a, b) => a - b);
  return time >= start && time <= end;
}

function weekYear(date: Date): number {
  const year = date.getFullYear();
  const next = new Date(0);
  next.setFullYear(year + 1, 0, 1);
  const thisOne = new Date(0);
  thisOne.setFullYear(year, 0, 1);
  if (+date >= +startOfWeek(next)) return year + 1;
  if (+date >= +startOfWeek(thisOne)) return year;
  return year - 1;
}

function week(date: Date): number {
  const first = new Date(0);
  first.setFullYear(weekYear(date), 0, 1);
  return Math.round((+startOfWeek(date) - +startOfWeek(first)) / MS_WEEK) + 1;
}

function isoWeekYear(date: Date): number {
  const year = date.getFullYear();
  const next = new Date(0);
  next.setFullYear(year + 1, 0, 4);
  const thisOne = new Date(0);
  thisOne.setFullYear(year, 0, 4);
  if (+date >= +startOfWeek(next, 1)) return year + 1;
  if (+date >= +startOfWeek(thisOne, 1)) return year;
  return year - 1;
}

function isoWeek(date: Date): number {
  const fourth = new Date(0);
  fourth.setFullYear(isoWeekYear(date), 0, 4);
  return Math.round((+startOfWeek(date, 1) - +startOfWeek(fourth, 1)) / MS_WEEK) + 1;
}

function dayOfYear(date: Date): number {
  const day = new Date(0);
  day.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());
  const start = new Date(0);
  start.setUTCFullYear(date.getFullYear(), 0, 1);
  return Math.round((+day - +start) / MS_DAY) + 1;
}

// ---- format ---------------------------------------------------------------

function zone(offset: number, delimiter = "", optionalMinutes = false, short = false): string {
  const sign = offset > 0 ? "-" : "+";
  const abs = Math.abs(offset);
  const hours = Math.trunc(abs / 60);
  const minutes = abs % 60;
  if (short) return minutes === 0 ? sign + hours : sign + hours + delimiter + pad(minutes, 2);
  if (optionalMinutes && minutes === 0) return sign + pad(hours, 2);
  return sign + pad(hours, 2) + delimiter + pad(minutes, 2);
}

function dayPeriod(period: Period, length: number): string {
  if (length === 3) return PERIODS.abbreviated[period].toLowerCase();
  if (length === 5) return PERIODS.narrow[period];
  return length <= 2 ? PERIODS.abbreviated[period] : PERIODS.wide[period];
}

function formatToken(date: Date, token: string): string {
  const letter = token[0];
  const length = token.length;
  const o = token.length === 2 && token[1] === "o";
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDay();
  const hours = date.getHours();
  const localDay = (day + 8) % 7 || 7;

  switch (letter) {
    case "G":
      return length === 5
        ? ERAS.narrow[year > 0 ? 1 : 0]
        : length === 4 || length > 5
          ? ERAS.wide[year > 0 ? 1 : 0]
          : ERAS.abbreviated[year > 0 ? 1 : 0];
    case "y": {
      const y = year > 0 ? year : 1 - year;
      if (o) return ordinal(y);
      return pad(token === "yy" ? y % 100 : y, length);
    }
    case "Y": {
      const signed = weekYear(date);
      const y = signed > 0 ? signed : 1 - signed;
      if (o) return ordinal(y);
      return pad(token === "YY" ? y % 100 : y, length);
    }
    case "R":
      return pad(isoWeekYear(date), length);
    case "u":
      return pad(year, length);
    case "Q":
    case "q": {
      const quarter = Math.ceil((month + 1) / 3);
      if (o) return ordinal(quarter);
      if (length === 1) return String(quarter);
      if (length === 2) return pad(quarter, 2);
      return named(QUARTERS, quarter - 1, length);
    }
    case "M":
    case "L":
      if (o) return ordinal(month + 1);
      if (length === 1) return String(month + 1);
      if (length === 2) return pad(month + 1, 2);
      return named(MONTHS, month, length);
    case "w":
      return o ? ordinal(week(date)) : pad(week(date), length);
    case "I":
      return o ? ordinal(isoWeek(date)) : pad(isoWeek(date), length);
    case "d":
      return o ? ordinal(date.getDate()) : pad(date.getDate(), length);
    case "D":
      return o ? ordinal(dayOfYear(date)) : pad(dayOfYear(date), length);
    case "E":
      return named(DAYS, day, Math.max(length, 3));
    case "e":
    case "c":
    case "i": {
      const n = letter === "i" ? day || 7 : localDay;
      if (o) return ordinal(n);
      if (length === 1) return String(n);
      if (length === 2) return pad(n, 2);
      return named(DAYS, day, length);
    }
    case "a":
      return dayPeriod(hours >= 12 ? "pm" : "am", length);
    case "b":
      return dayPeriod(
        hours === 12 ? "noon" : hours === 0 ? "midnight" : hours >= 12 ? "pm" : "am",
        length,
      );
    case "B": {
      const period: Period =
        hours >= 17 ? "evening" : hours >= 12 ? "afternoon" : hours >= 4 ? "morning" : "night";
      return length === 5
        ? PERIODS.narrow[period]
        : length <= 3
          ? PERIODS.abbreviated[period]
          : PERIODS.wide[period];
    }
    case "h":
      return o ? ordinal(hours % 12 || 12) : pad(hours % 12 || 12, length);
    case "H":
      return o ? ordinal(hours) : pad(hours, length);
    case "K":
      return o ? ordinal(hours % 12) : pad(hours % 12, length);
    case "k":
      return o ? ordinal(hours || 24) : pad(hours || 24, length);
    case "m":
      return o ? ordinal(date.getMinutes()) : pad(date.getMinutes(), length);
    case "s":
      return o ? ordinal(date.getSeconds()) : pad(date.getSeconds(), length);
    case "S":
      return pad(Math.trunc(date.getMilliseconds() * 10 ** (length - 3)), length);
    case "X":
    case "x": {
      const offset = date.getTimezoneOffset();
      if (letter === "X" && offset === 0) return "Z";
      if (length === 1) return zone(offset, "", true);
      return zone(offset, length === 2 || length === 4 ? "" : ":");
    }
    case "O":
    case "z": {
      const offset = date.getTimezoneOffset();
      return `GMT${length >= 4 ? zone(offset, ":") : zone(offset, ":", false, true)}`;
    }
    case "t":
      return pad(Math.trunc(+date / 1000), length);
    case "T":
      return pad(+date, length);
  }
  return token;
}

const TOKEN_LETTERS = "GyYRuQqMLwIdDEeciabBhHKkmsSXxOztT";
const LONG_TOKENS = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g;
const TOKENS = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g;

function expandLong(token: string): string {
  if (token[0] === "p") return LONG_TIME[token as keyof typeof LONG_TIME] ?? LONG_TIME.pppp;
  const match = token.match(/(P+)(p+)?/) ?? [];
  const datePart = (match[1] in LONG_DATE ? match[1] : "PPPP") as keyof typeof LONG_DATE;
  const date = LONG_DATE[datePart];
  if (!match[2]) return date;
  const time = LONG_TIME[match[2] as keyof typeof LONG_TIME] ?? LONG_TIME.pppp;
  return date + LONG_JOIN[datePart] + time;
}

/**
 * Writes a date with a date-fns pattern (`"MMM d"`, `"PP"`, `"yyyy-MM-dd'T'HH:mm"`).
 * Throws a RangeError for an invalid date or a stray letter, as date-fns does.
 */
export function format(date: Date | number, pattern: string): string {
  const value = copy(date);
  if (Number.isNaN(+value)) throw new RangeError("Invalid time value");

  const expanded = (pattern.match(LONG_TOKENS) ?? [])
    .map((part) => (part[0] === "p" || part[0] === "P" ? expandLong(part) : part))
    .join("");

  return (expanded.match(TOKENS) ?? [])
    .map((part) => {
      if (part === "''") return "'";
      if (part[0] === "'") return (part.match(/^'([\s\S]*?)'?$/)?.[1] ?? part).replace(/''/g, "'");
      if (TOKEN_LETTERS.includes(part[0])) {
        if (part === "D" || part === "DD" || part === "YY" || part === "YYYY") {
          throw new RangeError(
            `Use \`${part.toLowerCase()}\` instead of \`${part}\` (in \`${pattern}\`) for formatting ${
              part[0] === "Y" ? "years" : "days of the month"
            } to the input \`${String(date)}\`; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md`,
          );
        }
        return formatToken(value, part);
      }
      if (/[a-zA-Z]/.test(part[0])) {
        throw new RangeError(
          `Format string contains an unescaped latin alphabet character \`${part[0]}\``,
        );
      }
      return part;
    })
    .join("");
}

// ---- parseISO -------------------------------------------------------------

const DATE_RE = /^-?(?:(\d{3})|(\d{2})(?:-?(\d{2}))?|W(\d{2})(?:-?(\d{1}))?|)$/;
const TIME_RE = /^(\d{2}(?:[.,]\d*)?)(?::?(\d{2}(?:[.,]\d*)?))?(?::?(\d{2}(?:[.,]\d*)?))?$/;
const ZONE_RE = /^([+-])(\d{2})(?::?(\d{2}))?$/;
const YEAR_RE = /^(?:(\d{4}|[+-]\d{6})|(\d{2}|[+-]\d{4})$)/;
const MONTH_DAYS = [31, 0, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const isLeap = (year: number) => year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0);
const unit = (value?: string) => (value ? Number.parseInt(value, 10) : 1);
const timeUnit = (value?: string) => (value && Number.parseFloat(value.replace(",", "."))) || 0;

function parseDatePart(text: string): Date {
  const yearMatch = text.match(YEAR_RE);
  if (!yearMatch) return new Date(Number.NaN);
  const year = yearMatch[1]
    ? Number.parseInt(yearMatch[1], 10)
    : Number.parseInt(yearMatch[2], 10) * 100;
  const rest = text.slice((yearMatch[1] || yearMatch[2]).length);
  const m = rest.match(DATE_RE);
  if (!m) return new Date(Number.NaN);

  if (m[4]) {
    const wk = unit(m[4]);
    const weekday = unit(m[5]) - 1;
    if (wk < 1 || wk > 53 || weekday < 0 || weekday > 6) return new Date(Number.NaN);
    const date = new Date(0);
    date.setUTCFullYear(year, 0, 4);
    const fourth = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + (wk - 1) * 7 + weekday + 1 - fourth);
    return date;
  }

  const ordinalDay = unit(m[1]);
  const monthIndex = unit(m[2]) - 1;
  const day = unit(m[3]);
  const days = MONTH_DAYS[monthIndex] || (isLeap(year) ? 29 : 28);
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > days) return new Date(Number.NaN);
  if (ordinalDay < 1 || ordinalDay > (isLeap(year) ? 366 : 365)) return new Date(Number.NaN);
  const date = new Date(0);
  date.setUTCFullYear(year, monthIndex, Math.max(ordinalDay, day));
  return date;
}

/** Reads an ISO 8601 string. Without an offset the time is local, as in date-fns. */
export function parseISO(text: string): Date {
  const invalid = () => new Date(Number.NaN);
  const pieces = text.split(/[T ]/);
  if (pieces.length > 2) return invalid();

  let datePart: string | undefined;
  let timeString: string | undefined;
  if (/:/.test(pieces[0])) {
    timeString = pieces[0];
  } else {
    datePart = pieces[0];
    timeString = pieces[1];
    if (/[Z ]/i.test(datePart)) {
      datePart = text.split(/[Z ]/i)[0];
      timeString = text.substr(datePart.length, text.length);
    }
  }

  let timePart: string | undefined;
  let zonePart: string | undefined;
  if (timeString) {
    const token = /([Z+-].*)$/.exec(timeString);
    if (token) {
      timePart = timeString.replace(token[1], "");
      zonePart = token[1];
    } else {
      timePart = timeString;
    }
  }

  if (!datePart) return invalid();
  const date = parseDatePart(datePart);
  if (Number.isNaN(+date)) return invalid();

  let time = 0;
  if (timePart) {
    const m = timePart.match(TIME_RE);
    if (!m) return invalid();
    const h = timeUnit(m[1]);
    const min = timeUnit(m[2]);
    const sec = timeUnit(m[3]);
    const valid =
      h === 24
        ? min === 0 && sec === 0
        : sec >= 0 && sec < 60 && min >= 0 && min < 60 && h >= 0 && h < 25;
    if (!valid) return invalid();
    time = h * 3_600_000 + min * 60_000 + sec * 1000;
  }

  if (zonePart) {
    let offset = 0;
    if (zonePart !== "Z") {
      const m = zonePart.match(ZONE_RE);
      if (m) {
        const minutes = (m[3] && Number.parseInt(m[3], 10)) || 0;
        if (minutes < 0 || minutes > 59) return invalid();
        offset =
          (m[1] === "+" ? -1 : 1) * (Number.parseInt(m[2], 10) * 3_600_000 + minutes * 60_000);
      }
    }
    return new Date(+date + time + offset);
  }

  const utc = new Date(+date + time);
  const local = new Date(0);
  local.setFullYear(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
  local.setHours(
    utc.getUTCHours(),
    utc.getUTCMinutes(),
    utc.getUTCSeconds(),
    utc.getUTCMilliseconds(),
  );
  return local;
}
