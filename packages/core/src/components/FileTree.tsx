"use client";

import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { IconName } from "../icons.js";
import dirStyles from "../internal/Direction.module.scss";
import { readingKey } from "../internal/direction.js";
import { RenameField } from "../internal/RenameField.js";
import { RowMenu } from "../internal/RowMenu.js";
import { fromRowActions, hasMenu, isMenuKey } from "../internal/rowActions.js";
import { useControllableState } from "../internal/useControllableState.js";
import classNames from "../utils/cx.js";
import { Column } from "./Column.js";
import styles from "./FileTree.module.scss";
import { Flex } from "./Flex.js";
import { Icon } from "./Icon.js";
import box from "./SharedInteractiveStyles.module.scss";
import { Skeleton } from "./Skeleton.js";
import { Text } from "./Text.js";

export interface FileTreeFile {
  id: string;
  name: string;
  type: "file";
  icon?: IconName;
}

export interface FileTreeFolder {
  id: string;
  name: string;
  type: "folder";
  icon?: IconName;
  children: FileTreeItem[];
  /**
   * The folder's children come from `loadChildren` the first time it opens.
   * Leave `children` empty; once they have loaded, the tree keeps them.
   */
  lazy?: boolean;
}

export type FileTreeItem = FileTreeFile | FileTreeFolder;

/** A row's check state with `checkable`: a folder is `"mixed"` when some of
 *  its descendants are checked and some are not. */
export type FileTreeCheckState = "checked" | "unchecked" | "mixed";

/** The tree's own words, for another language. */
export interface FileTreeLabels {
  /** The tree's accessible name. Defaults to "File tree"; `aria-label` wins. */
  tree?: string;
  /** Shown when `items` is empty. Defaults to "No files"; `emptyState` wins. */
  empty?: string;
  /** Shown while a lazy folder loads. Defaults to "Loading". */
  loading?: string;
  /** Shown when a lazy folder fails to load. Defaults to "Couldn't load this folder". */
  loadError?: string;
  /** The button that tries a failed folder again. Defaults to "Retry". */
  retry?: string;
}

const DEFAULT_LABELS: Required<FileTreeLabels> = {
  tree: "File tree",
  empty: "No files",
  loading: "Loading",
  loadError: "Couldn't load this folder",
  retry: "Retry",
};

