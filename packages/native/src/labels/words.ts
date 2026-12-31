import type { ChatMessageStatus } from "../components/ChatMessage";
import type { MascotState } from "../components/mascot/pose";

/** The words of components that have no `labels` prop of their own. */
export interface ComponentWords {
  avatar: { name: (name?: string) => string };
  breadcrumbs: { more: (count: number) => string };
  carousel: { previous: string; next: string; slide: (position: number) => string };
  /** BarChart, LineChart, PieChart, BreakdownList, Sparkline and the gauges. */
  charts: {
    empty: string;
    error: string;
    /** An empty BreakdownList or Sparkline. */
    noData: string;
    /** BreakdownList's row for everything past its `limit`. */
    other: string;
    gauge: string;
    /** What a Sparkline is read out as. `low` is left out when an end is the lowest. */
    trend: (from: string, to: string, high: string, low?: string) => string;
    /** A Sparkline of one value. */
    value: (value: string) => string;
  };
  /** ChatComposer, ChatMessage, ChatMessageList and TypingIndicator. */
  chat: {
    placeholder: string;
    message: string;
    send: string;
    attach: string;
    removeAttachment: (fileName: string) => string;
    messages: string;
    jump: string;
    typing: string;
    status: Record<ChatMessageStatus, string>;
    retry: string;
    react: string;
    showActions: string;
  };
  codeBlock: { copy: string; copied: string; reload: string };
  conversationItem: { unread: (count: number | true) => string; typing: string };
  /** The button that puts away a Toast or a Feedback. */
  feedback: { hide: string; close: string };
  form: { errors: string };
  infoTip: { label: string };
  /** Input's and PasswordInput's eye. */
  input: { showPassword: string; hidePassword: string };
  /** What a screen reader calls the assistant, by state. */
  mascot: Record<MascotState, string>;
  notificationBell: { label: string; unread: (count: number) => string };
  numberInput: { decrease: string; increase: string };
  /** Dialog, Drawer, menus, HoverCard and InfoTip: the close button and the backdrop. */
  overlay: { close: string };
  reactions: { add: string; group: string };
  searchInput: { placeholder: string; clear: string };
  /** Spinner, LogoSpinner and Skeleton. */
  spinner: { loading: string };
  /** TabBarMore, and what is read out after a TabBarItem with a count. */
  tabBar: { more: string; unread: (count: number) => string };
  tag: { remove: (tag?: string) => string };
  workingIndicator: { label: string };
}

export const WORDS: ComponentWords = {
  avatar: { name: (name) => (name ? `Avatar ${name}` : "Avatar") },
  breadcrumbs: { more: (count) => `Show ${count} more` },
  carousel: {
    previous: "Previous slide",
    next: "Next slide",
    slide: (position) => `Slide ${position}`,
  },
  charts: {
    empty: "No data available for the selected period",
    error: "An error occurred while fetching data",
    noData: "No data yet",
    other: "Other",
    gauge: "Gauge",
    trend: (from, to, high, low) =>
      `Trend from ${from} to ${to}, high ${high}${low === undefined ? "" : `, low ${low}`}`,
    value: (value) => `Value ${value}`,
  },
  chat: {
    placeholder: "Write a message",
    message: "Message",
    send: "Send",
    attach: "Attach files",
    removeAttachment: (fileName) => `Remove ${fileName}`,
    messages: "Messages",
    jump: "Jump to latest",
    typing: "Typing",
    status: {
      sending: "Sending…",
      sent: "Sent",
      delivered: "Delivered",
      read: "Read",
      failed: "Not sent",
    },
    retry: "Retry",
    react: "React",
    showActions: "Show actions",
  },
  codeBlock: { copy: "Copy code", copied: "Copied", reload: "Reload" },
  conversationItem: {
    unread: (count) =>
      count === true ? "Unread" : `${count} unread ${count === 1 ? "message" : "messages"}`,
    typing: "typing…",
  },
  feedback: { hide: "Hide", close: "Close alert" },
  form: { errors: "Check the highlighted fields" },
  infoTip: { label: "More information" },
  input: { showPassword: "Show password", hidePassword: "Hide password" },
  mascot: {
    idle: "Assistant",
    listening: "Assistant, listening",
    thinking: "Assistant, thinking",
    speaking: "Assistant, speaking",
    sleeping: "Assistant, asleep",
  },
  notificationBell: { label: "Notifications", unread: (count) => `${count} unread` },
  numberInput: { decrease: "Decrement value", increase: "Increment value" },
  overlay: { close: "Close" },
  reactions: { add: "Add reaction", group: "Reactions" },
  searchInput: { placeholder: "Search", clear: "Clear search" },
  spinner: { loading: "Loading" },
  tabBar: { more: "More", unread: (count) => `${count} unread` },
  tag: { remove: (tag) => (tag ? `Remove ${tag}` : "Remove") },
  workingIndicator: { label: "Working" },
};
