import { Column, Grid, IconButton, Logo, Row, SmartLink, Tag, Text } from "@once-ui-system/core";
import { social } from "@/resources";

// The product set mirrors the once-ui.com footer. Seven templates became
// surfaces of Stack and Supa Social became Orbit Core; their old product URLs
// only redirect now.
const navigation = [
  {
    title: "Products",
    items: [
      { label: "Stack", href: "https://once-ui.com/stack", tag: "New" },
      { label: "Once UI Core", href: "https://once-ui.com/products/once-ui-core" },
      { label: "Once UI Blocks", href: "/blocks/quickStart" },
      { label: "Orbit Core", href: "https://once-ui.com/products/orbit-core" },
    ],
  },
  {
    title: "Free",
    items: [
      { label: "Magic Portfolio", href: "https://once-ui.com/products/magic-portfolio" },
      { label: "Magic Docs", href: "https://once-ui.com/products/magic-docs" },
      { label: "Once UI Starter", href: "https://once-ui.com/products/once-ui-starter" },
      { label: "Once UI Figma", href: "https://once-ui.com/figma" },
    ],
  },
  {
    title: "Learn",
    items: [
      { label: "Pricing", href: "https://once-ui.com/pricing" },
      { label: "Canvas", href: "https://once-ui.com/canvas" },
      { label: "Documentation", href: "/" },
      { label: "Changelog", href: "https://github.com/once-ui-system/core/blob/main/CHANGELOG.md" },
      { label: "Handbook", href: "https://handbook.once-ui.com" },
      // 1.8.x is the archive now that 2.0 is `latest`.
      { label: "1.x docs", href: "https://v1.docs.once-ui.com" },
    ],
  },
  {
    title: "Resources",
    items: [
      { label: "Blog", href: "https://blog.once-ui.com" },
      { label: "Sponsor Once UI", href: "https://once-ui.com/support" },
      { label: "About us", href: "https://once-ui.com/about" },
      { label: "Contact us", href: "https://once-ui.com/contact" },
      { label: "Merch store", href: "https://store.dopler.app" },
      { label: "Brand assets", href: "https://once-ui.com/brand" },
    ],
  },
  {
    title: "Legal",
    items: [
      { label: "Terms of Use", href: "https://once-ui.com/terms-of-use" },
      { label: "Privacy Policy", href: "https://once-ui.com/privacy-policy" },
      { label: "License Agreement", href: "https://once-ui.com/license-agreement" },
    ],
  },
];

const Footer = () => {
  return (
    <Column
      as="footer"
      fillWidth
      horizontal="center"
      paddingTop="80"
      paddingBottom="16"
      borderTop="neutral-alpha-medium"
    >
      <Column maxWidth="xl" paddingX="l" horizontal="center" gap="48">
        <Grid fillWidth columns={5} m={{ columns: 3 }} s={{ columns: 2 }} gap="32">
          {navigation.map((section) => (
            <Column key={section.title} gap="24" paddingY="8">
              <Text textVariant="label-default-s">{section.title}</Text>
              <Row fillWidth s={{ direction: "column" }} gap="24">
                <Column fillWidth key={`${section.title}-${section.title}`} gap="16">
                  {section.items.map((item: any) => (
                    <SmartLink key={`${item.label}-${item.href}`} href={item.href} unstyled>
                      <Text textVariant="body-default-s" onBackground="neutral-weak">
                        {item.label}
                      </Text>
                      {item.tag && (
                        <Tag style={{ transform: "scale(0.9)" }} tone="brand" size="s">
                          {item.tag}
                        </Tag>
                      )}
                    </SmartLink>
                  ))}
                </Column>
              </Row>
            </Column>
          ))}
        </Grid>
        <Row
          fillWidth
          inline
          gap="8"
          vertical="center"
          textVariant="label-default-s"
          onBackground="neutral-weak"
          s={{ direction: "column", horizontal: "start" }}
        >
          <Row paddingRight="8">
            <Logo
              size="s"
              href="/"
              alt="Once UI docs home"
              icon={{ light: "/trademarks/icon-light.svg", dark: "/trademarks/icon-dark.svg" }}
            />
          </Row>
          <Row wrap fillWidth gap="4">
            Built with curiosity by{" "}
            <SmartLink href="https://lorant.one" unstyled>
              Lorant One
            </SmartLink>{" "}
            and the{" "}
            <SmartLink href="https://designengineers.club" unstyled>
              Design Engineers Club
            </SmartLink>
          </Row>
          <Row gap="8">
            {social.map((item) => (
              <IconButton
                data-border="rounded"
                icon={item.icon}
                variant="tertiary"
                size="l"
                key={item.link}
                href={item.link}
                aria-label={item.name}
              />
            ))}
          </Row>
        </Row>
      </Column>
    </Column>
  );
};

export { Footer };