export interface FileTreeProps
  extends Omit<React.ComponentProps<typeof Column>, "children" | "onSelect"> {
  /** The root entries to display. IDs must be unique within the tree. */
  items: FileTreeItem[];
  /** Selected item ID. Pass `null` to clear selection. */
  selectedId?: string | null;
  /** Initial selection when `selectedId` is uncontrolled. */
  defaultSelectedId?: string;
  /** IDs of expanded folders. When omitted, expansion is uncontrolled. */
  expandedIds?: string[];
  /** Initial expanded folders when `expandedIds` is uncontrolled. */
  defaultExpandedIds?: string[];
  /** Called with the next `selectedId` and its item when the selection changes. */
  onSelectedIdChange?: (selectedId: string, item: FileTreeItem) => void;
  /** Called when an item is chosen (Enter, Space or a click), selected or not before. */
  onSelect?: (item: FileTreeItem) => void;
  /** Called with the next `expandedIds` after a folder opens or closes. Was `onExpandChange` in 2.x. */
  onExpandedIdsChange?: (expandedIds: string[], item: FileTreeFolder) => void;
  /** Called for pointer clicks on an item row. */
  onItemClick?: (item: FileTreeItem) => void;
  /** Replaces the default item label while keeping the built-in file/folder icon. */
  renderItem?: (
    item: FileTreeItem,
    state: { selected: boolean; expanded: boolean; depth: number },
  ) => React.ReactNode;
  /** Content shown when `items` is empty. */
  emptyState?: React.ReactNode;
  /** Show the loading state instead of the tree. */
  loading?: boolean;
  /** Replaces the default loading placeholder. */
  loadingState?: React.ReactNode;
  /** Accessible name for the tree. Defaults to "File tree". */
  "aria-label"?: string;
  /**
   * Row size. `m` (the default) is a 32px row in body text; `s` is a 28px
   * row in small text, for a sidebar of folders beside other content.
   */
  size?: "s" | "m";
  /**
   * Draw a checkbox on every row. Checking a folder checks everything in it;
   * a folder whose descendants are partly checked shows a dash. Space checks
   * the focused row, Enter still selects it.
   */
  checkable?: boolean;
  /**
   * The checked ids, controlled. Folders are included when everything in them
   * is checked, so the list says what the person sees.
   */
  checkedIds?: string[];
  /** Initially checked ids when `checkedIds` is uncontrolled. Checking a
   *  folder here checks its descendants too. */
  defaultCheckedIds?: string[];
  /** Called with the next checked ids and the row that was toggled. */
  onCheckedIdsChange?: (checkedIds: string[], item: FileTreeItem) => void;
  /**
   * Loads a `lazy` folder's children the first time it opens. A row shows a
   * spinner while it runs, and a Retry when it fails. A checked folder's
   * loaded children arrive checked.
   */
  loadChildren?: (folder: FileTreeFolder) => Promise<FileTreeItem[]>;
  /** The tree's own words, for another language. */
  labels?: FileTreeLabels;
  /**
   * A row's own actions, as Options: a "…" button at the end of the row opens
   * them, and so do a right-click and Shift+F10. The button shows on hover and
   * on the focused row, and always on touch. Return nothing for a row with none.
   */
  renderMenu?: (item: FileTreeItem) => React.ReactNode;
  /**
   * Lets people rename rows in place: a double-click, F2, or Rename in the
   * row's menu. Enter saves, Escape cancels, clicking away saves. Called with
   * the new name, trimmed; an empty or unchanged one is not reported.
   */
  onRename?: (item: FileTreeItem, name: string) => void;
  /** The row whose name is being edited, when the host owns it: a new folder that opens ready to name. */
  renamingId?: string | null;
  /** Called with the row whose name is being edited, or null once it ends. */
  onRenamingIdChange?: (renamingId: string | null) => void;
}

interface VisibleItem {
  item: FileTreeItem;
  depth: number;
  parentId?: string;
}

function flattenVisible(
  items: FileTreeItem[],
  expanded: Set<string>,
  childrenOf: (folder: FileTreeFolder) => FileTreeItem[],
  depth = 1,
  parentId?: string,
): VisibleItem[] {
  return items.flatMap((item) => [
    { item, depth, parentId },
    ...(item.type === "folder" && expanded.has(item.id)
      ? flattenVisible(childrenOf(item), expanded, childrenOf, depth + 1, item.id)
      : []),
  ]);
}

/**
 * Every row's check state, worked out from the leaves up. A file, or a folder
 * with nothing in it yet (a lazy folder before it loads), is checked when its
 * id is in `raw`; a folder with children follows them.
 */
function checkStates(
  items: FileTreeItem[],
  raw: Set<string>,
  childrenOf: (folder: FileTreeFolder) => FileTreeItem[],
): Map<string, FileTreeCheckState> {
  const states = new Map<string, FileTreeCheckState>();
  const walk = (item: FileTreeItem): FileTreeCheckState => {
    const children = item.type === "folder" ? childrenOf(item) : [];
    let state: FileTreeCheckState;
    if (children.length === 0) {
      state = raw.has(item.id) ? "checked" : "unchecked";
    } else {
      const own = children.map(walk);
      state = own.every((s) => s === "checked")
        ? "checked"
        : own.every((s) => s === "unchecked")
          ? "unchecked"
          : "mixed";
    }
    states.set(item.id, state);
    return state;
  };
  items.forEach(walk);
  return states;
}

/** The ids a set of states reports as checked, in tree order. */
const checkedOf = (states: Map<string, FileTreeCheckState>) =>
  Array.from(states).flatMap(([id, state]) => (state === "checked" ? [id] : []));

