"use client";

import { type RefObject, useEffect, useRef } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The files on a paste, from `clipboardData.files` or, where a browser only
 * fills `items`, from those. A screenshot pasted from the clipboard arrives
 * as `image.png` every time, so a generic name becomes `pasted-<date>-<time>`.
 */
export function filesFromClipboard(
  data: Pick<DataTransfer, "files" | "items"> | null,
  now: Date = new Date(),
): File[] {
  if (!data) return [];
  let files = Array.from(data.files ?? []);
  if (files.length === 0 && data.items) {
    files = Array.from(data.items)
      .filter((item) => item.kind === "file")
      .map((item) => item.getAsFile())
      .filter((file): file is File => file !== null);
  }
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(
    now.getHours(),
  )}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return files.map((file, i) => {
    if (!/^image\.\w+$/i.test(file.name) && file.name !== "") return file;
    const extension = file.type.split("/")[1]?.replace("jpeg", "jpg") ?? "png";
    const suffix = files.length > 1 ? `-${i + 1}` : "";
    return new File([file], `pasted-${stamp}${suffix}.${extension}`, {
      type: file.type,
      lastModified: file.lastModified,
    });
  });
}

/**
 * Where a paste counts for a component:
 * - `focus`: focus or the pointer is inside the component.
 * - `dialog`: also anywhere in the dialog around it, or with nothing focused
 *   on the page (the paste lands on `body`).
 */
export type PasteScope = "focus" | "dialog";

/**
 * Calls `onFiles` with the files of a paste that lands in `scope`. Text pastes
 * pass through untouched. The first component to take a paste marks it
 * handled, so a MediaUpload inside a MediaLibrary never uploads it twice.
 */
export function usePasteFiles(
  rootRef: RefObject<HTMLElement | null>,
  onFiles: (files: File[]) => void,
  { enabled = true, scope = "focus" }: { enabled?: boolean; scope?: PasteScope } = {},
) {
  const onFilesRef = useRef(onFiles);
  onFilesRef.current = onFiles;
  const hovered = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root) return;
    const enter = () => {
      hovered.current = true;
    };
    const leave = () => {
      hovered.current = false;
    };
    const inScope = (target: EventTarget | null) => {
      if (!(target instanceof Node)) return hovered.current;
      if (root.contains(target) || hovered.current) return true;
      if (scope !== "dialog") return false;
      if (target === document.body || target === document.documentElement) return true;
      const dialog = root.closest('[role="dialog"], dialog');
      return Boolean(dialog?.contains(target));
    };
    const handle = (event: ClipboardEvent) => {
      if (event.defaultPrevented || !inScope(event.target)) return;
      const files = filesFromClipboard(event.clipboardData);
      if (files.length === 0) return;
      event.preventDefault();
      onFilesRef.current(files);
    };
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    document.addEventListener("paste", handle);
    return () => {
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      document.removeEventListener("paste", handle);
      hovered.current = false;
    };
  }, [rootRef, enabled, scope]);
}
