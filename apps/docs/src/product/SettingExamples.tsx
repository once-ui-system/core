"use client";

import {
  Button,
  Column,
  Dropdown,
  Option,
  SegmentedControl,
  Setting,
  Slider,
  Switch,
  Text,
} from "@once-ui-system/core";
import { useState } from "react";

export function SettingBasicExample() {
  const [autoplay, setAutoplay] = useState(true);
  const [loop, setLoop] = useState(false);

  return (
    <Column fillWidth gap="8" maxWidth="32rem">
      <Setting label="Autoplay" description="Start playing on load">
        <Switch checked={autoplay} onCheckedChange={() => setAutoplay(!autoplay)} />
      </Setting>
      <Setting label="Loop" info="Restarts from the beginning when it reaches the end.">
        <Switch checked={loop} onCheckedChange={() => setLoop(!loop)} />
      </Setting>
    </Column>
  );
}

export function SettingGroupExample() {
  const [enabled, setEnabled] = useState(true);
  const [opacity, setOpacity] = useState(60);
  const [position, setPosition] = useState("bottom-right");

  return (
    <Column fillWidth gap="8" maxWidth="32rem">
      <Setting
        label="Watermark"
        control={<Switch checked={enabled} onCheckedChange={() => setEnabled(!enabled)} />}
        open={enabled}
      >
        <Setting label="Opacity">
          <Slider value={opacity} min={0} max={100} onValueChange={setOpacity} />
          <Text wrap="nowrap" textVariant="label-default-xs" onBackground="neutral-weak">
            {opacity}%
          </Text>
        </Setting>
        <Setting label="Position" controlWidth="18rem">
          <SegmentedControl
            fillWidth
            value={position}
            onValueChange={setPosition}
            buttons={[
              { value: "bottom-left", label: "Left" },
              { value: "bottom-right", label: "Right" },
            ]}
          />
        </Setting>
      </Setting>
    </Column>
  );
}

export function SettingAxesExample() {
  const [tilt, setTilt] = useState({ x: 12, y: -6 });

  return (
    <Column fillWidth maxWidth="32rem">
      <Setting
        label="Tilt"
        info="Rotates the frame in 3D. Both axes are degrees."
        axes={[
          {
            label: "X",
            control: (
              <Slider
                value={tilt.x}
                min={-45}
                max={45}
                onValueChange={(x) => setTilt((t) => ({ ...t, x }))}
              />
            ),
          },
          {
            label: "Y",
            control: (
              <Slider
                value={tilt.y}
                min={-45}
                max={45}
                onValueChange={(y) => setTilt((t) => ({ ...t, y }))}
              />
            ),
          },
        ]}
      />
    </Column>
  );
}

export function SettingPillExample() {
  const [shape, setShape] = useState("Wave");
  const [height, setHeight] = useState(50);
  const [glow, setGlow] = useState(57);
  const [phase, setPhase] = useState(2.95);
  const [animate, setAnimate] = useState(true);
  const [speed, setSpeed] = useState(60);

  return (
    <Column fillWidth gap="8" maxWidth="32rem">
      <Setting variant="pill" label="Shape">
        <Dropdown
          placement="bottom-end"
          selectedOption={shape}
          onSelect={setShape}
          trigger={
            <Button size="s" variant="tertiary" suffixIcon="chevronDown" aria-label="Shape">
              {shape}
            </Button>
          }
        >
          <Column padding="4" gap="2" minWidth={10}>
            {["Wave", "Arc", "Step"].map((o) => (
              <Option key={o} value={o} label={o} />
            ))}
          </Column>
        </Dropdown>
      </Setting>
      <Slider variant="row" label="Height" value={height} onValueChange={setHeight} />
      <Slider variant="row" label="Glow" value={glow} onValueChange={setGlow} />
      <Slider
        variant="row"
        label="Phase"
        value={phase}
        min={0}
        max={6.28}
        step={0.05}
        onValueChange={setPhase}
      />
      <Setting variant="pill" label="Animate background">
        <Switch checked={animate} onCheckedChange={() => setAnimate(!animate)} />
      </Setting>
      <Slider
        variant="row"
        label="Motion speed"
        value={speed}
        onValueChange={setSpeed}
        formatValue={(v) => `${v}%`}
        disabled={!animate}
      />
    </Column>
  );
}