const FileTree = ({
  ref,
  items,
  selectedId,
  defaultSelectedId,
  expandedIds,
  defaultExpandedIds = [],
  onSelectedIdChange,
  onSelect,
  onExpandedIdsChange,
  onItemClick,
  renderItem,
  emptyState,
  loading = false,
  loadingState,
  className,
  style,
  "aria-label": ariaLabelProp,
  size = "m",
  checkable = false,
  checkedIds,
  defaultCheckedIds,
  onCheckedIdsChange,
  loadChildren,
  labels: labelsProp,
  renderMenu,
  onRename,
  renamingId,
  onRenamingIdChange,
  onKeyDown,
  ...columnProps
}: FileTreeProps) => {
  const [editingId, setEditingId] = useControllableState<string | null>({
    value: renamingId,
    defaultValue: null,
    onChange: onRenamingIdChange,
  });
  const [menuId, setMenuId] = useState<string | null>(null);
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const ariaLabel = ariaLabelProp ?? labels.tree;
  const [uncontrolledSelectedId, setUncontrolledSelectedId] = useState(defaultSelectedId ?? null);
  const [uncontrolledExpandedIds, setUncontrolledExpandedIds] = useState(defaultExpandedIds);
  const [activeId, setActiveId] = useState(selectedId ?? defaultSelectedId ?? items[0]?.id ?? null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const controlledExpansion = expandedIds !== undefined;
  const expanded = useMemo(
    () => new Set(controlledExpansion ? expandedIds : uncontrolledExpandedIds),
    [controlledExpansion, expandedIds, uncontrolledExpandedIds],
  );
  const currentSelectedId = selectedId === undefined ? uncontrolledSelectedId : selectedId;

  // Children a lazy folder loaded, and folders loading or failed.
  const [loaded, setLoaded] = useState<Record<string, FileTreeItem[]>>({});
  const [loadState, setLoadState] = useState<Record<string, "loading" | "error">>({});
  const childrenOf = useCallback(
    (folder: FileTreeFolder) =>
      folder.children.length > 0 ? folder.children : (loaded[folder.id] ?? []),
    [loaded],
  );
  const waitsToLoad = (folder: FileTreeFolder) =>
    Boolean(folder.lazy && loadChildren && folder.children.length === 0 && !loaded[folder.id]);
  const canOpen = (folder: FileTreeFolder) => childrenOf(folder).length > 0 || waitsToLoad(folder);

  // Check state. The raw set is what was asked for; the states follow the
  // tree, so a folder reads checked only while everything in it is.
  const controlledChecks = checkedIds !== undefined;
  const [uncontrolledChecked, setUncontrolledChecked] = useState<string[] | null>(null);
  const rawChecked = useMemo(
    () => new Set(controlledChecks ? checkedIds : (uncontrolledChecked ?? defaultCheckedIds ?? [])),
    [controlledChecks, checkedIds, uncontrolledChecked, defaultCheckedIds],
  );
  // A default naming a folder checks what is inside it, as a click would.
  const seededChecks = useMemo(() => {
    if (controlledChecks || uncontrolledChecked !== null || !defaultCheckedIds?.length)
      return rawChecked;
    const next = new Set(rawChecked);
    const add = (item: FileTreeItem, on: boolean) => {
      const checked = on || next.has(item.id);
      if (checked) next.add(item.id);
      if (item.type === "folder") for (const child of childrenOf(item)) add(child, checked);
    };
    for (const item of items) add(item, false);
    return next;
  }, [controlledChecks, uncontrolledChecked, defaultCheckedIds, rawChecked, items, childrenOf]);
  const checkState = useMemo(
    () => (checkable ? checkStates(items, seededChecks, childrenOf) : new Map()),
    [checkable, items, seededChecks, childrenOf],
  );
  const checkStateRef = useRef(checkState);
  checkStateRef.current = checkState;

  const commitChecks = (next: Set<string>, item: FileTreeItem) => {
    const ids = checkedOf(checkStates(items, next, childrenOf));
    if (!controlledChecks) setUncontrolledChecked(ids);
    onCheckedIdsChange?.(ids, item);
  };

  const toggleCheck = (item: FileTreeItem) => {
    const target = checkState.get(item.id) !== "checked";
    const next = new Set(seededChecks);
    const apply = (node: FileTreeItem) => {
      if (target) next.add(node.id);
      else next.delete(node.id);
      if (node.type === "folder") childrenOf(node).forEach(apply);
    };
    apply(item);
    commitChecks(next, item);
  };

  const loadingRef = useRef(new Set<string>());
  const load = (folder: FileTreeFolder) => {
    if (!loadChildren || loadingRef.current.has(folder.id)) return;
    loadingRef.current.add(folder.id);
    setLoadState((current) => ({ ...current, [folder.id]: "loading" }));
    loadChildren(folder).then(
      (children) => {
        loadingRef.current.delete(folder.id);
        setLoaded((current) => ({ ...current, [folder.id]: children }));
        setLoadState(({ [folder.id]: _done, ...rest }) => rest);
        // A folder checked before it loaded keeps everything in it checked.
        if (checkable && checkStateRef.current.get(folder.id) === "checked") {
          const descendants: string[] = [];
          const collect = (node: FileTreeItem) => {
            descendants.push(node.id);
            if (node.type === "folder") node.children.forEach(collect);
          };
          children.forEach(collect);
          const next = new Set([...checkedOf(checkStateRef.current), ...descendants]);
          if (!controlledChecks) setUncontrolledChecked(Array.from(next));
          onCheckedIdsChange?.(Array.from(next), folder);
        }
      },
      () => {
        loadingRef.current.delete(folder.id);
        setLoadState((current) => ({ ...current, [folder.id]: "error" }));
      },
    );
  };

  // A lazy folder that starts open, or is opened from outside, loads too.
  // biome-ignore lint/correctness/useExhaustiveDependencies: loads follow the open set and what has loaded
  useEffect(() => {
    const visit = (nodes: FileTreeItem[]) => {
      for (const node of nodes) {
        if (node.type !== "folder" || !expanded.has(node.id)) continue;
        if (waitsToLoad(node) && !loadState[node.id]) load(node);
        visit(childrenOf(node));
      }
    };
    visit(items);
  }, [items, expanded, loaded]);

  const visibleItems = useMemo(
    () => flattenVisible(items, expanded, childrenOf),
    [items, expanded, childrenOf],
  );
  const visibleIds = visibleItems.map(({ item }) => item.id);
  const currentActiveId =
    activeId && visibleIds.includes(activeId) ? activeId : (visibleIds[0] ?? null);

  useEffect(() => {
    if (currentActiveId !== activeId) setActiveId(currentActiveId);
  }, [activeId, currentActiveId]);

  const focusItem = (id: string) => {
    setActiveId(id);
    rowRefs.current.get(id)?.focus();
  };

  // Back to the row once its name field is gone: focusing it any sooner
  // would blur the field, which saves again.
  const refocusId = useRef<string | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs as an edit ends
  useEffect(() => {
    if (editingId !== null || refocusId.current === null) return;
    const id = refocusId.current;
    refocusId.current = null;
    focusItem(id);
  }, [editingId]);

  const selectItem = (item: FileTreeItem) => {
    if (selectedId === undefined) setUncontrolledSelectedId(item.id);
    if (item.id !== currentSelectedId) onSelectedIdChange?.(item.id, item);
    onSelect?.(item);
  };

  const toggleFolder = (item: FileTreeFolder) => {
    const next = new Set(expanded);
    if (next.has(item.id)) next.delete(item.id);
    else {
      next.add(item.id);
      if (waitsToLoad(item) && loadState[item.id] !== "loading") load(item);
    }
    const nextIds = Array.from(next);
    if (!controlledExpansion) setUncontrolledExpandedIds(nextIds);
    onExpandedIdsChange?.(nextIds, item);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    // A row's open menu and its name field keep their own keys.
    if (fromRowActions(event)) return;
    onKeyDown?.(event);
    if (event.defaultPrevented || !currentActiveId) return;
    const index = visibleIds.indexOf(currentActiveId);
    const current = visibleItems[index];
    if (!current) return;
    let destination: string | undefined;

    if (onRename && event.key === "F2") {
      event.preventDefault();
      setEditingId(current.item.id);
      return;
    }
    if (isMenuKey(event) && (onRename || hasMenu(renderMenu?.(current.item)))) {
      event.preventDefault();
      setMenuId(current.item.id);
      return;
    }

    // ArrowRight opens a folder, and in right-to-left text ArrowLeft does.
    switch (readingKey(event.key, event.currentTarget)) {
      case "ArrowDown":
        destination = visibleIds[Math.min(index + 1, visibleIds.length - 1)];
        break;
      case "ArrowUp":
        destination = visibleIds[Math.max(index - 1, 0)];
        break;
      case "Home":
        destination = visibleIds[0];
        break;
      case "End":
        destination = visibleIds[visibleIds.length - 1];
        break;
      case "ArrowRight":
        if (current.item.type === "folder" && canOpen(current.item)) {
          if (!expanded.has(current.item.id)) toggleFolder(current.item);
          else destination = childrenOf(current.item)[0]?.id;
        }
        break;
      case "ArrowLeft":
        if (current.item.type === "folder" && expanded.has(current.item.id))
          toggleFolder(current.item);
        else destination = current.parentId;
        break;
      case " ":
        event.preventDefault();
        if (checkable) toggleCheck(current.item);
        else selectItem(current.item);
        break;
      case "Enter":
        event.preventDefault();
        selectItem(current.item);
        break;
      default:
        break;
    }

    if (["ArrowDown", "ArrowUp", "Home", "End", "ArrowRight", "ArrowLeft"].includes(event.key)) {
      event.preventDefault();
    }
    if (destination) focusItem(destination);
  };

  const renderNodes = (nodes: FileTreeItem[], depth: number): React.ReactNode =>
    nodes.map((item, index) => {
      const isFolder = item.type === "folder";
      const isExpandable = isFolder && canOpen(item);
      const isExpanded = isExpandable && expanded.has(item.id);
      const isSelected = currentSelectedId === item.id;
      const accessibleLabel = item.name;
      const check = checkable ? (checkState.get(item.id) ?? "unchecked") : undefined;
      const status = isFolder ? loadState[item.id] : undefined;
      const children = isFolder ? childrenOf(item) : [];
      const editing = onRename !== undefined && editingId === item.id;
      const menu = renderMenu?.(item);
      const hasActions = !editing && (hasMenu(menu) || onRename !== undefined);

      return (
        // Keyboard input is handled once at the tree root for roving focus.
        // biome-ignore lint/a11y/useKeyWithClickEvents: The containing tree handles keyboard activation and navigation.
        <div
          key={item.id}
          ref={(node) => {
            if (node) rowRefs.current.set(item.id, node);
            else rowRefs.current.delete(item.id);
          }}
          className={classNames(styles.item, isSelected && styles.selected)}
          role="treeitem"
          aria-label={accessibleLabel}
          aria-level={depth}
          aria-posinset={index + 1}
          aria-setsize={nodes.length}
          aria-selected={isSelected}
          aria-expanded={isExpandable ? isExpanded : undefined}
          aria-checked={check ? (check === "mixed" ? "mixed" : check === "checked") : undefined}
          aria-busy={status === "loading" || undefined}
          tabIndex={currentActiveId === item.id ? 0 : -1}
          onFocus={(event) => {
            event.stopPropagation();
            setActiveId(item.id);
          }}
          onClick={(event) => {
            // Child rows sit inside their folder's row, so stop the click
            // here or the folder would also select and collapse.
            event.stopPropagation();
            if (fromRowActions(event)) return;
            setActiveId(item.id);
            onItemClick?.(item);
            selectItem(item);
            if (item.type === "folder" && canOpen(item)) toggleFolder(item);
          }}
          onDoubleClick={
            onRename &&
            ((event) => {
              event.stopPropagation();
              if (!fromRowActions(event)) setEditingId(item.id);
            })
          }
          onContextMenu={
            hasActions
              ? (event) => {
                  event.stopPropagation();
                  if (fromRowActions(event)) return;
                  event.preventDefault();
                  focusItem(item.id);
                  setMenuId(item.id);
                }
              : undefined
          }
          style={{ "--tree-depth": depth } as React.CSSProperties}
        >
          <span className={styles.itemContent} data-row-host="">
            {check && (
              // The row is the checkbox (`aria-checked`); this draws it.
              <Flex
                aria-hidden="true"
                radius="xs"
                horizontal="center"
                vertical="center"
                className={classNames(
                  box.element,
                  styles.check,
                  check !== "unchecked" && box.checked,
                )}
                onClick={(event) => {
                  event.stopPropagation();
                  setActiveId(item.id);
                  toggleCheck(item);
                }}
              >
                {check !== "unchecked" && (
                  <Icon
                    onSolid="brand-strong"
                    name={check === "mixed" ? "minus" : "check"}
                    size="xs"
                  />
                )}
              </Flex>
            )}
            <Icon
              name={item.icon ?? (isFolder ? "folder" : "file")}
              size="xs"
              onBackground="neutral-weak"
            />
            {editing ? (
              <RenameField
                value={item.name}
                keepExtension={!isFolder}
                onDone={(next, byKeyboard) => {
                  if (next !== null) onRename(item, next);
                  refocusId.current = byKeyboard ? item.id : null;
                  setEditingId(null);
                }}
              />
            ) : (
              <span className={styles.label}>
                {renderItem
                  ? renderItem(item, { selected: isSelected, expanded: Boolean(isExpanded), depth })
                  : item.name}
              </span>
            )}
            {hasActions && (
              <RowMenu
                placement="inline"
                name={item.name}
                // Focus stays on the row, where the arrow keys work; the
                // keyboard opens the menu with Shift+F10.
                tabIndex={-1}
                onRename={onRename && (() => setEditingId(item.id))}
                open={menuId === item.id}
                onOpenChange={(open) => setMenuId(open ? item.id : null)}
                slotProps={{
                  onMouseDown: (event) => {
                    if (!event.currentTarget.contains(event.target as Node)) return;
                    event.preventDefault();
                    focusItem(item.id);
                  },
                }}
              >
                {menu}
              </RowMenu>
            )}
            {/* At the row's end, so every icon at a depth lines up whether or
                not its row can open, and no row is indented for a chevron. */}
            {isExpandable && (
              <Icon
                name="chevronRight"
                size="xs"
                onBackground="neutral-weak"
                className={classNames(
                  styles.disclosure,
                  dirStyles.mirror,
                  isExpanded && styles.disclosureOpen,
                )}
              />
            )}
          </span>
          {isExpandable && isExpanded && (
            // biome-ignore lint/a11y/useSemanticElements: The ARIA tree pattern requires a group around child treeitems.
            <div role="group" className={styles.group}>
              {/* The group opens from nothing to its height: a one-row grid
                  whose row grows from 0fr, with the rows clipped inside. */}
              <div className={styles.groupInner}>{renderNodes(children, depth + 1)}</div>
            </div>
          )}
          {isFolder && expanded.has(item.id) && status && (
            <span
              className={styles.status}
              style={{ "--tree-depth": depth + 1 } as React.CSSProperties}
              // Announced as it appears: the wait politely, a failure at once.
              role={status === "error" ? "alert" : "status"}
            >
              {status === "loading" ? (
                <>
                  <Skeleton shape="line" width="24" aria-hidden="true" />
                  <Text textVariant="body-default-s" onBackground="neutral-weak">
                    {labels.loading}
                  </Text>
                </>
              ) : (
                <>
                  <Text textVariant="body-default-s" onBackground="danger-weak">
                    {labels.loadError}
                  </Text>
                  {/* A plain button keeps Button's weight out of every tree;
                      it is styled as a quiet text link. */}
                  <button
                    type="button"
                    className={styles.retry}
                    onClick={(event) => {
                      event.stopPropagation();
                      load(item);
                    }}
                  >
                    {labels.retry}
                  </button>
                </>
              )}
            </span>
          )}
        </div>
      );
    });

  return (
    <Column
      {...columnProps}
      ref={ref}
      role="tree"
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      onKeyDown={handleKeyDown}
      data-size={size}
      className={classNames(styles.tree, className)}
      style={style}
    >
      {loading
        ? (loadingState ?? (
            <Column gap="8" paddingY="8" aria-label="Loading file tree">
              <Skeleton shape="line" width="60%" />
              <Skeleton shape="line" width="45%" />
              <Skeleton shape="line" width="70%" />
            </Column>
          ))
        : items.length === 0
          ? (emptyState ?? <Text className={styles.empty}>{labels.empty}</Text>)
          : renderNodes(items, 1)}
    </Column>
  );
};

FileTree.displayName = "FileTree";

export { FileTree };
