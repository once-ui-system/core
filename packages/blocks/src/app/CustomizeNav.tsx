"use client";

import {
  Button,
  Column,
  Dialog,
  Icon,
  Row,
  SegmentedControl,
  Sortable,
  SortableHandle,
  SortableItem,
  Switch,
  Text,
  useLayout,
} from "@once-ui-system/core";
import { useState } from "react";
import type { AppShellLabels } from "./labels.js";
import type { AppManifest } from "./manifest.js";
import {
  type AppNavLayout,
  type ArrangedNav,
  appTabLimits,
  reorderAppNav,
  setAppNavTabs,
  showAppNavRow,
} from "./navLayout.js";
import type { ResolvedNavItem } from "./resolve.js";

interface CustomizeNavProps {
  open: boolean;
  onClose: () => void;
  manifest: AppManifest;
  nav: ArrangedNav;
  layout: AppNavLayout;
  onChange: (layout: AppNavLayout) => void;
  labels: AppShellLabels;
}

function ListLabel({ children, note }: { children: string; note?: string }) {
  return (
    <Row fillWidth horizontal="between" vertical="center" paddingX="8" paddingBottom="4">
      <Text textVariant="label-strong-s">{children}</Text>
      {note ? (
        <Text textVariant="label-default-xs" onBackground="neutral-weak">
          {note}
        </Text>
      ) : null}
    </Row>
  );
}

interface EditorRowProps {
  item: ResolvedNavItem;
  on: boolean;
  /** No handle and no moving: the home row, or a page that is not a tab. */
  still?: boolean;
  /** Shown instead of the switch. */
  note?: string;
  disabled?: boolean;
  onToggle: (on: boolean) => void;
}

function EditorRow({ item, on, still, note, disabled, onToggle }: EditorRowProps) {
  return (
    <SortableItem id={item.id} label={item.label} disabled={still}>
      <Row fillWidth minHeight="40" vertical="center" gap="12" paddingRight="4">
        <Row width="32" height="32" center>
          {still ? null : <SortableHandle />}
        </Row>
        <Icon name={item.icon} size="xs" onBackground="neutral-weak" />
        <Row flex={1} minWidth={0}>
          <Text
            truncate
            textVariant="label-default-s"
            onBackground={on ? "neutral-strong" : "neutral-weak"}
          >
            {item.label}
          </Text>
        </Row>
        {note ? (
          <Text textVariant="label-default-xs" onBackground="neutral-weak">
            {note}
          </Text>
        ) : (
          <Switch
            checked={on}
            disabled={disabled}
            onChange={() => onToggle(!on)}
            aria-label={item.label}
          />
        )}
      </Row>
    </SortableItem>
  );
}

/**
 * Customize sidebar: every row the person sees, by section, to drag into their
 * own order and switch off into More; on the Phone side, which rows are tabs.
 * Each change shows at once behind the dialog, so there is nothing to save.
 */
export default function CustomizeNav({
  open,
  onClose,
  manifest,
  nav,
  layout,
  onChange,
  labels,
}: CustomizeNavProps) {
  const { maxWidth } = useLayout();
  // A phone whose bar opens the rail itself (no More page) still picks its tabs.
  const hasTabs = !!manifest.phone && manifest.phone.more !== false;
  const [picked, setPicked] = useState<string>();
  const view = hasTabs ? (picked ?? (maxWidth("s") ? "phone" : "sidebar")) : "sidebar";

  const seen = nav.rows.flatMap((section) => section.rows.map((row) => row.item));
  const tabs = nav.tabs.map((item) => item.id);
  const setTabs = (ids: string[]) =>
    onChange(
      setAppNavTabs(
        manifest,
        layout,
        ids,
        seen.map((item) => item.id),
      ),
    );
  const changed = Object.values(layout).some((list) => list?.length);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={480}
      title={labels.customize}
      closeLabel={labels.close}
      footer={
        <Row fillWidth horizontal="between" gap="8">
          <Button
            variant="tertiary"
            size="m"
            label={labels.resetNav}
            disabled={!changed}
            onClick={() => onChange({})}
          />
          <Button size="m" label={labels.done} onClick={onClose} />
        </Row>
      }
    >
      <Column fillWidth gap="20">
        {hasTabs ? (
          <SegmentedControl
            aria-label={labels.customize}
            value={view}
            onValueChange={(value) => setPicked(value)}
            buttons={[
              { value: "sidebar", label: labels.sidebar },
              { value: "phone", label: labels.phoneTabs },
            ]}
          />
        ) : null}
        {view === "sidebar" ? (
          nav.rows.map((section) => (
            <Column key={section.id} fillWidth gap="4">
              {section.label ? <ListLabel>{section.label}</ListLabel> : null}
              <Sortable
                handle
                items={section.rows.map((row) => row.item.id)}
                onReorder={(ids) => onChange(reorderAppNav(manifest, layout, ids))}
                label={section.label}
              >
                {section.rows.map((row) => (
                  <EditorRow
                    key={row.item.id}
                    item={row.item}
                    on={!row.tucked}
                    still={row.fixed}
                    note={row.fixed ? labels.alwaysShown : undefined}
                    onToggle={(on) => onChange(showAppNavRow(manifest, layout, row.item.id, on))}
                  />
                ))}
              </Sortable>
            </Column>
          ))
        ) : (
          <>
            <Column fillWidth gap="4">
              <ListLabel note={`${tabs.length}/${appTabLimits.max}`}>{labels.tabBar}</ListLabel>
              <Sortable handle items={tabs} onReorder={setTabs} label={labels.tabBar}>
                {nav.tabs.map((item) => (
                  <EditorRow
                    key={item.id}
                    item={item}
                    on
                    disabled={tabs.length <= appTabLimits.min}
                    onToggle={() => setTabs(tabs.filter((id) => id !== item.id))}
                  />
                ))}
              </Sortable>
            </Column>
            <Column fillWidth gap="4">
              <ListLabel>{labels.more}</ListLabel>
              <Sortable handle disabled items={[]} label={labels.more} minHeight={0}>
                {seen
                  .filter((item) => !tabs.includes(item.id))
                  .map((item) => (
                    <EditorRow
                      key={item.id}
                      item={item}
                      on={false}
                      still
                      disabled={tabs.length >= appTabLimits.max}
                      onToggle={() => setTabs([...tabs, item.id])}
                    />
                  ))}
              </Sortable>
            </Column>
          </>
        )}
      </Column>
    </Dialog>
  );
}
