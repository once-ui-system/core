"use client";

import {
  Button,
  type ChangeDetails,
  Column,
  Feedback,
  Icon,
  IconButton,
  Input,
  Line,
  Row,
  Select,
  Switch,
  Tag,
  Text,
} from "@once-ui-system/core";
import { type AgentActResult, type AgentEntry, createAgent } from "@once-ui-system/core/agent";
import { CodeBlock } from "@once-ui-system/core/code";
import { useMemo, useRef, useState } from "react";

const TIMEZONES = [
  { value: "utc", label: "UTC" },
  { value: "cet", label: "Central European Time" },
  { value: "pst", label: "Pacific Time" },
];

// The steps a model would send for "Call me Ada, use Central European
// Time and stop the weekly digest". Scripted here, so the page needs no key.
const STEPS = [
  { ref: "Display name", action: "setValue", args: ["Ada Lovelace"] },
  { ref: "Timezone", action: "setValue", args: ["cet"] },
  { ref: "Weekly digest", action: "setChecked", args: [false] },
];

type Log = { title: string; body: unknown };

/** One line of "Who changed what": the control, its new value, and who set it. */
type Change = { control: string; value: string; by: "agent" | "you" | "refused" };

const zoneLabel = (value: string) => TIMEZONES.find((zone) => zone.value === value)?.label ?? value;

