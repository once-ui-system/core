"use client";

import {
  AccountSettings,
  createDemoAccountAdapter,
  SecuritySettings,
  SettingsDialog,
  useSettingsDialog,
} from "@once-ui-system/blocks";
import { Button, Column, Row, Setting, Switch, ThemeSwitcher } from "@once-ui-system/core";
import { useMemo, useState } from "react";

/**
 * SettingsDialog on the demo adapter, kept in the URL: open it, pick a
 * section, and the address bar reads `?settings=security`.
 */
export function SettingsDialogExample() {
  const account = useMemo(() => createDemoAccountAdapter(), []);
  const settings = useSettingsDialog();
  const [digest, setDigest] = useState(true);
  return (
    <>
      <Row gap="8" wrap horizontal="center">
        <Button variant="secondary" prefixIcon="settings" onClick={() => settings.openSettings()}>
          Settings
        </Button>
        <Button variant="tertiary" onClick={() => settings.openSettings("notifications")}>
          Notifications
        </Button>
      </Row>
      <SettingsDialog
        {...settings.dialogProps}
        sections={[
          {
            value: "account",
            label: "Account",
            icon: "person",
            keywords: ["name", "email", "photo"],
            content: <AccountSettings adapter={account} />,
          },
          {
            value: "security",
            label: "Sign-in & security",
            icon: "security",
            keywords: ["password", "two-step", "sessions"],
            content: <SecuritySettings adapter={account} />,
          },
          {
            value: "appearance",
            label: "Appearance",
            icon: "light",
            group: "app",
            keywords: ["theme", "dark", "light"],
            content: (
              <Column fillWidth>
                <Setting label="Theme" description="Light, dark or the system's.">
                  <ThemeSwitcher />
                </Setting>
              </Column>
            ),
          },
          {
            value: "notifications",
            label: "Notifications",
            icon: "bell",
            group: "app",
            keywords: ["email", "digest"],
            content: (
              <Column fillWidth>
                <Setting label="Weekly digest" description="One email on Mondays.">
                  <Switch aria-label="Weekly digest" checked={digest} onCheckedChange={setDigest} />
                </Setting>
              </Column>
            ),
          },
        ]}
        links={[{ label: "API keys", href: "#api-keys", icon: "key" }]}
      />
    </>
  );
}
