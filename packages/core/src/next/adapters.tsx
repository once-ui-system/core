"use client";

import NextImageModule from "next/image.js";
import NextLinkModule from "next/link.js";
import { usePathname, useRouter } from "next/navigation.js";
import type React from "react";
import { useCallback, useContext } from "react";
import {
  type AdapterImageProps,
  type AdapterLinkProps,
  AdapterProvider,
  type OnceUIAdapters,
} from "../contexts/AdapterProvider.js";
import { LayoutProvider as BaseLayoutProvider } from "../contexts/LayoutProvider.js";
import { QuietLinksContext } from "../internal/QuietLinksContext.js";

/**
 * Next.js adapter bindings — the ONLY runtime `next/*` imports in core
 * (enforced by framework-boundary.test.ts). Imported via the
 * `@once-ui-system/core/next` subpath, never the root barrel, so non-Next
 * bundlers never resolve `next/*`. This module becomes the seed of
 * `@once-ui-system/nextjs` in 2.0 Phase 4.
 *
 * The `"use client"` directive lives here rather than on the subpath's
 * index, so the same entry can also export server route handlers.
 */

// `next` ships CommonJS with no exports map, so the specifiers name the file
// (`next/link.js`), and the default import is whatever the loader makes of
// `exports.default`: a bundler hands back the component, Node's ESM loader
// the module object. Take `.default` when it is there.
// Typed for both resolutions: NodeNext (the build) types the import as the
// module, bundler resolution (tests, apps) as the component.
type Interop<M> = M extends { default: infer D } ? D : M;
const interopDefault = <M,>(mod: M): Interop<M> =>
  ((mod as { default?: unknown }).default ?? mod) as Interop<M>;
const NextLink = interopDefault(NextLinkModule);
const NextImage = interopDefault(NextImageModule);

const NextAdapterLink = ({
  ref,
  href,
  children,
  ...props
}: AdapterLinkProps & { ref?: React.Ref<HTMLAnchorElement> }) => {
  const quiet = useContext(QuietLinksContext);
  return (
    <NextLink href={href} ref={ref} {...props} {...(quiet && { prefetch: false })}>
      {children}
    </NextLink>
  );
};
NextAdapterLink.displayName = "NextAdapterLink";

// `priority` becomes `loading="eager"` plus `fetchPriority="high"`, as the
// DOM default does, rather than next/image's own `priority`: Next 16
// deprecated that for `preload`, which only adds a <link rel="preload"> and
// leaves the image at normal fetch priority. On Stack and Aveiro the LCP image
// waited 2.2 s and 4.2 s to start loading on mobile. A high-priority <img> in the
// server HTML is what the browser's preload scanner already finds first.
const NextAdapterImage = ({ width, height, priority, ...props }: AdapterImageProps) => (
  <NextImage
    width={width}
    height={height}
    {...(priority && { loading: "eager", fetchPriority: "high" })}
    {...props}
  />
);

const useNextNavigate = (): ((href: string) => void) => {
  const router = useRouter();
  return useCallback((href: string) => router.push(href), [router]);
};

export const nextAdapters: OnceUIAdapters = {
  Link: NextAdapterLink,
  Image: NextAdapterImage,
  usePathname,
  useNavigate: useNextNavigate,
};

export interface NextAdapterProviderProps {
  children: React.ReactNode;
}

export const NextAdapterProvider = ({ children }: NextAdapterProviderProps) => (
  <AdapterProvider adapters={nextAdapters}>{children}</AdapterProvider>
);

/**
 * Drop-in replacement for core's `LayoutProvider`, with the Next adapters
 * already installed.
 *
 * This is the whole migration for a Next.js app on 1.8.x: change the import
 * path for `LayoutProvider`, and `SmartLink`, `Button`/`Card`/`ToggleButton`
 * with an `href`, `Media`, `Logo`, `MegaMenu` and `Kbar` keep routing through
 * next/link and next/image exactly as before. No provider is added to the tree
 * and no props change.
 *
 *     - import { LayoutProvider } from "@once-ui-system/core";
 *     + import { LayoutProvider } from "@once-ui-system/core/next";
 *
 * Detection is deliberately not attempted. The adapters include two hooks whose
 * implementations call different numbers of hooks — the DOM `useNavigate`
 * returns a closure, the Next one calls `useRouter` and `useCallback` — so
 * swapping them after mount breaks the rules of hooks. Resolution has to be
 * settled before the first render, and a browser bundle has no synchronous way
 * to conditionally resolve an optional module. An explicit import is the
 * honest, bundler-independent version of the same thing.
 *
 * Apps that already compose `AdapterProvider` themselves can keep using
 * `NextAdapterProvider` directly; this only removes the boilerplate for the
 * common case.
 */
export const LayoutProvider = ({
  children,
  ...props
}: React.ComponentProps<typeof BaseLayoutProvider>) => (
  <NextAdapterProvider>
    <BaseLayoutProvider {...props}>{children}</BaseLayoutProvider>
  </NextAdapterProvider>
);
