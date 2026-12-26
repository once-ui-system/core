"use client";

import type { ReactNode } from "react";
import { Column } from "../components/Column.js";
import { Dropdown } from "../components/Dropdown.js";
import { Icon } from "../components/Icon.js";
import { IconButton } from "../components/IconButton.js";
import { Option } from "../components/Option.js";
import { useLabels } from "./localeLabels.js";
import { DEFAULT_ROW_ACTION_LABELS } from "./rowActions.js";

export interface RowMenuProps {
  /** The row's name, for the button's accessible name. */
  name?: string;
  /** The app's own Options, after Rename. */
  children?: ReactNode;
  /** Adds the Rename option. */
  onRename?: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Out of the tab order, in a tree that moves focus with the arrow keys. */
  tabIndex?: number;
}

const RowMenu = ({ name, children, onRename, open, onOpenChange, tabIndex }: RowMenuProps) => {
  const labels = useLabels("rowActions", DEFAULT_ROW_ACTION_LABELS);
  return (
    <Dropdown
      open={open}
      onOpenChange={onOpenChange}
      placement="bottom-start"
      trigger={
        <IconButton
          type="button"
          icon="moreHorizontal"
          variant="ghost"
          size="s"
          tabIndex={tabIndex}
          aria-label={labels.menu(name)}
        />
      }
    >
      <Column padding="4" gap="2" minWidth={160}>
        {onRename && (
          <Option
            value="rename"
            label={labels.rename}
            prefix={<Icon name="edit" size="xs" onBackground="neutral-weak" />}
            onClick={onRename}
          />
        )}
        {children}
      </Column>
    </Dropdown>
  );
};

export default RowMenu;
