"use client";

import { FileTree, type FileTreeItem } from "@once-ui-system/core";

const items: FileTreeItem[] = [
  { id: "uploads", name: "uploads", type: "folder", lazy: true, children: [] },
  { id: "exports", name: "exports", type: "folder", lazy: true, children: [] },
];

/** Two lazy folders whose files arrive after a short wait, like a bucket listing. */
export function FileTreeLazyExample() {
  return (
    <FileTree
      items={items}
      loadChildren={(folder) =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve([
                {
                  id: `${folder.id}-12`,
                  name: `${folder.name}-2026-12.csv`,
                  type: "file",
                  icon: "document",
                },
                {
                  id: `${folder.id}-11`,
                  name: `${folder.name}-2026-11.csv`,
                  type: "file",
                  icon: "document",
                },
              ]),
            900,
          ),
        )
      }
    />
  );
}
