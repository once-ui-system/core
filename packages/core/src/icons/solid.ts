import type { BuiltInIconName } from "../icons.js";
import { createIcon, type IconComponent } from "./renderIcon.js";
import { solidIconData } from "./solidData.js";

/**
 * The solid set: every built-in icon, filled. It is a separate entry so an app
 * pays for it only when it imports it (`Icon` looks icons up by name at
 * runtime, so nothing in the registry is tree-shaken). Register it once:
 *
 * ```tsx
 * import { solidIconLibrary } from "@once-ui-system/core/icons/solid";
 *
 * <IconProvider solidIcons={solidIconLibrary}>…</IconProvider>
 * ```
 *
 * then ask for it per icon with `<Icon name="home" variant="solid" />`.
 */
export const solidIconLibrary = Object.fromEntries(
  Object.entries(solidIconData).map(([name, data]) => [name, createIcon(data)]),
) as Record<BuiltInIconName, IconComponent>;
