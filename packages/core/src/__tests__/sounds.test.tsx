import { act, render as rtlRender, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LabelsProvider } from "../components/LabelsProvider.js";
import { LayoutProvider } from "../contexts/index.js";
import { hu } from "../locales/hu.js";
import type { SoundContextValue } from "../modules/sounds/index.js";
import {
  SoundProvider,
  SoundSettings,
  useSounds,
  useSoundViewing,
} from "../modules/sounds/index.js";

/** What the browser's audio was asked to do. */
let started: number[] = [];
let allowed = true;
let contexts = 0;

class FakeAudioContext {
  state = allowed ? "running" : "suspended";
  destination = {};
  constructor() {
    contexts += 1;
  }
  resume() {
    if (!allowed) return new Promise<void>(() => {});
    this.state = "running";
    return Promise.resolve();
  }
  close() {
    return Promise.resolve();
  }
  decodeAudioData(data: ArrayBuffer) {
    return Promise.resolve({ size: data.byteLength });
  }
  createGain() {
    return { gain: { value: 1 }, connect: (to: unknown) => to };
  }
  createBufferSource() {
    let gain: { gain: { value: number } };
    return {
      buffer: null,
      connect(node: { gain: { value: number }; connect: (to: unknown) => unknown }) {
        gain = node;
        return node;
      },
      start: () => started.push(gain.gain.value),
    };
  }
}

const render = (ui: ReactNode) => rtlRender(<LayoutProvider>{ui}</LayoutProvider>);

let sounds: SoundContextValue;
function Grab() {
  sounds = useSounds();
  return null;
}
function Viewing({ about }: { about: string }) {
  useSoundViewing(about);
  return null;
}

const turnOn = () => localStorage.setItem("once-ui-sounds", '{"on":true,"volume":50}');
const play = async (...args: Parameters<SoundContextValue["play"]>) => {
  let result: string | undefined;
  await act(async () => {
    result = await sounds.play(...args);
  });
  return result;
};

beforeEach(() => {
  started = [];
  contexts = 0;
  allowed = true;
  localStorage.clear();
  vi.stubGlobal("AudioContext", FakeAudioContext);
  Object.defineProperty(navigator, "userActivation", {
    configurable: true,
    value: { hasBeenActive: true },
  });
  vi.spyOn(document, "hasFocus").mockReturnValue(true);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("sounds", () => {
  it("are off, and touch no audio, until a person turns them on", async () => {
    render(
      <SoundProvider>
        <Grab />
      </SoundProvider>,
    );
    expect(await play("message")).toBe("off");
    expect(contexts).toBe(0);
  });

  it("the switch turns them on, plays one, and is remembered", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <SoundProvider>
        <SoundSettings />
      </SoundProvider>,
    );
    expect(screen.getByRole("slider", { name: "Volume" })).toBeDisabled();
    await user.click(screen.getByRole("switch", { name: "Sounds" }));
    await waitFor(() => expect(started).toEqual([0.7]));
    unmount();
    render(
      <SoundProvider>
        <SoundSettings />
      </SoundProvider>,
    );
    expect(screen.getByRole("switch", { name: "Sounds" })).toBeChecked();
  });

  it("are named by the locale pack", () => {
    render(
      <LabelsProvider labels={hu}>
        <SoundProvider>
          <SoundSettings />
        </SoundProvider>
      </LabelsProvider>,
    );
    expect(screen.getByRole("switch", { name: "Hangok" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Hangerő" })).toBeInTheDocument();
  });

  it("several at once make one sound; an error is still heard", async () => {
    turnOn();
    render(
      <SoundProvider>
        <Grab />
      </SoundProvider>,
    );
    expect(await play("message")).toBe("played");
    expect(await play("message")).toBe("merged");
    expect(await play("notification")).toBe("merged");
    expect(await play("error")).toBe("played");
    expect(started).toEqual([0.5, 0.5]);
  });

  it("an event is dealt with once, also by a second tab and long after", async () => {
    turnOn();
    const now = vi.spyOn(Date, "now").mockReturnValue(1_000_000);
    render(
      <SoundProvider>
        <Grab />
      </SoundProvider>,
    );
    const first = sounds;
    render(
      <SoundProvider>
        <Grab />
      </SoundProvider>,
    );
    expect(sounds).not.toBe(first);
    expect(await first.play("notification", { id: "order-1" })).toBe("played");
    now.mockReturnValue(1_060_000);
    expect(await play("notification", { id: "order-1" })).toBe("repeat");
    expect(await play("notification", { id: "order-2" })).toBe("played");
  });

  it("stay quiet about what is on screen, and only while it is in focus", async () => {
    turnOn();
    render(
      <SoundProvider>
        <Grab />
        <Viewing about="anna" />
      </SoundProvider>,
    );
    expect(await play("message", { about: "anna", id: "1" })).toBe("viewing");
    expect(await play("message", { about: "mark", id: "2" })).toBe("played");
    vi.mocked(document.hasFocus).mockReturnValue(false);
    act(() => void window.dispatchEvent(new Event("blur")));
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 60_000);
    expect(await play("message", { about: "anna", id: "3" })).toBe("played");
  });

  it("a tab the browser keeps silent leaves the event to another", async () => {
    turnOn();
    allowed = false;
    render(
      <SoundProvider>
        <Grab />
      </SoundProvider>,
    );
    expect(await play("message", { id: "1" })).toBe("blocked");
    allowed = true;
    expect(await play("message", { id: "1" })).toBe("played");
  });

  it("take the app's own files, and `false` silences one", async () => {
    turnOn();
    const fetched = vi.fn(async (_url: string) => new Response(new ArrayBuffer(8)));
    vi.stubGlobal("fetch", fetched);
    render(
      <SoundProvider sounds={{ message: "/ping.mp3", order: "/till.mp3", success: false }}>
        <Grab />
      </SoundProvider>,
    );
    expect(await play("order")).toBe("played");
    expect(fetched.mock.calls.map(([url]) => url).sort()).toEqual(["/ping.mp3", "/till.mp3"]);
    expect(await play("success")).toBe("off");
  });

  it("survive broken storage", () => {
    localStorage.setItem("once-ui-sounds", "{oops");
    render(
      <SoundProvider>
        <SoundSettings />
      </SoundProvider>,
    );
    expect(screen.getByRole("switch", { name: "Sounds" })).not.toBeChecked();
  });
});
