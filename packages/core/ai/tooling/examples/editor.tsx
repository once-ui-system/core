"use client";

/**
 * Gold example: editor shell
 * Target: a toolbar, two panes that scroll on their own, an inspector beside
 * them, and a timeline that spans all three — the shape of a video editor, a
 * page builder or a diff view.
 *
 * `ai/tooling/layouts.md` §3 says why each piece sits where it does: overflow on the
 * panels and not the SplitView, labels for the tabs it collapses into, the
 * timeline as a sibling of the split, playback paused while scrubbing.
 *
 * What makes it read as a finished editor and not a wireframe: the header
 * names the project and its format; the canvas frames the picture at 16:9 on
 * a darker stage with a timecode chip; the timeline has a ruler and names its
 * tracks; the inspector with nothing selected is a designed empty state, and
 * with a clip it is labelled sections; on a phone the split opens on the
 * canvas and the inspector is a Drawer.
 *
 * The project loads and saves through `project` (what would be
 * `lib/project.ts`): async functions over mock data, so a real API replaces
 * them. The shell covers loading, a failed load, an empty project with its
 * way to start, and saving with a rollback when a save fails.
 */
import {
  Button,
  Column,
  Drawer,
  Feedback,
  Grid,
  Icon,
  IconButton,
  Row,
  Skeleton,
  SplitView,
  Text,
  ToggleButton,
  useToast,
} from "@once-ui-system/core";
import { Scrubber, ScrubberWaveform } from "@once-ui-system/core/media";
import { useCallback, useEffect, useState } from "react";

type Track = NonNullable<React.ComponentProps<typeof Scrubber>["tracks"]>[number];
type Block = Track["blocks"][number];

const DURATION = 30_000;
const FORMAT = "1920 × 1080 · 30 fps";

const peaks = Array.from({ length: 120 }, (_, i) => 0.3 + 0.6 * Math.abs(Math.sin(i * 0.37)));

