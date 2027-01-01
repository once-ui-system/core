"use client";

import type React from "react";
import { Column } from "../../components/Column.js";
import type { Flex } from "../../components/Flex.js";
import { Setting } from "../../components/Setting.js";
import { Slider } from "../../components/Slider.js";
import { Switch } from "../../components/Switch.js";
import { useLabels } from "../../internal/localeLabels.js";
import { useSounds } from "./SoundProvider.js";

interface SoundSettingsLabels {
  sounds: string;
  volume: string;
}

const defaultLabels: SoundSettingsLabels = { sounds: "Sounds", volume: "Volume" };

interface SoundSettingsProps extends Omit<React.ComponentProps<typeof Flex>, "children"> {
  /** Replaces the default English labels; anything left out keeps the default. */
  labels?: Partial<SoundSettingsLabels>;
}

/**
 * The two rows a settings page needs for sounds: a switch and a volume. Both
 * play the message sound when changed, so people hear what they chose.
 */
function SoundSettings({ labels: labelsProp, ...flex }: SoundSettingsProps) {
  const labels = useLabels("soundSettings", defaultLabels, labelsProp);
  const { on, volume, setOn, setVolume, sample } = useSounds();
  return (
    <Column fillWidth gap="8" {...flex}>
      <Setting variant="pill" label={labels.sounds}>
        <Switch
          checked={on}
          onCheckedChange={(checked) => {
            setOn(checked);
            if (checked) void sample();
          }}
        />
      </Setting>
      <Slider
        variant="row"
        label={labels.volume}
        showValue
        min={0}
        max={100}
        step={5}
        value={volume}
        disabled={!on}
        formatValue={(value) => `${value}%`}
        onValueChange={setVolume}
        onValueCommit={() => void sample()}
      />
    </Column>
  );
}

SoundSettings.displayName = "SoundSettings";

export type { SoundSettingsLabels, SoundSettingsProps };
export { SoundSettings };
