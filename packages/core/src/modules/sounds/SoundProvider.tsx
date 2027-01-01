"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DEFAULT_PREFERENCES,
  type PlayOptions,
  readPreferences,
  SoundEngine,
  type SoundName,
  type SoundPreferences,
  type SoundResult,
  type SoundSources,
} from "./engine.js";

interface SoundContextValue extends SoundPreferences {
  /**
   * Plays a sound, unless a rule keeps it quiet; the answer says which. Safe
   * to call for every event: it is silent until the person turns sounds on.
   */
  play: (name: SoundName | (string & {}), options?: PlayOptions) => Promise<SoundResult>;
  /** Plays a sound for someone choosing one, whatever the rules and the switch say. */
  sample: (name?: SoundName | (string & {})) => Promise<SoundResult>;
  /** Call it from a click: that is also what lets the browser play. */
  setOn: (on: boolean) => void;
  /** 0 to 100. */
  setVolume: (volume: number) => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);
const EngineContext = createContext<SoundEngine | null>(null);

interface SoundProviderProps {
  children?: ReactNode;
  /**
   * The app's own files by name, in place of the built-in four or beside
   * them: `{ message: "/sounds/ping.mp3", order: "/sounds/till.mp3" }`.
   * `false` keeps one silent.
   */
  sounds?: SoundSources;
  /**
   * Where the choice is kept in this browser. Add the person's id when
   * several people sign in on one computer.
   */
  storageKey?: string;
}

/**
 * Optional sounds for messages, notifications, success and errors. Off until
 * the person turns them on (see `SoundSettings`), and nothing loads before.
 * A sound comes on top of something visible and never stands in for it:
 * browsers and phones can silence it at any time.
 */
function SoundProvider({
  children,
  sounds,
  storageKey = "once-ui-sounds",
}: SoundProviderProps) {
  const engine = useMemo(() => new SoundEngine(storageKey), [storageKey]);
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const latest = useRef(preferences);
  latest.current = preferences;
  engine.sources = sounds ?? {};

  // Read after mounting, so the server and the first render agree. Another
  // tab's change arrives as a storage event.
  useEffect(() => {
    setPreferences(readPreferences(storageKey));
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) {
        setPreferences(readPreferences(storageKey));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storageKey]);

  // Browsers allow audio only from a click or a key press, once per page.
  useEffect(() => {
    if (!preferences.on) return;
    const unlock = () => engine.unlock();
    if (navigator.userActivation?.hasBeenActive) unlock();
    window.addEventListener("pointerup", unlock, { capture: true, passive: true });
    window.addEventListener("keydown", unlock, { capture: true });
    return () => {
      window.removeEventListener("pointerup", unlock, { capture: true });
      window.removeEventListener("keydown", unlock, { capture: true });
      engine.close();
    };
  }, [engine, preferences.on]);

  const save = useCallback(
    (change: Partial<SoundPreferences>) => {
      const next = { ...latest.current, ...change };
      latest.current = next;
      setPreferences(next);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Storage is blocked: the choice lasts until the page closes.
      }
    },
    [storageKey],
  );

  const play = useCallback<SoundContextValue["play"]>(
    async (name, options = {}) =>
      latest.current.on ? engine.play(name, latest.current.volume, options) : "off",
    [engine],
  );
  const sample = useCallback<SoundContextValue["sample"]>(
    (name = "message") => {
      engine.unlock();
      return engine.play(name, latest.current.volume, { sample: true });
    },
    [engine],
  );
  const setOn = useCallback(
    (on: boolean) => {
      if (on) engine.unlock();
      save({ on });
    },
    [engine, save],
  );
  const setVolume = useCallback(
    (volume: number) => save({ volume: Math.min(100, Math.max(0, volume)) }),
    [save],
  );

  const value = useMemo<SoundContextValue>(
    () => ({ ...preferences, play, sample, setOn, setVolume }),
    [preferences, play, sample, setOn, setVolume],
  );
  return (
    <EngineContext.Provider value={engine}>
      <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
    </EngineContext.Provider>
  );
}

SoundProvider.displayName = "SoundProvider";

/** The person's choice, and `play`. Needs a `SoundProvider` above it. */
function useSounds(): SoundContextValue {
  const context = useContext(SoundContext);
  if (!context) throw new Error("useSounds must be used within a SoundProvider");
  return context;
}

/**
 * Marks what is on screen, such as the open conversation: `play` stays quiet
 * about it, in every tab, while this window is visible and in focus.
 */
function useSoundViewing(about: string | null | undefined) {
  const engine = useContext(EngineContext);
  useEffect(() => {
    if (!engine || about === null || about === undefined) return;
    let stop: (() => void) | null = null;
    const update = () => {
      const looking = document.visibilityState === "visible" && document.hasFocus();
      if (looking && !stop) stop = engine.view(about);
      else if (!looking && stop) {
        stop();
        stop = null;
      }
    };
    update();
    document.addEventListener("visibilitychange", update);
    window.addEventListener("focus", update);
    window.addEventListener("blur", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("focus", update);
      window.removeEventListener("blur", update);
      stop?.();
    };
  }, [engine, about]);
}

export type { SoundContextValue, SoundProviderProps };
export { SoundProvider, useSounds, useSoundViewing };
