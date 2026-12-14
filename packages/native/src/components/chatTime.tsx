import { type ReactNode, useEffect, useState } from "react";

/**
 * A chat time is either a `Date`, which the chat components format, or
 * anything else, which they render as given ("Just now", a string the server
 * already formatted).
 */
export type ChatTime = Date | ReactNode;

/**
 * How a `Date` reads: `"clock"` is the time of day ("8:51 AM"), `"relative"`
 * a short distance from now that keeps itself current ("now", "2m", "1h",
 * then the date).
 */
export type ChatTimeFormat = "clock" | "relative";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/**
 * Hours and minutes for a message; for a conversation list (`relative`), the
 * time today, the weekday within the last week, and the date before that.
 */
export function formatChatTime(date: Date, relative = false, now = new Date()): string {
  if (!relative || sameDay(date, now)) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  const days = (now.getTime() - date.getTime()) / DAY;
  if (days > 0 && days < 7) return date.toLocaleDateString([], { weekday: "short" });
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

const NARROW: [string, number][] = [
  ["week", WEEK],
  ["day", DAY],
  ["hour", HOUR],
  ["minute", MINUTE],
];
const SHORT_UNIT: Record<string, string> = { week: "w", day: "d", hour: "h", minute: "m" };

/**
 * Core's narrow relative time: "now", "5m", "3h", "2d", "3w", then the date.
 * Uses `Intl` where the engine has it, and English letters where it does not
 * (older Hermes builds lack unit formatting).
 */
export function formatRelativeChatTime(date: Date, now = Date.now()): string {
  const distance = now - date.getTime();
  if (Number.isNaN(distance)) return "";
  if (Math.abs(distance) < MINUTE) {
    try {
      return new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }).format(0, "second");
    } catch {
      return "now";
    }
  }
  if (distance < 0 || distance >= 4 * WEEK) {
    const sameYear = date.getFullYear() === new Date(now).getFullYear();
    return date.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      ...(sameYear ? {} : { year: "numeric" }),
    });
  }
  const [unit, size] = NARROW.find(([, s]) => distance >= s) as [string, number];
  const count = Math.floor(distance / size);
  try {
    return new Intl.NumberFormat(undefined, {
      style: "unit",
      unit,
      unitDisplay: "narrow",
    }).format(count);
  } catch {
    return `${count}${SHORT_UNIT[unit]}`;
  }
}

/** How long until the relative wording of `date` changes. */
function nextChange(date: Date, now: number) {
  const distance = now - date.getTime();
  if (distance < HOUR) return MINUTE - (Math.max(distance, 0) % MINUTE);
  if (distance < DAY) return HOUR - (distance % HOUR);
  return DAY - (distance % DAY);
}

/** "2m", re-rendered when the wording would change. */
function LiveRelativeTime({ date }: { date: Date }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setTimeout(() => setNow(Date.now()), nextChange(date, now));
    return () => clearTimeout(timer);
  }, [date, now]);
  return <>{formatRelativeChatTime(date, now)}</>;
}

/** A `Date` formatted for a message or a conversation list; anything else as given. */
export function renderChatTime(
  time: ChatTime,
  relative = false,
  format: ChatTimeFormat = "clock",
): ReactNode {
  if (time instanceof Date) {
    if (format === "relative") return <LiveRelativeTime date={time} />;
    return formatChatTime(time, relative);
  }
  return time;
}
