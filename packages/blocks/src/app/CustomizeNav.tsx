"use client";

import {
  Button,
  Column,
  Dialog,
  Icon,
  Nav,
  NavItem,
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

function ListLabel({ children }: { children: string }) {
  return (
    <Row fillWidth paddingX="8" paddingBottom="4">
      <Text textVariant="label-strong-s">{children}</Text>
    </Row>
  );
}

interface EditorRowProps {
  item: ResolvedNavItem;
  on: boolean;
  /** No handle and no moving: the home row. */
  still?: boolean;
  /** Shown instead of the switch. */
  note?: string;
  onToggle: (on: boolean) => void;
}

function EditorRow({ item, on, still, note, onToggle }: EditorRowProps) {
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
          <Switch checked={on} onChange={() => onToggle(!on)} aria-label={item.label} />
        )}
      </Row>
    </SortableItem>
  );
}

interface TabSlotProps {
  item?: ResolvedNavItem;
  /** Read out for an empty slot. */
  empty: string;
  selected: boolean;
  onSelect: () => void;
}

function TabSlot({ item, empty, selected, onSelect }: TabSlotProps) {
  return (
    <Column
      as="button"
      type="button"
      fillWidth
      minHeight="56"
      center
      gap="4"
      radius="m"
      cursor="interactive"
      border={selected ? "brand-strong" : item ? "transparent" : "neutral-medium"}
      borderStyle={item || selected ? "solid" : "dashed"}
      background={selected ? "brand-alpha-weak" : "transparent"}
      className="focus-ring"
      aria-pressed={selected}
      aria-label={item?.label ?? empty}
      onClick={onSelect}
    >
      <Icon
        name={item?.icon ?? "plus"}
        size="s"
        onBackground={item ? "neutral-strong" : "neutral-weak"}
      />
      {item ? (
        <Row fillWidth horizontal="center" minWidth={0}>
          <Text truncate textVariant="label-default-xs" style={{ fontSize: 10 }}>
            {item.label}
          </Text>
        </Row>
      ) : null}
    </Column>
  );
}

interface TabSlotsProps {
  tabs: ResolvedNavItem[];
  pages: ResolvedNavItem[];
  onChange: (ids: string[]) => void;
  labels: AppShellLabels;
}

/**
 * The phone's bar as it looks, with one slot picked: a page from the list
 * takes that slot, and the page that had it goes back to the list.
 */
function TabSlots({ tabs, pages, onChange, labels }: TabSlotsProps) {
  const ids = tabs.map((item) => item.id);
  const rest = pages.filter((item) => !ids.includes(item.id));
  const slots = Math.min(appTabLimits.max, pages.length);
  const [picked, setPicked] = useState<string>();
  // An empty slot is filled first; with none, the first tab is up for a swap.
  const current =
    tabs.find((item) => item.id === picked) ?? (ids.length < slots ? undefined : tabs[0]);

  const put = (id: string) => {
    onChange(current ? ids.map((other) => (other === current.id ? id : other)) : [...ids, id]);
    setPicked(current ? id : undefined);
  };

  return (
    <>
      <Column fillWidth gap="4">
        <ListLabel>{labels.tabBar}</ListLabel>
        <Row
          fillWidth
          padding="4"
          radius="l"
          border="neutral-alpha-medium"
          background="surface"
        >
          {tabs.length ? (
            <Sortable
              direction="row"
              items={ids}
              onReorder={onChange}
              label={labels.tabBar}
              flex={tabs.length as 1 | 2 | 3 | 4}
              minWidth={0}
            >
              {tabs.map((item) => (
                <SortableItem key={item.id} id={item.id} label={item.label} flex={1} minWidth={0}>
                  <TabSlot
                    item={item}
                    empty={labels.addTab}
                    selected={item === current}
                    onSelect={() => setPicked(item.id)}
                  />
                </SortableItem>
              ))}
            </Sortable>
          ) : null}
          {[0, 1, 2, 3].slice(tabs.length, slots).map((slot) => (
            <Row key={`empty-${slot}`} flex={1} minWidth={0}>
              <TabSlot
                empty={labels.addTab}
                selected={!current && slot === tabs.length}
                onSelect={() => setPicked(undefined)}
              />
            </Row>
          ))}
          <Column flex={1} minWidth={0} minHeight="56" center gap="4" paddingX="2" opacity={50}>
            <Icon name="moreHorizontal" size="s" />
            <Text truncate textVariant="label-default-xs" style={{ fontSize: 10 }}>
              {labels.more}
            </Text>
          </Column>
        </Row>
      </Column>
      {rest.length ? (
        <Column fillWidth gap="4">
          <ListLabel>
            {current ? labels.swapTab.replace("{name}", current.label) : labels.addTab}
          </ListLabel>
          <Nav aria-label={labels.pages} gap="2">
            {rest.map((item) => (
              <NavItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                onClick={() => put(item.id)}
              />
            ))}
          </Nav>
        </Column>
      ) : null}
    </>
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
          <TabSlots tabs={nav.tabs} pages={seen} onChange={setTabs} labels={labels} />
        )}
      </Column>
    </Dialog>
  );
}
