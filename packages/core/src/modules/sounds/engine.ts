/** The sounds every app has. An app adds its own by name through `sounds`. */
export type SoundName = "message" | "notification" | "success" | "error";

/**
 * What became of a `play()`:
 *
 * - `played`
 * - `off`: the person has not turned sounds on, or the app silenced this one
 * - `viewing`: they are looking at what it is about
 * - `merged`: another one played a moment ago, here or in another tab
 * - `repeat`: this `id` was already dealt with, here or in another tab
 * - `blocked`: the browser wants a click or a key press on the page first
 * - `failed`: the file did not load
 */
export type SoundResult = "played" | "off" | "viewing" | "merged" | "repeat" | "blocked" | "failed";

export interface PlayOptions {
  /** The event's own id, so that a second tab or a second poll stays quiet about it. */
  id?: string;
  /** What it is about, such as a conversation's id: silent while a `useSoundViewing` names it. */
  about?: string;
}

/** A file's URL, or `false` to keep one silent. */
export type SoundSources = Partial<Record<SoundName, string | false>> &
  Record<string, string | false | undefined>;

export interface SoundPreferences {
  on: boolean;
  /** 0 to 100. */
  volume: number;
}

/** Sounds this close together become one. */
const MERGE_MS = 2000;
/** How many event ids are remembered. */
const REMEMBERED = 100;
/** How long a sound waits for the browser to let audio start. */
const UNLOCK_MS = 250;

export const DEFAULT_PREFERENCES: SoundPreferences = { on: false, volume: 70 };

