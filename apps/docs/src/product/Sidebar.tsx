"use client";

import {
  ColorScheme,
  Column,
  Flex,
  type IconName,
  Nav,
  NavGroup,
  NavItem,
  NavSection,
  Row,
  Schemes,
  Skeleton,
} from "@once-ui-system/core";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { layout } from "@/resources";
import { isPlatformRoot, platformOfPath } from "@/resources/platforms";
import { AVAILABILITY, type Availability } from "./availability";
import { DocsContextSwitcher, flattenSlugs } from "./DocsContextSwitcher";

import { basePath } from "@/resources/versions";

// Global navigation cache to prevent refetching
let globalNavigationCache: any = null;

export interface NavigationItem
  extends Omit<React.ComponentProps<typeof Flex>, "title" | "label" | "children"> {
  slug: string;
  title: string;
  label?: string;
  order?: number;
  children?: NavigationItem[];
  updatedAt: string;
  schemes?: Schemes;
  keywords?: string;
  pro?: boolean;
  navIcon?: string;
  navTag?: string;
  navLabel?: string;
  navTagVariant?: ColorScheme;
  status?: Availability;
}

/** Pages stop showing their "New" or "Update" pill this long after they change. */
const RECENT_MS = 60 * 24 * 60 * 60 * 1000;

/**
 * The pill at a page's row end. Availability outranks recency: something can
 * be both new and unreleased, and "you cannot install this yet" is the one
 * worth the space. A recency tag goes after 60 days.
 */
const pillOf = (item: NavigationItem) => {
  if (item.status) return AVAILABILITY[item.status].tag;
  if (!item.navTag) return undefined;
  if (item.updatedAt && Date.now() - new Date(item.updatedAt).getTime() > RECENT_MS)
    return undefined;
  return item.navTag;
};

interface SidebarProps extends Omit<React.ComponentProps<typeof Flex>, "children"> {
  initialNavigation?: NavigationItem[];
}

// Memoized navigation item component to prevent re-renders
const NavigationItemComponent: React.FC<{
  item: NavigationItem;
  depth: number;
  pathname: string;
  renderNavigation: (items: NavigationItem[], depth: number) => React.ReactNode;
}> = ({ item, depth, pathname, renderNavigation }) => {
  const correctedSlug = item.slug;

  // Extract the path segments for better matching
  const pathSegments = pathname.split("/").filter(Boolean);

  // For top-level directories, check if their name is in the pathname segments
  // This will match routes like "/quick-start" for the "once-ui" parent
  const isTopLevelMatch =
    depth === 0 &&
    pathSegments.length >= 2 &&
    pathSegments[0] === "docs" &&
    correctedSlug.split("/")[0] === pathSegments[1];

  // For deeper items, check for exact match or if it's a parent path
  const isExactMatch = pathname === `/${correctedSlug}`;
  const isParentPath = pathname.startsWith(`/${correctedSlug}/`);

  // Only consider exact matches for selection, not parent paths
  const isSelected = isExactMatch;

  // Use this for accordion open state - if it's a parent or exact match
  const isActive = isExactMatch || isParentPath || isTopLevelMatch;

  // Check if the current path is within this section by comparing path segments
  // This is more reliable for deeper nested routes
  const isPathWithinSection = (() => {
    // Skip this check for empty paths
    if (!correctedSlug) return false;

    const sectionSegments = correctedSlug.split("/").filter(Boolean);

    // If there aren't enough segments in the path, it can't be within this section
    if (pathSegments.length < sectionSegments.length) return false;

    // Check if all section segments match the corresponding path segments
    for (let i = 0; i < sectionSegments.length; i++) {
      if (pathSegments[i] !== sectionSegments[i]) {
        return false;
      }
    }

    return true;
  })();

  // For accordion sections, check if any child's path is in the current URL
  const hasActiveChild = item.children?.some((child) => {
    const childSlug = child.slug;
    const childSegments = childSlug.split("/").filter(Boolean);

    // Check if the pathname segments match this child's segments
    if (pathSegments.length >= childSegments.length) {
      for (let i = 0; i < childSegments.length; i++) {
        if (pathSegments[i] !== childSegments[i]) {
          return false;
        }
      }
      return true;
    }

    return false;
  });

  // Check if current section should be open based on path matching
  // This ensures the section is open when arriving at a page within this section
  const shouldBeOpen = isSelected || hasActiveChild || isParentPath || isPathWithinSection;

  // Opens when navigation lands inside the section, and the reader can still
  // fold it away. (In 2.x a bare `open` on Accordion did both; in 3.0 `open`
  // controls it, so the state lives here.)
  const [open, setOpen] = useState(shouldBeOpen);
  useEffect(() => {
    setOpen(shouldBeOpen);
  }, [shouldBeOpen]);

  if (item.children) {
    return layout.sidebar.collapsible ? (
      <NavGroup label={item.title} open={open} onOpenChange={setOpen} badge={pillOf(item)}>
        {renderNavigation(item.children, depth + 1)}
      </NavGroup>
    ) : (
      <NavSection label={item.title}>{renderNavigation(item.children, depth + 1)}</NavSection>
    );
  }

  return (
    <NavItem
      href={`/${correctedSlug}`}
      label={item.navLabel || item.label || item.title}
      badge={pillOf(item)}
      selected={isSelected}
    />
  );
};

