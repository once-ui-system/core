"use client";

import { AccountSettings } from "../settings/AccountSettings.js";
import { OrganizationSettings } from "../settings/OrganizationSettings.js";
import { SecuritySettings } from "../settings/SecuritySettings.js";
import type {
  AccountAdapter,
  OrganizationAdapter,
  SettingsDialogSection,
} from "../settings/types.js";
import { type AppShellLabels, defaultAppShellLabels } from "./labels.js";

export interface AppSettingsSectionsOptions {
  /** Fills `profile` and `security`. */
  account?: AccountAdapter;
  /** Fills the workspace's `general`. */
  organization?: OrganizationAdapter;
  labels?: Partial<AppShellLabels>;
}

/**
 * The settings blocks as AppShell sections, by the names app.json lists them
 * under (`profile`, `security`, `general`): pass the result as the shell's
 * `adapters.settingsSections`, beside any sections of the app's own.
 */
export function appSettingsSections({
  account,
  organization,
  labels: labelsProp,
}: AppSettingsSectionsOptions): Record<string, Omit<SettingsDialogSection, "value">> {
  const labels = { ...defaultAppShellLabels, ...labelsProp };
  const sections: Record<string, Omit<SettingsDialogSection, "value">> = {};
  if (account) {
    sections.profile = {
      icon: "person",
      label: labels.account,
      content: <AccountSettings adapter={account} hideHeader />,
    };
    sections.security = {
      icon: "security",
      label: labels.security,
      content: <SecuritySettings adapter={account} hideHeader />,
    };
  }
  if (organization) {
    sections.general = {
      icon: "settings",
      label: labels.workspaceSettings,
      content: <OrganizationSettings adapter={organization} hideHeader />,
    };
  }
  return sections;
}
