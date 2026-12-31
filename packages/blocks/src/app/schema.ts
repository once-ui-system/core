import { authFieldStyles, authLayouts, authMethods } from "../auth/types.js";
import {
  appAppearanceValues,
  appFootItems,
  appHues,
  appMoreFootItems,
  appSlotNames,
  appTopBarItems,
} from "./manifest.js";

// The manifest as JSON Schema (draft 2020-12), for editors and models that
// validate `app.json` while writing it. `checkAppManifest` checks what a
// schema cannot: ids used once, a tab bar of real entries, routes and icons
// the app has. `once-ui app schema` prints it.

const label = {
  type: "string",
  minLength: 1,
  description: "Words, or t:key for a translated label.",
};
const href = {
  type: "string",
  pattern: "^(/|https://)",
  description: "A path in the app ({workspace} is filled in) or an https URL.",
};
const gate = {
  feature: {
    type: "string",
    description: "A feature switch key; `!key` shows the entry only while that feature is off.",
  },
  can: {
    description: "Capabilities, any one of which shows the entry.",
    oneOf: [{ type: "string" }, { type: "array", items: { type: "string" }, minItems: 1 }],
  },
  role: { type: "string", description: "The lowest role, from roles, that sees the entry." },
  badge: { type: "string", description: "A badges adapter key, or new." },
  match: { type: "array", items: href, description: "More paths that select the entry." },
};
const child = {
  type: "object",
  required: ["id", "label", "href"],
  additionalProperties: false,
  properties: { id: { type: "string" }, label, href, ...gate },
};
const setting = (values: readonly string[] | undefined) => {
  const value = values ? { enum: [...values] } : { type: "string" };
  return {
    type: "object",
    required: ["default"],
    additionalProperties: false,
    properties: {
      default: value,
      userAdjustable: { type: "boolean" },
      options: { type: "array", items: value, minItems: 2, uniqueItems: true },
    },
  };
};

