"use client";

import { createContext, useContext } from "react";
import {
  iconLibrary as defaultIcons,
  type IconComponent,
  type IconLibrary,
  type IconName,
} from "../icons.js";

export const IconContext = createContext<{
  icons: IconLibrary;
  /** Filled counterparts, for `<Icon variant="solid">`. Empty until an app registers them. */
  solidIcons: Partial<Record<IconName, IconComponent>>;
}>({
  icons: defaultIcons,
  solidIcons: {},
});

export const IconProvider = ({
  icons,
  solidIcons,
  children,
}: {
  icons?: Partial<IconLibrary> | Record<string, IconComponent>;
  /**
   * Filled icons for `<Icon variant="solid">`: core's set from
   * `@once-ui-system/core/icons/solid`, your own, or both merged. A name with
   * no solid version falls back to its line icon.
   */
  solidIcons?: Partial<Record<IconName, IconComponent>> | Record<string, IconComponent>;
  children: React.ReactNode;
}) => {
  const mergedIcons = { ...defaultIcons } as IconLibrary;

  if (icons) {
    for (const [key, icon] of Object.entries(icons)) {
      if (icon !== undefined) {
        mergedIcons[key as IconName] = icon;
      }
    }
  }

  const mergedSolid: Partial<Record<IconName, IconComponent>> = {};
  if (solidIcons) {
    for (const [key, icon] of Object.entries(solidIcons)) {
      if (icon !== undefined) mergedSolid[key as IconName] = icon;
    }
  }

  return (
    <IconContext.Provider value={{ icons: mergedIcons, solidIcons: mergedSolid }}>
      {children}
    </IconContext.Provider>
  );
};

export const useIcons = () => useContext(IconContext);
