import * as core from "@once-ui-system/core";
import { describe, expect, it } from "vitest";
import * as blocks from "../index.js";

/** 3.0, F10: the six compositions are this package's, and core's root no longer has them. */
const BLOCKS = [
  "Banner",
  "Book",
  "FamilyFooter",
  "LogoCloud",
  "ScrollToTop",
  "StyleOverlay",
  "StylePanel",
];

/** FamilyFooter's family: the default products and parent, and its helpers. */
const FAMILY = [
  "familyFooterLabelsHu",
  "familyHref",
  "familyParent",
  "familyProducts",
  "familySiblings",
];

/** The page sections and what describes them (`sections/`). */
const PAGE_SECTIONS = [
  "AboutSection",
  "ComparisonSection",
  "ContactSection",
  "CtaSection",
  "FaqSection",
  "FeaturesSection",
  "GallerySection",
  "HeroSection",
  "LogosSection",
  "PricingSection",
  "Sections",
  "StatsSection",
  "TeamSection",
  "TestimonialsSection",
  "aboutLayouts",
  "contactLayouts",
  "ctaLayouts",
  "faqLayouts",
  "featuresLayouts",
  "galleryLayouts",
  "heroLayoutGuide",
  "heroLayouts",
  "isSectionType",
  "logosLayouts",
  "pricingLayouts",
  "sectionComponents",
  "sectionSchemas",
  "sectionTypes",
  "statsLayouts",
  "teamLayouts",
  "testimonialsLayouts",
];

/** The settings blocks (`settings/`): profile, sign-in and security, organization. */
const SETTINGS = [
  "AccountSettings",
  "OrganizationSettings",
  "SecuritySettings",
  "SettingsDialog",
  "SettingsLabelsProvider",
  "SettingsLayout",
  "createDemoAccountAdapter",
  "createDemoOrganizationAdapter",
  "defaultSettingsLabels",
  "settingsLabelsHu",
  "useAccount",
  "useOrganization",
  "useSettingsDialog",
  "useSettingsLabels",
];

/** The newsletter blocks (`newsletter/`): sign-up opt-in, landing signup, settings row. */
const NEWSLETTER = [
  "NewsletterOptIn",
  "NewsletterSetting",
  "NewsletterSignup",
  "newsletterLabels",
  "newsletterLabelsHu",
];

/** The billing blocks (`billing/`): plans, checkout frame, overview, add-ons, credits, invoices, payouts. */
const BILLING = [
  "AddonList",
  "BalanceCard",
  "BillingLabelsProvider",
  "BillingOverview",
  "BillingProvider",
  "CheckoutDialog",
  "CreditsCard",
  "InvoiceList",
  "PayoutAccountCard",
  "PayoutList",
  "PlanPicker",
  "UpgradeNotice",
  "billingLabelsHu",
  "createDemoBillingAdapter",
  "createDemoPayoutsAdapter",
  "defaultBillingLabels",
  "demoBillingPlans",
  "formatPlanPrice",
  "intervalsOf",
  "priceFor",
  "toMajorUnits",
  "useBilling",
  "useBillingLabels",
];

/** The MCP OAuth consent screen (`oauth/`): logos, checkbox cards, notice states. */
const OAUTH = [
  "ConsentChoiceList",
  "ConsentLogos",
  "OAuthConsent",
  "OAuthConsentNotice",
  "consentClientAvatar",
  "consentReturnHost",
];

/** The landing kit (`landing/`): plan format, structures, check, worked plans and the renderer. */
const LANDING_KIT = [
  "customSectionType",
  "landingPlanVersion",
  "landingStructureIds",
  "LandingPage",
  "checkLandingPlan",
  "documentExamplePlan",
  "editorialExamplePlan",
  "formatLandingCheck",
  "landingExamplePlans",
  "landingGuide",
  "landingStructures",
  "sceneExamplePlan",
  // Phase 2: presets, effects, motion and two more structures.
  "cinemaExamplePlan",
  "tourExamplePlan",
  "draftMark",
  "effectForPreset",
  "isCoreEffect",
  "landingAccentIds",
  "landingCoreEffects",
  "landingEffects",
  "landingPresetGuide",
  "landingPresets",
  "landingProofMotions",
  "landingPurposeIds",
  "landingRenderingIds",
  "landingShowMotions",
  "landingWorldIds",
  "matchLandingSlots",
  "parseLandingPreset",
  "planFromPreset",
  "structureForPreset",
  // The plan as a brief: worked plans built by hand, and the parts.
  "landingFreeExamplePlans",
  "ClosingCta",
  "CountingStats",
  "LandingEffectSlot",
  "LineWave",
  "MomentBand",
  "StageHeader",
];