export const appManifestSchema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://once-ui.com/schema/app.v1.json",
  title: "Once UI app manifest (app.json)",
  description:
    "Describes a signed-in app's shell; AppShell from @once-ui-system/blocks draws it. Pages stay the app's own.",
  type: "object",
  required: ["version", "app", "nav"],
  additionalProperties: false,
  properties: {
    $schema: { type: "string" },
    version: { const: 1 },
    app: {
      type: "object",
      required: ["name", "home"],
      additionalProperties: false,
      properties: {
        name: label,
        logo: { type: "string" },
        wordmark: {
          anyOf: [
            { type: "string" },
            {
              type: "object",
              required: ["light", "dark"],
              additionalProperties: false,
              properties: { light: { type: "string" }, dark: { type: "string" } },
            },
          ],
        },
        home: href,
      },
    },
    appearance: {
      type: "object",
      additionalProperties: false,
      properties: {
        theme: setting(appAppearanceValues.theme),
        density: setting(appAppearanceValues.density),
        scaling: setting(appAppearanceValues.scaling),
        border: setting(appAppearanceValues.border),
        mobileSize: setting(appAppearanceValues.mobileSize),
        tint: setting(appAppearanceValues.tint),
        emphasis: setting(appAppearanceValues.emphasis),
        accent: setting(undefined),
        persist: { enum: ["local", "account"] },
      },
    },
    roles: { type: "array", items: { type: "string" }, uniqueItems: true },
    workspaces: {
      type: "object",
      additionalProperties: false,
      properties: {
        route: { type: "string", pattern: "\\{workspace\\}" },
        create: { oneOf: [href, { const: false }] },
      },
    },
    entry: {
      type: "object",
      additionalProperties: false,
      description: "What `/` is: the landing page for visitors, the app for people with a session.",
      properties: {
        signedIn: { enum: ["app", "landing"] },
        landing: href,
        start: href,
        splash: { enum: ["mascot", "logo", "spinner", false] },
        minSplash: { type: "integer", minimum: 0, maximum: 5000 },
      },
    },
    auth: {
      type: "object",
      required: ["signIn", "protect"],
      additionalProperties: false,
      properties: {
        signIn: href,
        protect: { type: "array", items: { type: "string" }, minItems: 1 },
        onboarding: href,
        after: href,
        methods: {
          type: "array",
          items: { enum: [...authMethods] },
          minItems: 1,
          uniqueItems: true,
          description: "Ways in by email; the first is the default tab.",
        },
        providers: {
          type: "array",
          items: { type: "string" },
          uniqueItems: true,
          description: "Social sign-in in the order shown: google, github, apple…",
        },
        signUp: {
          oneOf: [
            { const: false },
            {
              type: "object",
              additionalProperties: false,
              properties: {
                consent: { enum: ["checkbox", "notice"] },
                fields: { type: "array", items: { enum: ["name"] }, uniqueItems: true },
              },
            },
          ],
        },
        access: {
          type: "object",
          required: ["href"],
          additionalProperties: false,
          properties: { href, label: { type: "string" } },
          description:
            "While signUp is false: where someone without an invitation goes (request form, waitlist).",
        },
        legal: {
          type: "object",
          additionalProperties: false,
          properties: { terms: href, privacy: href },
        },
        layout: { enum: [...authLayouts] },
        fields: { enum: [...authFieldStyles] },
        twoFactor: { type: "boolean" },
        password: {
          type: "object",
          additionalProperties: false,
          properties: { minLength: { type: "integer", minimum: 6 } },
        },
      },
    },
    nav: {
      type: "object",
      required: ["rail", "sections"],
      additionalProperties: false,
      properties: {
        rail: { enum: ["icons", "full"] },
        sections: {
          type: "array",
          minItems: 1,
          items: {
            type: "object",
            required: ["id", "items"],
            additionalProperties: false,
            properties: {
              id: { type: "string" },
              label,
              items: {
                type: "array",
                minItems: 1,
                items: {
                  type: "object",
                  required: ["id", "label", "icon", "href"],
                  additionalProperties: false,
                  properties: {
                    id: { type: "string" },
                    label,
                    icon: { type: "string", description: "A core IconName." },
                    hue: {
                      enum: [...appHues],
                      description: "The icon's colour on the phone launcher.",
                    },
                    href,
                    ...gate,
                    more: {
                      type: "boolean",
                      description: "Starts under More at the end of the rail.",
                    },
                    items: { type: "array", minItems: 1, items: child },
                    tabs: {
                      type: "array",
                      minItems: 2,
                      items: child,
                      description: "The section's pages, as tabs in the page header.",
                    },
                    info: { ...label, description: "Behind the page header's info icon." },
                  },
                },
              },
            },
          },
        },
        customize: {
          type: "boolean",
          description: "People may reorder rows, move them under More and pick phone tabs.",
        },
        foot: { type: "array", items: { enum: [...appFootItems] }, uniqueItems: true },
      },
    },
    header: { type: "boolean", description: "Every page gets a header named by its nav entry." },
    phone: {
      type: "object",
      required: ["tabBar"],
      additionalProperties: false,
      properties: {
        tabBar: { type: "array", items: { type: "string" }, maxItems: 4 },
        more: { type: "boolean" },
        moreLook: { enum: ["sheet", "launcher"] },
        style: { enum: ["floating", "docked"] },
        onScroll: { enum: ["shrink", "hide", "none"] },
        pullToRefresh: { type: "boolean" },
        moreFoot: { type: "array", items: { enum: [...appMoreFootItems] }, uniqueItems: true },
        topBar: { type: "array", items: { enum: [...appTopBarItems] }, uniqueItems: true },
      },
    },
    commands: {
      type: "object",
      required: ["sources"],
      additionalProperties: false,
      properties: {
        shortcut: { type: "string" },
        sources: { type: "array", items: { type: "string" } },
      },
    },
    settings: {
      type: "object",
      additionalProperties: false,
      properties: {
        account: { type: "array", items: { type: "string" } },
        workspace: { type: "array", items: { type: "string" } },
      },
    },
    billing: {
      type: "object",
      required: ["plans"],
      additionalProperties: false,
      properties: { plans: href, banner: { enum: ["trial", false] } },
    },
    notifications: {
      type: "object",
      additionalProperties: false,
      properties: { bell: { type: "boolean" } },
    },
    feedback: {
      type: "object",
      required: ["provider", "board"],
      additionalProperties: false,
      properties: { provider: { const: "chirio" }, board: { type: "string" } },
    },
    docs: href,
    slots: {
      type: "object",
      additionalProperties: false,
      properties: Object.fromEntries(appSlotNames.map((name) => [name, { type: "string" }])),
    },
  },
} as const;