// Add display name and memoize with a less aggressive comparison function
const NavigationItem = React.memo(NavigationItemComponent, (prevProps, nextProps) => {
  // Always re-render if the pathname changes - this is critical for active state updates
  if (prevProps.pathname !== nextProps.pathname) {
    return false; // Different pathname means we should re-render
  }

  // Otherwise, only re-render if the item itself changes
  return prevProps.item === nextProps.item;
});

NavigationItem.displayName = "NavigationItem";

// Memoized resource link component
const ResourceLinkComponent: React.FC<{
  href: string;
  icon: IconName;
  label: string;
  pathname: string;
  /** A recency label, drawn like a page's `navTag`: a brand dot and the word. */
  tag?: string;
}> = ({ href, icon, label, pathname, tag }) => {
  return <NavItem href={href} icon={icon} label={label} badge={tag} selected={pathname === href} />;
};

// Add display name and memoize with a less aggressive comparison function
const ResourceLink = React.memo(ResourceLinkComponent, (prevProps, nextProps) => {
  // Always re-render if the pathname changes - this is critical for active state updates
  if (prevProps.pathname !== nextProps.pathname) {
    return false; // Different pathname means we should re-render
  }

  // Otherwise, only re-render if the href, icon or tag changes
  return (
    prevProps.href === nextProps.href &&
    prevProps.icon === nextProps.icon &&
    prevProps.tag === nextProps.tag
  );
});

ResourceLink.displayName = "ResourceLink";

// Create a stable version of the sidebar that doesn't re-render
const SidebarContent: React.FC<{
  navigation: NavigationItem[];
  pathname: string;
}> = React.memo(
  ({ navigation, pathname }) => {
    // Create a render function that captures the current pathname
    const renderNavigation = (items: NavigationItem[], depth = 0) => {
      return (
        <>
          {items.map((item) => (
            <NavigationItem
              key={item.slug}
              item={item}
              depth={depth}
              pathname={pathname}
              renderNavigation={renderNavigation}
            />
          ))}
        </>
      );
    };

    /* Each platform is its own site context: web shows everything but the
       other platforms' folders, a platform with its own folder shows only
       that folder's pages, lifted to the top level. */
    const platform = platformOfPath(pathname);
    const visible = platform.root
      ? (navigation.find((item) => item.slug === platform.root)?.children ?? [])
      : navigation.filter((item) => !isPlatformRoot(item.slug));

    // Release history lives on GitHub, generated from CHANGELOG.md.
    const resourcesSection = (
      <NavSection label="Resources">
        {/* The blocks surface has its own catalogue and hides this sidebar,
            so this is the way into it from the reference. Free with 2.0. */}
        {platform.id === "web" && (
          <ResourceLink
            href="/blocks/quickStart"
            icon="apps"
            label="Blocks"
            tag="New"
            pathname={pathname}
          />
        )}
        <ResourceLink
          href="https://github.com/once-ui-system/core/blob/main/CHANGELOG.md"
          icon="github"
          label="Changelog"
          pathname={pathname}
        />
      </NavSection>
    );

    // Pages first under one heading, then the folders under another, so each
    // block is named instead of set apart by an empty gap.
    const pages = visible.filter((item) => !item.children);
    const folders = visible.filter((item) => item.children);

    return (
      <Nav density="compact" aria-label="Documentation">
        {pages.length > 0 && (
          <NavSection label="Get started">{renderNavigation(pages, 0)}</NavSection>
        )}
        {folders.length > 0 && (
          <NavSection label="Reference">{renderNavigation(folders, 0)}</NavSection>
        )}
        {resourcesSection}
      </Nav>
    );
  },
  (prevProps, nextProps) => {
    // Always re-render if pathname changes
    if (prevProps.pathname !== nextProps.pathname) {
      return false; // Different pathname means we should re-render
    }

    // Otherwise, only re-render if navigation changes
    return prevProps.navigation === nextProps.navigation;
  },
);