/** The app shell kit (`app/`): app.json's format, schema, check, resolvers, example and AppShell. */
const APP_SHELL = [
  "AppAppearance",
  "AppPageActions",
  "AppPageHeader",
  "AppShell",
  "AppSplash",
  "HelpMenu",
  "adjustableAppearance",
  "appAccountSections",
  "appAppearanceValues",
  "appAuthRedirect",
  "appEntry",
  "appEntryRoute",
  "appExampleManifest",
  "appFootItems",
  "appHrefMatchesRoute",
  "appHues",
  "appLabel",
  "appManifestKeys",
  "appManifestSchema",
  "appManifestVersion",
  "appMoreFootItems",
  "appNavCookieName",
  "appSettingsSections",
  "appShellLabelsHu",
  "appSlotNames",
  "appTopBarItems",
  "appWorkspaceSections",
  "appearanceStyle",
  "arrangeAppNav",
  "checkAppManifest",
  "defaultAppShellLabels",
  "fillAppHref",
  "formatAppCheck",
  "parseAppNavLayout",
  "resolveAppNav",
  "serializeAppNavLayout",
  "useAppAppearanceDefaults",
];

/** The sign-in flow (`auth/`): the screen, its adapters, labels and helpers. */
const AUTH = [
  "AuthError",
  "AuthFlow",
  "authErrorCodes",
  "authFieldStyles",
  "authHref",
  "authLabelsHu",
  "authLayouts",
  "authMethods",
  "authPlanFrom",
  "authViewFrom",
  "authViews",
  "betterAuthAdapter",
  "createDemoAuthAdapter",
  "defaultAuthLabels",
  "parseAuthView",
  "resolveAuthSpec",
  "safeAuthNext",
  "supabaseAuthAdapter",
];

/** 3.0, F11: StylePanel's sections are plain named exports, not statics on StylePanel. */
const SECTIONS = [
  "Root",
  "Group",
  "Row",
  "Theme",
  "Shape",
  "Brand",
  "Accent",
  "Neutral",
  "Tint",
  "Solid",
  "Effect",
  "Surface",
  "Density",
  "Scaling",
  "Transition",
  "DataStyle",
  "BodySize",
  "BodyLineHeight",
  "Page",
  "Color",
  "SolidStyle",
  "BodyText",
  "Advanced",
  "Fonts",
  "Section",
  "Site",
].map((part) => `StylePanel${part}`);

/** MascotPanel (after 3.0): the panel, its parts and hooks, and a random design. */
const MASCOT_PANEL = [
  "MascotPanel",
  ...[
    "Root",
    "Preview",
    "Actions",
    "Body",
    "Color",
    "Eyes",
    "Face",
    "Accessories",
    "Working",
    "Motion",
  ].map((part) => `MascotPanel${part}`),
  "useMascotPanel",
  "useMascotPanelLabels",
  "randomMascotDesign",
];

describe("@once-ui-system/blocks", () => {
  it("exports the six blocks, StylePanel's sections, its hook, MascotPanel, the page sections, the settings blocks and the landing kit", () => {
    expect(Object.keys(blocks).sort()).toEqual(
      [
        ...BLOCKS,
        ...FAMILY,
        ...SECTIONS,
        "useStylePanel",
        ...MASCOT_PANEL,
        ...PAGE_SECTIONS,
        ...SETTINGS,
        ...NEWSLETTER,
        ...BILLING,
        ...OAUTH,
        ...LANDING_KIT,
        ...APP_SHELL,
        ...AUTH,
      ].sort(),
    );
  });

  it.each([
    ...BLOCKS,
    ...FAMILY,
    ...SECTIONS,
    ...PAGE_SECTIONS,
    ...SETTINGS,
    ...NEWSLETTER,
    ...BILLING,
    ...OAUTH,
    ...MASCOT_PANEL,
    ...APP_SHELL,
    ...AUTH,
    "useStylePanel",
  ])("%s is not on @once-ui-system/core", (name) => {
    expect(name in core).toBe(false);
  });

  it.each(SECTIONS)("exports %s as a component", (name) => {
    expect(typeof (blocks as Record<string, unknown>)[name]).toBe("function");
  });

  it("attaches no sections to StylePanel", () => {
    expect(Object.keys(blocks.StylePanel).filter((key) => /^[A-Z]/.test(key))).toEqual([]);
  });
});

describe("consent helpers", () => {
  it("live outside the client module, so a server page can call them", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const source = fs.readFileSync(path.join(__dirname, "../oauth/helpers.ts"), "utf8");
    expect(source).not.toMatch(/^["']use client["']/m);
    expect(blocks.consentReturnHost("https://claude.ai/api/mcp/auth_callback")).toBe("claude.ai");
    expect(blocks.consentReturnHost("cursor://anysphere.cursor-mcp/oauth")).toBe(
      "anysphere.cursor-mcp",
    );
    expect(blocks.consentClientAvatar({ name: "acme" })).toEqual({ value: "A" });
  });
});