/** A settings card an agent drives through the bridge, with what it reads and gets back. */
export function AgentSettingsExample() {
  const [name, setName] = useState("Grace Hopper");
  const [timezone, setTimezone] = useState("utc");
  const [digest, setDigest] = useState(true);
  const [changes, setChanges] = useState<Change[]>([]);
  const [log, setLog] = useState<Log>();
  const [running, setRunning] = useState<"steps" | "delete">();
  const [error, setError] = useState<string>();
  const deleted = useRef(false);

  const agent = useMemo(
    // The docs page has no way to ask a person, so every confirm step is refused.
    () => createAgent({ allow: (step) => !step.confirm }),
    [],
  );

  const note = (control: string, value: string, details?: ChangeDetails) =>
    setChanges((list) =>
      [{ control, value, by: details?.source === "agent" ? "agent" : "you" } as Change, ...list].slice(
        0,
        5,
      ),
    );

  const snapshot = () => {
    const entries: AgentEntry[] = agent.snapshot().filter((entry) => entry.component !== "section");
    setLog({ title: "snapshot()", body: entries });
  };

  const run = async (kind: "steps" | "delete") => {
    setRunning(kind);
    setError(undefined);
    try {
      const steps =
        kind === "steps" ? STEPS : [{ ref: "Delete workspace", action: "press", args: [] }];
      const result: AgentActResult = await agent.act({ steps });
      setLog({ title: kind === "steps" ? "act(steps)" : "act(delete)", body: result });
      if (kind === "delete" && !result.ok)
        setChanges((list) =>
          [{ control: "Delete workspace", value: "needs a person", by: "refused" } as Change, ...list].slice(
            0,
            5,
          ),
        );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setRunning(undefined);
    }
  };

  const reset = () => {
    setName("Grace Hopper");
    setTimezone("utc");
    setDigest(true);
    setChanges([]);
    setLog(undefined);
    setError(undefined);
    deleted.current = false;
  };

  return (
    <Column fillWidth gap="16">
      <Column fillWidth radius="l" border background="surface" overflow="hidden">
        <Row fillWidth s={{ direction: "column" }}>
          <Column flex={1} gap="12" padding="20">
            <Input
              id="agent-demo-name"
              label="Display name"
              value={name}
              onValueChange={(value, details) => {
                setName(value);
                note("Display name", value, details);
              }}
            />
            <Select
              id="agent-demo-timezone"
              label="Timezone"
              options={TIMEZONES}
              value={timezone}
              onValueChange={(value, details) => {
                setTimezone(String(value));
                note("Timezone", zoneLabel(String(value)), details);
              }}
            />
            <Row fillWidth paddingX="4" paddingY="8">
              <Switch
                label="Weekly digest"
                checked={digest}
                onCheckedChange={(checked, details) => {
                  setDigest(checked);
                  note("Weekly digest", checked ? "On" : "Off", details);
                }}
              />
            </Row>
            <Row
              fillWidth
              borderTop
              paddingTop="16"
              vertical="center"
              horizontal="between"
              gap="12"
            >
              <Column gap="4">
                <Text textVariant="label-default-s">Delete workspace</Text>
                <Tag size="s" prefixIcon="lock" label="Needs a person's yes" />
              </Column>
              <Button
                variant="secondary"
                tone="danger"
                size="s"
                prefixIcon="trash"
                data-agent-confirm="Deletes the workspace and all its data"
                aria-label="Delete workspace"
                onClick={() => {
                  deleted.current = true;
                }}
              >
                Delete
              </Button>
            </Row>
          </Column>
          <Row alignSelf="stretch" s={{ hide: true }}>
            <Line vert />
          </Row>
          <Column flex={1} gap="12" padding="20" s={{ borderTop: true }}>
            <Row vertical="center" gap="4">
              <Text textVariant="label-strong-s">Who changed what</Text>
              <IconButton
                icon="info"
                size="s"
                variant="ghost"
                tooltip="Every change reports its source: you, or the agent"
                aria-label="About this list"
              />
            </Row>
            {changes.length === 0 ? (
              <Column flex={1} center gap="8" paddingY="24">
                <Icon name="robot" size="m" onBackground="neutral-weak" />
                <Text textVariant="body-default-s" onBackground="neutral-weak" align="center">
                  No changes yet
                </Text>
              </Column>
            ) : (
              <Column fillWidth>
                {changes.map((change, index) => (
                  <Row
                    key={`${change.control}-${change.value}-${changes.length - index}`}
                    fillWidth
                    vertical="center"
                    gap="12"
                    paddingY="8"
                    borderTop={index > 0}
                  >
                    <Column flex={1} minWidth={0}>
                      <Text textVariant="label-default-s">{change.control}</Text>
                      <Text textVariant="body-default-xs" onBackground="neutral-weak" truncate>
                        {change.value}
                      </Text>
                    </Column>
                    {change.by === "agent" && (
                      <Tag size="s" tone="brand" prefixIcon="robot" label="Agent" />
                    )}
                    {change.by === "you" && <Tag size="s" prefixIcon="person" label="You" />}
                    {change.by === "refused" && (
                      <Tag size="s" tone="warning" prefixIcon="lock" label="Refused" />
                    )}
                  </Row>
                ))}
              </Column>
            )}
          </Column>
        </Row>
        <Row
          fillWidth
          borderTop
          padding="12"
          gap="8"
          vertical="center"
          horizontal="between"
        >
          <Row gap="8" wrap>
            <Button
              size="s"
              prefixIcon="sparkle"
              loading={running === "steps"}
              onClick={() => run("steps")}
            >
              Run the agent's steps
            </Button>
            <Button
              size="s"
              variant="secondary"
              loading={running === "delete"}
              onClick={() => run("delete")}
            >
              Ask it to delete
            </Button>
            <Button size="s" variant="tertiary" onClick={snapshot}>
              Snapshot
            </Button>
          </Row>
          <IconButton
            icon="refresh"
            size="s"
            variant="tertiary"
            tooltip="Reset"
            aria-label="Reset the demo"
            onClick={reset}
          />
        </Row>
      </Column>
      {error && (
        <Feedback tone="danger" title="The bridge stopped" description={error}>
          <Button size="s" variant="secondary" onClick={() => run("steps")}>
            Retry
          </Button>
        </Feedback>
      )}
      {log && (
        <CodeBlock
          compact
          codes={[
            {
              code: JSON.stringify(log.body, null, 2),
              language: "json",
              label: log.title,
            },
          ]}
        />
      )}
    </Column>
  );
}