// A clip wears its source's tone (the same tone as the source's dot in the
// media list), so two cuts of one file match and different files differ.
const sampleTracks: Track[] = [
  {
    id: "video",
    label: "Video",
    height: "48",
    movable: true,
    resizable: true,
    blocks: [
      { id: "intro", start: 0, end: 6000, label: "Intro", meta: "drone.mp4 · 100%", tone: "info" },
      {
        id: "demo",
        start: 6000,
        end: 22000,
        label: "Demo",
        meta: "demo.mp4 · 100%",
        tone: "accent",
      },
      {
        id: "outro",
        start: 22000,
        end: 30000,
        label: "Outro",
        meta: "logo.mov · 100%",
        tone: "warning",
      },
    ],
  },
  {
    id: "titles",
    label: "Titles",
    tone: "brand",
    movable: true,
    resizable: true,
    blocks: [{ id: "title", start: 1000, end: 5000, label: "Title card" }],
  },
  {
    id: "audio",
    label: "Music",
    tone: "success",
    blocks: [
      {
        id: "music",
        start: 0,
        end: 30000,
        label: "Soundtrack",
        locked: true,
        content: <ScrubberWaveform peaks={peaks} tone="success" />,
      },
    ],
  },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
export const project = {
  async load(): Promise<Track[]> {
    await wait(500);
    return sampleTracks;
  },
  async save(tracks: Track[]): Promise<void> {
    await wait(300);
    if (!tracks) throw new Error("Nothing to save");
  },
};

/** 0:06.0: minutes, seconds and tenths, as an editor's timecode reads. */
function timecode(ms: number) {
  const seconds = ms / 1000;
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toFixed(1).padStart(4, "0");
  return `${m}:${s}`;
}

function Inspector({ block }: { block?: Block }) {
  // Nothing selected is a state of its own, not a blank pane.
  if (!block) {
    return (
      <Column fill center padding="24" gap="12" align="center">
        <Icon name="video" box tone="neutral" size="l" />
        <Text textVariant="label-strong-s">Nothing selected</Text>
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          Select a clip on the timeline to trim it and see its details.
        </Text>
      </Column>
    );
  }
  const facts = [
    ["Start", timecode(block.start)],
    ["End", timecode(block.end)],
    ["Length", timecode(block.end - block.start)],
    ["Locked", block.locked ? "Yes" : "No"],
  ];
  return (
    <Column fillWidth padding="16" gap="24">
      <Column gap="4">
        <Text textVariant="label-default-xs" onBackground="neutral-weak">
          Clip
        </Text>
        <Text textVariant="heading-strong-s">{block.label}</Text>
      </Column>
      <Column gap="8">
        <Text textVariant="label-default-xs" onBackground="neutral-weak">
          Timing
        </Text>
        <Grid columns="2" gap="8">
          {facts.map(([name, value]) => (
            <Column key={name} gap="4">
              <Text textVariant="label-default-xs" onBackground="neutral-weak">
                {name}
              </Text>
              <Text textVariant="code-default-s">{value}</Text>
            </Column>
          ))}
        </Grid>
      </Column>
    </Column>
  );
}

export function EditorExample() {
  const { addToast } = useToast();
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  const load = useCallback(() => {
    setStatus("loading");
    project
      .load()
      .then((loaded) => {
        setTracks(loaded);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);
  useEffect(load, [load]);

  const change = (next: Track[]) => {
    const before = tracks;
    setTracks(next);
    project.save(next).catch(() => {
      setTracks(before);
      addToast({ tone: "danger", message: "Couldn't save that change." });
    });
  };

  const blocks = tracks.flatMap((track) => track.blocks);

  if (status === "loading") {
    return (
      <Column fillWidth height="100dvh" padding="12" gap="12">
        <Skeleton shape="block" height={40} />
        <Row fill gap="12">
          <Skeleton shape="block" width="16rem" s={{ hide: true }} />
          <Skeleton shape="block" fill />
        </Row>
        <Skeleton shape="block" height={128} />
      </Column>
    );
  }
  if (status === "error") {
    return (
      <Column fillWidth height="100dvh" center padding="24">
        <Feedback tone="danger" title="The project didn't open">
          <Button size="s" variant="secondary" label="Retry" onClick={load} />
        </Feedback>
      </Column>
    );
  }
  const current = blocks.find((block) => block.id === selected);

  return (
    <Column fillWidth height="100dvh" background="surface">
      {/* Header: what this is (name and format), transport, one primary action. */}
      <Row
        fillWidth
        horizontal="between"
        vertical="center"
        gap="16"
        paddingX="12"
        paddingY="8"
        borderBottom
      >
        <Row gap="12" vertical="center" minWidth={0}>
          {/* The product's symbol only: the project, not the brand, is the title. */}
          <Icon name="video" size="m" onBackground="neutral-strong" />
          <Column minWidth={0}>
            <Text textVariant="label-strong-s" truncate>
              Launch film
            </Text>
            <Text textVariant="body-default-xs" onBackground="neutral-weak" s={{ hide: true }}>
              {FORMAT} · {timecode(DURATION)}
            </Text>
          </Column>
        </Row>
        <Row gap="4" vertical="center">
          <IconButton
            icon={playing ? "pause" : "play"}
            variant="secondary"
            tooltip={playing ? "Pause" : "Play"}
            onClick={() => setPlaying(!playing)}
          />
          <Row m={{ hide: false }} hide>
            <IconButton
              icon="settings"
              variant="tertiary"
              tooltip="Inspector"
              onClick={() => setInspectorOpen(true)}
            />
          </Row>
          <Button size="s" prefixIcon="download" label="Export" />
        </Row>
      </Row>

      {/* SplitView splits two panes; the inspector is a third, fixed one beside it.
          flex={1} with minHeight={0}, not fill: fill is 100% of the shell and
          would push the timeline off the bottom. */}
      <Row fillWidth flex={1} minHeight={0}>
        <SplitView
          flex={1}
          defaultSplit={0.24}
          minSplit={0.16}
          maxSplit={0.5}
          collapseBelow="s"
          defaultPanel="right"
          labels={{ left: "Clips", right: "Preview" }}
          leftPanel={
            <Column fill overflowY="auto" padding="8" gap="8">
              <Column paddingX="8" paddingY="8">
                <Text textVariant="label-default-xs" onBackground="neutral-weak">
                  Clips
                </Text>
              </Column>
              {blocks.length === 0 && (
                <Column padding="16" gap="8">
                  <Text textVariant="label-strong-s">No clips yet</Text>
                  <Text textVariant="body-default-s" onBackground="neutral-weak">
                    Add a clip to start the timeline.
                  </Text>
                  <Button size="s" variant="secondary" prefixIcon="plus" label="Add clip" />
                </Column>
              )}
              {blocks.map((block) => (
                <ToggleButton
                  key={block.id}
                  size="l"
                  fillWidth
                  horizontal="start"
                  selected={block.id === selected}
                  onClick={() => setSelected(block.id)}
                >
                  <Row fillWidth horizontal="between" vertical="center" gap="8">
                    <Column minWidth={0} horizontal="start">
                      <Text textVariant="label-strong-s" truncate>
                        {block.label}
                      </Text>
                      {block.meta && (
                        <Text textVariant="body-default-xs" onBackground="neutral-weak" truncate>
                          {block.meta}
                        </Text>
                      )}
                    </Column>
                    <Text textVariant="code-default-xs" onBackground="neutral-weak">
                      {timecode(block.end - block.start)}
                    </Text>
                  </Row>
                </ToggleButton>
              ))}
            </Column>
          }
          rightPanel={
            /* The stage: the picture framed at its aspect ratio, one transport row under it. */
            <Column fill overflowY="auto" padding="24" gap="12" center>
              <Column
                maxWidth="48rem"
                aspectRatio="16/9"
                radius="l"
                border
                background="gradient"
                overflow="hidden"
                center
              >
                <Text textVariant="heading-strong-m" onSolid="brand-strong">
                  {current ? current.label : "Launch film"}
                </Text>
              </Column>
              <Text textVariant="code-default-s" onBackground="neutral-weak">
                {timecode(time)} / {timecode(DURATION)}
              </Text>
            </Column>
          }
        />
        <Column width="18rem" overflowY="auto" borderLeft m={{ hide: true }}>
          <Inspector block={current} />
        </Column>
      </Row>

      <Drawer open={inspectorOpen} onClose={() => setInspectorOpen(false)} title="Inspector">
        <Inspector block={current} />
      </Drawer>

      {/* The timeline spans every pane: a ruler over named tracks. */}
      <Column fillWidth paddingX="12" paddingY="8" borderTop>
        <Scrubber
          duration={DURATION}
          value={time}
          onValueChange={setTime}
          tracks={tracks}
          ruler
          labelWidth="10rem"
          selected={selected}
          onSelectedChange={setSelected}
          onGestureStart={() => setPlaying(false)}
          onBlockChange={(trackId, blockId, next) =>
            change(
              tracks.map((track) =>
                track.id !== trackId
                  ? track
                  : {
                      ...track,
                      blocks: track.blocks.map((block) =>
                        block.id === blockId ? { ...block, ...next } : block,
                      ),
                    },
              ),
            )
          }
        />
      </Column>
    </Column>
  );
}
