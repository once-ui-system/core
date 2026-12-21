"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Button,
  Flex,
  Logo,
  NavIcon,
  Row,
  Kbar,
  useTheme,
  Animation,
  Text,
  ThemeSwitcher,
  Line,
} from "@once-ui-system/core";
import { layout } from "@/resources/once-ui.config";
import {
  PLATFORMS,
  counterpartSlug,
  isPlatformRoot,
  platformOfPath,
} from "@/resources/platforms";
import { FeedbackButtons } from "./FeedbackButtons";
import { AccountMenu } from "./AccountMenu";
import { Sidebar, NavigationItem } from "./Sidebar";
import { account, feedbackBoardUrl } from "@/resources/feedback";
import { flattenSlugs } from "./DocsContextSwitcher";
import { basePath } from "@/resources/versions";

export function Header({ sessionUrl }: { sessionUrl?: string } = {}) {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const platform = platformOfPath(pathname);

  useEffect(() => {
    setSidebarVisible(false);
  }, [pathname]);

  useEffect(() => {
    setIsMac(navigator.userAgent.toLowerCase().indexOf("mac") !== -1);
  }, []);

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  const [navigationItems, setNavigationItems] = useState<NavigationItem[]>([]);

  useEffect(() => {
    fetch(`${basePath}/api/navigation`)
      .then((res) => res.json())
      .then((data) => {
        setNavigationItems(data);
      })
      .catch((err) => console.error("Navigation fetch failed", err));
  }, []);

  // Function to convert navigation items to Kbar items recursively
  const convertToKbarItems = (items: NavigationItem[]) => {
    const kbarItems: any[] = [];

    items.forEach((item) => {
      if (item.children) {
        // This is a section/category
        // Add children items with this section name
        const childItems = convertToKbarItems(item.children);
        childItems.forEach((child) => {
          child.section = item.title;
        });
        kbarItems.push(...childItems);
      } else {
        const correctedSlug = item.slug
          .replace(/^src\\content\\/, "")
          .replace(/\\/g, "/");

        const defaultKeywords = `${item.title.toLowerCase()}, docs, documentation`;
        const keywords = item.keywords || defaultKeywords;

        kbarItems.push({
          id: correctedSlug,
          name: item.label || item.title,
          section: "Documentation",
          shortcut: [],
          keywords: keywords,
          href: `/${correctedSlug}`,
          icon: item.navIcon || "document",
        });
      }
    });

    return kbarItems;
  };

  // Search stays inside the platform being read, like the sidebar.
  const platformItems = platform.root
    ? (navigationItems.find((item) => item.slug === platform.root)?.children ?? [])
    : navigationItems.filter((item) => !isPlatformRoot(item.slug));
  const docsItems = convertToKbarItems(platformItems);
  const allSlugs = flattenSlugs(navigationItems);
  const platformKbarItems = PLATFORMS.filter((p) => p.id !== platform.id).map((p) => ({
    id: `platform-${p.id}`,
    name: `Switch to ${p.label} docs`,
    section: "Platform",
    shortcut: [],
    keywords: `${p.label.toLowerCase()}, platform, switch, ${p.id}`,
    perform: () => router.push(`/${counterpartSlug(pathname ?? "/", p, allSlugs)}`),
    icon: p.icon,
  }));
  const { theme, setTheme } = useTheme();

  const navigationKbarItems = [
    {
      id: "home",
      name: "Home",
      section: "Navigation",
      shortcut: [],
      keywords: "home, landing page",
      href: "/",
      icon: "home",
    },
  ];

  navigationKbarItems.push({
    id: "changelog",
    name: "Changelog",
    section: "Navigation",
    shortcut: [],
    keywords: "changelog, releases, versions, what changed",
    href: "https://github.com/once-ui-system/core/blob/main/CHANGELOG.md",
    icon: "github",
  });

  const kbar = [
    ...navigationKbarItems,
    ...docsItems,
    ...platformKbarItems,
    {
      id: "theme-toggle",
      name: theme === "dark" ? "Light mode" : "Dark mode",
      section: "Theme",
      shortcut: [],
      keywords: "light mode, dark mode, theme, toggle, switch, appearance",
      perform: () => {
        setTheme(theme === "dark" ? "light" : "dark");
      },
      icon: theme === "dark" ? "light" : "dark",
    },
  ];

  // Escape closes the phone menu and puts focus back on its button.
  useEffect(() => {
    if (!sidebarVisible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setSidebarVisible(false);
      document.querySelector<HTMLElement>('header [aria-label="Menu"]')?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [sidebarVisible]);

  useEffect(() => {
    if (sidebarVisible) {
      // Save current scroll position
      const scrollY = window.scrollY;
      // Add styles to prevent scrolling but maintain position
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = "100%";
    } else {
      // Restore scroll position when sidebar is closed
      const scrollY = document.body.style.top;
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      if (scrollY) {
        window.scrollTo(0, parseInt(scrollY || "0", 10) * -1);
      }
    }

    return () => {
      // Cleanup function to ensure body scroll is restored
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
    };
  }, [sidebarVisible]);

  return (
    <>
      <Flex
        as="header"
        background="page"
        horizontal="center"
        position="sticky"
        top="0"
        zIndex={9}
        fillWidth
        vertical="center"
        paddingY="12"
        paddingRight="16"
        paddingLeft="12"
      >
        <Row
          maxWidth={layout.header.width}
          vertical="center"
          horizontal="between"
          gap="l"
        >
          <Row fillWidth vertical="center" gap="8">
            <Animation
              triggerType="click"
              active={sidebarVisible}
              slideDown="1rem"
              scale={0.9}
              blur={0.5}
              duration={200}
              trigger={
                <Row hide m={{ hide: false }}>
                  <NavIcon onClick={toggleSidebar} active={sidebarVisible} />
                </Row>
              }
            >
              <Row
                width="24rem"
                style={{
                  height: "calc(100vh - var(--static-space-64))",
                  top: "3.25rem",
                  left: "-1.5rem",
                }}
                background="page"
                position="fixed"
                borderTop="neutral-alpha-medium"
                zIndex={9}
              >
                <Sidebar
                  data-scaling="110"
                  fillWidth
                  width={undefined}
                  padding="8"
                />
              </Row>
            </Animation>
            <Row vertical="end" gap="8">
              <Logo
                wordmark={{ light: "/trademarks/type-light.svg", dark: "/trademarks/type-dark.svg" }}
                size="s"
                href="/"
                alt="Once UI docs home"
              />
              {/* On a phone the theme switcher and the CTA need the room. */}
              <Row s={{ hide: true }}>
                <Text onBackground="neutral-weak" marginBottom="1">
                  Docs
                </Text>
              </Row>
            </Row>
          </Row>
          <Kbar
            s={{ hide: true }}
            items={kbar}
            radius="full"
            background="neutral-alpha-weak"
          >
            <Button
              data-border="rounded"
              size="s"
              variant="tertiary"
              weight="default"
            >
              <Row
                vertical="center"
                gap="16"
                style={{ marginLeft: "-0.5rem" }}
                paddingRight="8"
              >
                <Row
                  background="neutral-alpha-medium"
                  paddingX="8"
                  paddingY="4"
                  radius="full"
                  data-scaling="90"
                  textVariant="body-default-xs"
                  onBackground="neutral-medium"
                >
                  {isMac ? "Cmd" : "Ctrl"} k
                </Row>
                Search docs...
              </Row>
            </Button>
          </Kbar>
          <Row
            fillWidth
            horizontal="end"
            gap="12"
            data-border="rounded"
            vertical="center"
          >
            {/* On a phone the logo, theme switcher and CTA need the room. */}
            <Row gap="4" vertical="center" s={{ hide: true }}>
              <FeedbackButtons
                boardUrl={feedbackBoardUrl}
                labels={{
                  feedback: "Feedback",
                  changelog: "What's new",
                  openBoard: "Open the board",
                  close: "Close",
                }}
              />
            </Row>
            <ThemeSwitcher style={{ scale: 0.85 }} />
            <Line vert height="20" marginRight="8" s={{ hide: true }} />

            <Button href="https://once-ui.com" size="s">
              Open Once UI
            </Button>
            {/* The account sits at the far right, beside the CTA. */}
            <Row vertical="center" s={{ hide: true }}>
              <AccountMenu sessionUrl={sessionUrl} site={account.site} />
            </Row>
          </Row>
        </Row>
      </Flex>
    </>
  );
}