export function readPreferences(key: string): SoundPreferences {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    return {
      on: saved?.on === true,
      volume:
        typeof saved?.volume === "number"
          ? Math.min(100, Math.max(0, saved.volume))
          : DEFAULT_PREFERENCES.volume,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

interface Heard {
  at: Record<string, number>;
  ids: string[];
}

function readHeard(key: string): Heard {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    return { at: saved?.at ?? {}, ids: Array.isArray(saved?.ids) ? saved.ids : [] };
  } catch {
    return { at: {}, ids: [] };
  }
}

/** A message and the notification about it are one event to the ear. */
const groupOf = (name: string) =>
  name === "message" || name === "notification" ? "incoming" : name;

const locks = () => (typeof navigator === "undefined" ? undefined : navigator.locks);

/** Whether the page may start audio: someone has clicked or typed on it. */
const activated = () => navigator.userActivation?.hasBeenActive ?? false;

export class SoundEngine {
  private context: AudioContext | null = null;
  private readonly buffers = new Map<string, Promise<AudioBuffer>>();
  /** Memory for browsers that refuse storage. */
  private heard: Heard = { at: {}, ids: [] };
  private readonly viewing = new Map<string, number>();
  sources: SoundSources = {};

  constructor(private readonly key: string) {}

  /** Starts audio and loads the sounds. Call it from a click or a key press. */
  unlock() {
    if (!this.context) {
      if (typeof AudioContext === "undefined") return;
      this.context = new AudioContext();
      for (const name of ["message", "notification", "success", "error"]) {
        this.load(name)?.catch(() => {});
      }
    }
    // iOS stops audio after a call or a locked screen; the next tap starts it again.
    if (this.context.state !== "running") this.context.resume().catch(() => {});
  }

  close() {
    this.context?.close().catch(() => {});
    this.context = null;
    this.buffers.clear();
  }

  private load(name: string): Promise<AudioBuffer> | null {
    const context = this.context;
    const own = this.sources[name];
    if (!context || own === false) return null;
    const cacheKey = own ?? name;
    let buffer = this.buffers.get(cacheKey);
    if (!buffer) {
      buffer = this.bytes(name, own).then((data) => context.decodeAudioData(data));
      this.buffers.set(cacheKey, buffer);
      // A file that failed is tried again next time.
      buffer.catch(() => this.buffers.delete(cacheKey));
    }
    return buffer;
  }

  private async bytes(name: string, own: string | undefined): Promise<ArrayBuffer> {
    if (own) {
      const response = await fetch(own);
      if (!response.ok) throw new Error(`Sound "${name}" answered ${response.status}`);
      return response.arrayBuffer();
    }
    const { soundFiles } = await import("./soundFiles.js");
    const file = soundFiles[name as SoundName];
    if (!file) throw new Error(`No sound is named "${name}"`);
    // Read here rather than fetched: a strict connect-src refuses data: URLs.
    const binary = atob(file.slice(file.indexOf(",") + 1));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0)).buffer;
  }

  private async running(): Promise<boolean> {
    if (!this.context && activated()) this.unlock();
    const context = this.context;
    if (!context) return false;
    if (context.state === "running") return true;
    // resume() stays pending for as long as the browser refuses.
    await Promise.race([
      context.resume().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, UNLOCK_MS)),
    ]);
    return (context.state as string) === "running";
  }

  /** Someone is looking at `about` in this tab, until the returned function is called. */
  view(about: string): () => void {
    this.viewing.set(about, (this.viewing.get(about) ?? 0) + 1);
    // Held as a lock so that other tabs can see it; a closed tab lets go of it.
    let release: () => void = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    locks()
      ?.request(`${this.key}:viewing:${about}`, { mode: "shared" }, () => held)
      .catch(() => {});
    return () => {
      const left = (this.viewing.get(about) ?? 1) - 1;
      if (left > 0) this.viewing.set(about, left);
      else this.viewing.delete(about);
      release();
    };
  }

  private async isViewed(about: string): Promise<boolean> {
    if (this.viewing.has(about)) return true;
    try {
      const state = await locks()?.query();
      return !!state?.held?.some((lock) => lock.name === `${this.key}:viewing:${about}`);
    } catch {
      return false;
    }
  }

  /** Decides, one tab at a time, whether this one makes the sound. */
  private async claim(name: string, { id, about }: PlayOptions): Promise<SoundResult> {
    const decide = async (): Promise<SoundResult> => {
      const heardKey = `${this.key}:heard`;
      const stored = readHeard(heardKey);
      const heard = stored.ids.length || Object.keys(stored.at).length ? stored : this.heard;
      if (id !== undefined && heard.ids.includes(id)) return "repeat";
      const group = groupOf(name);
      const since = Date.now() - (heard.at[group] ?? 0);
      let result: SoundResult = "played";
      if (about !== undefined && (await this.isViewed(about))) result = "viewing";
      // A clock set back makes `since` negative: that is no reason for silence.
      else if (since >= 0 && since < MERGE_MS) result = "merged";
      this.heard = {
        at: result === "played" ? { ...heard.at, [group]: Date.now() } : heard.at,
        ids: id === undefined ? heard.ids : [...heard.ids, id].slice(-REMEMBERED),
      };
      try {
        localStorage.setItem(heardKey, JSON.stringify(this.heard));
      } catch {
        // Storage is blocked: this tab still remembers for itself.
      }
      return result;
    };
    const manager = locks();
    if (!manager) return decide();
    try {
      return await manager.request(`${this.key}:claim`, decide);
    } catch {
      return decide();
    }
  }

  private start(buffer: AudioBuffer, volume: number) {
    const context = this.context;
    if (!context) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    gain.gain.value = volume / 100;
    source.buffer = buffer;
    source.connect(gain).connect(context.destination);
    source.start();
  }

  async play(
    name: string,
    volume: number,
    options: PlayOptions & { /** Skips every rule: a person asked to hear it. */ sample?: boolean },
  ): Promise<SoundResult> {
    if (volume <= 0 || this.sources[name] === false) return "off";
    // Asked before the claim: a tab that may not make a sound leaves the
    // event to one that may.
    if (!(await this.running())) return "blocked";
    let buffer: AudioBuffer | null;
    try {
      buffer = await this.load(name);
    } catch (error) {
      console.warn(`[once-ui] ${error instanceof Error ? error.message : "A sound failed"}`);
      return "failed";
    }
    if (!buffer) return "failed";
    const result = options.sample ? "played" : await this.claim(name, options);
    if (result === "played") this.start(buffer, volume);
    return result;
  }
}
