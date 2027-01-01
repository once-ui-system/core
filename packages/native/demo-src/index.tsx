import { createRoot } from "react-dom/client";
import { App } from "./App";

const theme = new URLSearchParams(location.search).get("theme") === "light" ? "light" : "dark";
const param = new URLSearchParams(location.search).get("screen");
const screen =
  param === "order" ||
  param === "sheet" ||
  param === "menu" ||
  param === "stats" ||
  param === "code" ||
  param === "shell" ||
  param === "drawer" ||
  param === "form" ||
  param === "form-errors" ||
  param === "calendar" ||
  param === "table" ||
  param === "assistant" ||
  param === "post" ||
  param === "settings" ||
  param === "chat" ||
  param === "inbox" ||
  param === "workspaces" ||
  param === "inputs" ||
  param === "photos" ||
  param === "photo-viewer" ||
  param === "gallery" ||
  param === "colors" ||
  param === "reorder" ||
  param === "scopes" ||
  param === "feed" ||
  param === "emoji" ||
  param === "charts" ||
  param === "project" ||
  param === "hungarian" ||
  param === "updates" ||
  param === "updates-open" ||
  param === "faq" ||
  param === "concierge"
    ? param
    : "card";
const root = document.getElementById("root");
if (root) createRoot(root).render(<App theme={theme} screen={screen} />);
