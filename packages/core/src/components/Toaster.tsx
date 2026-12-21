"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLayout } from "../contexts/LayoutProvider.js";
import { ToastPosition, Tone } from "../types.js";
import classNames from "../utils/cx.js";
import { Column } from "./Column.js";
import { Row } from "./Row.js";
import type { Toast as ToastComponent } from "./Toast.js";
import styles from "./Toaster.module.scss";

interface ToasterProps {
  toasts: {
    id: string;
    tone: Tone;
    message: React.ReactNode;
    action?: React.ReactNode;
    duration?: number;
  }[];
  removeToast: (id: string) => void;
  xl?: ToastPosition;
  l?: ToastPosition;
  m?: ToastPosition;
  s?: ToastPosition;
  xs?: ToastPosition;
}

/**
 * Toast (with its IconButton, Tooltip and floating-ui) loads after the page,
 * not with it: the region below is all a page needs until a toast shows, and
 * it must be there before the first one so it is announced. The module starts
 * loading as the Toaster mounts, so it is in by the time anything adds a toast.
 */
let LoadedToast: typeof ToastComponent | null = null;
let loading: Promise<typeof ToastComponent> | null = null;
export const loadToast = (): Promise<typeof ToastComponent> => {
  loading ??= import("./Toast.js").then((m) => {
    LoadedToast = m.Toast;
    return m.Toast;
  });
  return loading;
};

const Toaster = ({
  ref,
  toasts,
  removeToast,
  xl,
  l,
  m,
  s,
  xs,
}: ToasterProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const [mounted, setMounted] = useState(false);
  const { currentBreakpoint } = useLayout();

  const [Toast, setToast] = useState<typeof ToastComponent | null>(() => LoadedToast);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  // The region above is in the page from the start, so screen readers hear the
  // first toast; the component that draws it is fetched when that toast arrives.
  const hasToasts = toasts.length > 0;
  useEffect(() => {
    if (!hasToasts || Toast) return;
    let live = true;
    loadToast().then((loaded) => live && setToast(() => loaded));
    return () => {
      live = false;
    };
  }, [hasToasts, Toast]);

  if (!mounted) return null;

  const getCascadedPosition = (): ToastPosition => {
    const breakpointOrder = ["xl", "l", "m", "s", "xs"];
    const breakpointProps = { xl, l, m, s, xs };
    const currentIndex = breakpointOrder.indexOf(currentBreakpoint);

    let activePosition: ToastPosition = "bottom";

    if (currentIndex === -1) return activePosition;

    for (let i = 0; i <= currentIndex; i++) {
      const bp = breakpointOrder[i] as keyof typeof breakpointProps;
      if (breakpointProps[bp]) {
        activePosition = breakpointProps[bp] as ToastPosition;
      }
    }

    return activePosition;
  };

  const actualPosition = getCascadedPosition();
  const isTop = actualPosition === "top";

  return createPortal(
    <Column
      zIndex={10}
      fillWidth
      maxWidth="32rem"
      position="fixed"
      className={classNames(styles.toastContainer, styles[actualPosition])}
      // One polite live region that is on the page before the first toast:
      // a region inserted together with its text is often not read at all.
      // Toasts are added to it, so each is announced once as it appears; a
      // danger toast is still its own alert and interrupts.
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      aria-relevant="additions text"
      // Stays clickable under an open Dialog or Drawer: a toast's action
      // (Undo, Try again) must work while one is open. See useOverlay.
      data-overlay-exempt=""
    >
      {Toast &&
        toasts.map((toast, index, array) => {
          const reverseIndex = array.length - 1 - index;
          const yDirection = isTop ? -1 : 1;

          return (
            <Row
              padding="4"
              fillWidth
              position="absolute"
              key={toast.id}
              className={classNames(styles.toastWrapper, styles[actualPosition])}
              style={{
                transformOrigin: isTop ? "top center" : "bottom center",
                transform: `scale(${1 - reverseIndex * 0.05}) translateY(${yDirection * (1 - reverseIndex * 10)}%)`,
                opacity: reverseIndex === 0 ? 1 : 0.9,
              }}
            >
              <Toast
                className={classNames(styles.toastAnimation, styles[`animation-${actualPosition}`])}
                tone={toast.tone}
                onClose={() => removeToast(toast.id)}
                action={toast.action}
                duration={toast.duration}
                announce={toast.tone === "danger"}
              >
                {toast.message}
              </Toast>
            </Row>
          );
        })}
    </Column>,
    document.body,
  );
};

Toaster.displayName = "Toaster";

export { Toaster };
