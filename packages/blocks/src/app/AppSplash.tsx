"use client";

import { Column, LogoLoader, MascotLoader, Spinner } from "@once-ui-system/core";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { AppEntrySpec, AppIdentity } from "./manifest.js";
import { appEntry } from "./resolve.js";

export interface AppSplashProps {
  /** app.json's `app`: its name seeds the mascot, its logo (an SVG) draws in. */
  app: AppIdentity;
  /** app.json's `entry`: `splash` picks the loader, `minSplash` its least time. */
  entry?: AppEntrySpec;
  /**
   * Called once the splash has played its least time and `ready` holds: move
   * to the app here (`router.replace(home)`). Prefetch that page as the splash
   * starts, so the move is instant.
   */
  onComplete: () => void;
  /** Hold the splash while the app still loads what its first page needs. True by default. */
  ready?: boolean;
  /** A line under the mascot when the wait runs long. */
  status?: ReactNode;
}

const seedOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/**
 * The page an app shows while it opens: the app's mascot hopping, its logo
 * drawing in, or a spinner, on an empty page, by app.json's `entry.splash`.
 * Pass app.json's `app` and `entry`. With `splash: false` it calls `onComplete` at once and draws nothing.
 */
export function AppSplash({
  app,
  entry: entryProp,
  onComplete,
  ready = true,
  status,
}: AppSplashProps) {
  const entry = appEntry({ entry: entryProp });
  const kind = entry.splash === "logo" && !app.logo ? "spinner" : entry.splash;
  const [waited, setWaited] = useState(kind === false);
  const [drawn, setDrawn] = useState(kind !== "logo");
  const finished = useRef(false);
  const complete = useRef(onComplete);
  complete.current = onComplete;

  useEffect(() => {
    if (kind === false) return;
    const id = window.setTimeout(() => setWaited(true), entry.minSplash);
    return () => window.clearTimeout(id);
  }, [kind, entry.minSplash]);

  const done = waited && ready && drawn;
  // The mascot lands first and calls back itself; the others finish here.
  useEffect(() => {
    if (!done || kind === "mascot" || finished.current) return;
    finished.current = true;
    complete.current();
  }, [done, kind]);

  if (kind === false) return null;
  return (
    <Column
      position="fixed"
      top="0"
      left="0"
      right="0"
      bottom="0"
      zIndex={10}
      center
      background="page"
      aria-busy="true"
    >
      {kind === "mascot" ? (
        <MascotLoader
          seed={seedOf(app.name)}
          done={done}
          status={status}
          onComplete={() => {
            if (finished.current) return;
            finished.current = true;
            complete.current();
          }}
        />
      ) : kind === "logo" ? (
        <LogoLoader src={app.logo} height={40} onComplete={() => setDrawn(true)} />
      ) : (
        <Spinner size="l" />
      )}
    </Column>
  );
}