SidebarContent.displayName = "SidebarContent";

const Sidebar: React.FC<SidebarProps> = ({ initialNavigation, ...rest }) => {
  const [navigation, setNavigation] = useState<NavigationItem[]>(initialNavigation || []);
  const [hasLoaded, setHasLoaded] = useState(false);
  const pathname = usePathname();

  /**
   * The blocks surface brings its own catalogue.
   *
   * It lives under the same root layout as the documentation, so without this
   * a reader browsing blocks would get a nav for the component reference
   * beside a nav for the thing they are actually looking at. Standing down
   * here keeps the decision in one place rather than making the root layout
   * aware of which section it is rendering, which a server layout cannot ask.
   */
  const isBlocks = pathname?.startsWith("/blocks");

  // Load navigation data only once, using global cache
  useEffect(() => {
    // Use initialNavigation if provided
    if (initialNavigation && initialNavigation.length > 0) {
      setNavigation(initialNavigation);
      globalNavigationCache = initialNavigation;
      setHasLoaded(true);
      return;
    }

    // Use global cache if available
    if (globalNavigationCache) {
      setNavigation(globalNavigationCache);
      setHasLoaded(true);
      return;
    }

    // Fetch only if not loaded and no global cache
    if (!hasLoaded) {
      fetch(`${basePath}/api/navigation`)
        .then((res) => res.json())
        .then((data) => {
          setNavigation(data);
          globalNavigationCache = data; // Cache globally
          setHasLoaded(true);
        })
        .catch((err) => {
          console.error("Navigation fetch failed", err);
          setHasLoaded(true);
        });
    }
  }, [initialNavigation, hasLoaded]);

  if (isBlocks) return null;

  return (
    <Column
      fillHeight
      width={layout.sidebar.width}
      minWidth={layout.sidebar.width}
      paddingY="4"
      {...rest}
    >
      <Column
        position="sticky"
        fillHeight
        gap="4"
        overflowY="auto"
        padding="12"
        style={{ maxHeight: "calc(100vh - 4rem)", top: "3.875rem" }}
      >
        <Row fillWidth paddingBottom="12">
          <DocsContextSwitcher slugs={flattenSlugs(navigation)} />
        </Row>
        {hasLoaded ? (
          <SidebarContent key={pathname} navigation={navigation} pathname={pathname} />
        ) : (
          <Column fillWidth gap="4">
            {Array.from({ length: 7 }).map((_, i) => (
              <Row key={i} height="32" paddingX="4" vertical="center">
                <Row fill radius="l" overflow="hidden" opacity={50}>
                  <Skeleton shape="block" delay={i.toString() as any} />
                </Row>
              </Row>
            ))}
          </Column>
        )}
      </Column>
    </Column>
  );
};

// Use a custom comparison function for the entire Sidebar component
const MemoizedSidebar = React.memo(Sidebar, (prevProps, nextProps) => {
  // Only re-render if the initialNavigation changes
  // The component will re-render when pathname changes via usePathname hook internally
  return prevProps.initialNavigation === nextProps.initialNavigation;
});

MemoizedSidebar.displayName = "MemoizedSidebar";

export { MemoizedSidebar as Sidebar };
