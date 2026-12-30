"use client";

import {
  Column,
  Dialog,
  Heading,
  Icon,
  IconButton,
  Input,
  Line,
  Nav,
  NavItem,
  Row,
  Text,
  useLayout,
} from "@once-ui-system/core";
import type React from "react";
import { Fragment, type ReactNode, useId, useMemo, useState } from "react";
import { type SettingsLabelsInput, SettingsLabelsProvider, useSettingsLabels } from "./shared.js";
import type { SettingsDialogLink, SettingsDialogSection } from "./types.js";

export interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  sections: SettingsDialogSection[];
  /** The heading in the dialog's top bar. Default: the `dialog.title` label. */
  title?: ReactNode;
  /** The open section, controlled, such as one read from `?settings=`. */
  value?: string;
  /** The section open first, uncontrolled. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The search field above the list. On by default. */
  search?: boolean;
  /** Links at the foot of the list that leave the dialog, such as API keys on its own page. */
  links?: SettingsDialogLink[];
  /** Labels for the dialog and every settings block inside. */
  labels?: SettingsLabelsInput;
}

/**
 * Personal settings in a dialog: a searchable list of sections beside the
 * open one, so a quick change keeps the person on their page. On a phone it
 * fills the screen and shows the list first, then the section with a back
 * button. Pair it with `useSettingsDialog()` to open it from a link such as
 * `?settings=billing`. Long admin forms (workspace, team) stay on pages.
 */
export function SettingsDialog({ labels, ...props }: SettingsDialogProps) {
  return (
    <SettingsLabelsProvider labels={labels}>
      <SettingsDialogPanel {...props} />
    </SettingsLabelsProvider>
  );
}

/** Lowercase without accents, so "fiok" finds "Fiók". */
function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function matches(section: SettingsDialogSection, query: string): boolean {
  if (!query) return true;
  const words = [
    section.value,
    typeof section.label === "string" ? section.label : "",
    ...(section.keywords ?? []),
  ];
  return words.some((word) => fold(word).includes(query));
}

function SettingsDialogPanel({
  open,
  onClose,
  sections,
  title,
  value,
  defaultValue,
  onValueChange,
  search = true,
  links,
}: Omit<SettingsDialogProps, "labels">) {
  const labels = useSettingsLabels();
  const layout = useLayout();
  // Up to tablets core's Dialog already fills the screen, less a small inset;
  // on a phone the list and the open section also take turns.
  // Width 0 is "not measured yet": lay out for a desktop until it is.
  const measured = layout.width > 0;
  const compact = measured && layout.maxWidth("m");
  const phone = measured && layout.maxWidth("s");
  const id = useId();
  const titleId = `${id}-title`;
  const [selected, setSelected] = useState(defaultValue);
  const [query, setQuery] = useState("");
  // On a phone the list and the section take turns. A section named when the
  // dialog opens (a deep link) opens straight away; otherwise the list.
  const [showList, setShowList] = useState(true);

  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    // Reset on each opening, during render: a later change of section is the
    // person's own tap and must not send a phone back to the list.
    setWasOpen(open);
    if (open) {
      setQuery("");
      setShowList((value ?? defaultValue) === undefined);
    }
  }

  const folded = fold(query.trim());
  const visible = useMemo(
    () => sections.filter((section) => matches(section, folded)),
    [sections, folded],
  );
  const current = value ?? selected;
  // A search that hides the open section shows its first match instead.
  const active =
    visible.find((section) => section.value === current) ??
    visible[0] ??
    (folded ? undefined : sections[0]);

  const choose = (next: string) => {
    if (value === undefined) setSelected(next);
    onValueChange?.(next);
    setShowList(false);
  };

  const onSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && visible[0]) {
      event.preventDefault();
      choose(visible[0].value);
    }
  };

  const heading = title ?? labels.dialog.title;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={heading}
      flush
      showClose={false}
      aria-labelledby={titleId}
      maxWidth="64rem"
      height={compact ? undefined : "44rem"}
      closeLabel={labels.common.close}
      background="page"
    >
      <Row
        as="header"
        fillWidth
        vertical="center"
        horizontal="between"
        gap="8"
        paddingY="12"
        paddingLeft="24"
        paddingRight="12"
      >
        <Heading id={titleId} as="h2" textVariant="heading-strong-m">
          {heading}
        </Heading>
        <IconButton
          type="button"
          icon="close"
          variant="tertiary"
          tooltip={labels.common.close}
          tooltipPosition="left"
          onClick={onClose}
        />
      </Row>
      <Row fill minHeight={0} overflow="hidden">
        <Nav
          density="compact"
          aria-label={labels.common.nav}
          width={phone ? undefined : "18rem"}
          fill={phone}
          fillHeight={!phone}
          flex={phone ? 1 : 0}
          gap="4"
          paddingX="12"
          paddingBottom="12"
          paddingTop="4"
          overflowY="auto"
          hide={phone && !showList}
        >
          {search && (
            <Column paddingBottom="8">
              <Input
                id={`${id}-search`}
                size="xxs"
                label={labels.dialog.search}
                value={query}
                onValueChange={setQuery}
                onKeyDown={onSearchKeyDown}
                prefix={<Icon name="search" size="xs" onBackground="neutral-weak" />}
              />
            </Column>
          )}
          {visible.length === 0 && (
            <Row paddingX="8" paddingY="12">
              <Text role="status" textVariant="body-default-s" onBackground="neutral-weak">
                {labels.dialog.noResults(query.trim())}
              </Text>
            </Row>
          )}
          {visible.map((section, index) => {
            const previous = visible[index - 1];
            const newGroup = previous !== undefined && previous.group !== section.group;
            return (
              <Fragment key={section.value}>
                {newGroup && (
                  <Row paddingX="8" paddingY="8">
                    <Line background="neutral-alpha-weak" />
                  </Row>
                )}
                <NavItem
                  label={section.label}
                  icon={section.icon}
                  badge={section.badge}
                  selected={section.value === active?.value}
                  onClick={() => choose(section.value)}
                  fillWidth
                />
              </Fragment>
            );
          })}
          {links && links.length > 0 && (
            <Column marginTop="auto" paddingTop="12" gap="4">
              {links.map((link) => (
                <NavItem
                  key={link.href}
                  label={link.label}
                  icon={link.icon}
                  href={link.href}
                  suffixIcon={link.external === false ? undefined : "arrowUpRight"}
                  fillWidth
                />
              ))}
            </Column>
          )}
        </Nav>
        <Column
          fill
          minWidth={0}
          gap="4"
          paddingRight="8"
          paddingBottom="8"
          paddingLeft={phone ? "8" : undefined}
          hide={phone && showList}
        >
          {phone && active && (
            <Row vertical="center" gap="8" paddingX="4">
              <IconButton
                type="button"
                icon="chevronLeft"
                variant="tertiary"
                tooltip={labels.common.back}
                onClick={() => setShowList(true)}
              />
              <Heading as="h3" textVariant="heading-strong-s">
                {active.label}
              </Heading>
            </Row>
          )}
          {/* The open section floats on a surface, as a dashboard's main area does. */}
          <Column
            as="section"
            aria-label={typeof active?.label === "string" ? active.label : undefined}
            fill
            minHeight={0}
            overflowY="auto"
            background="surface"
            radius="l"
          >
            {active && (
              <Column fillWidth padding={phone ? "16" : "32"}>
                {active.content}
              </Column>
            )}
          </Column>
        </Column>
      </Row>
    </Dialog>
  );
}
