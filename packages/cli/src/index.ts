#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { add } from "./commands/add.js";
import { app } from "./commands/app.js";
import { brand } from "./commands/brand.js";
import { create } from "./commands/create.js";
import { landing } from "./commands/landing.js";
import { list } from "./commands/list.js";
import { login, logout, whoami } from "./commands/login.js";
import { migrate } from "./commands/migrate.js";
import { update } from "./commands/update.js";
import { CliError, createClient } from "./lib/api.js";
import { apiBase, getToken } from "./lib/config.js";

const HELP = `once-ui — scaffold apps from Stack surfaces and add Once UI blocks

Usage
  once-ui create <dir> [--surfaces landing,docs] [--slices billing] [--name my-app] [--url https://…]
                [--targets desktop,mobile] [--app-id com.my.app] [--locales en,hu]
                                Desktop (Electron) and mobile (Capacitor) apps load
                                the deployed site, so --targets needs --url.
                                --locales sets the languages, default first; two or
                                more add language URLs (/hu) and a switcher
                [--without newsletter]
                                Leave out a slice a surface brings by default
                [--payments managed|direct]
                                How billing sells: Stripe Managed Payments (default,
                                Stripe handles tax) or your own Stripe account
                [--brand "<description>" | --brand <brand id>] [--pick 0-3]
                                Generate a brand (with Pro) or use a saved one:
                                logo, icons, color and heading font go into the app
  once-ui add <block…> [--overwrite] [--no-install]
  once-ui update [block…] [--dry-run] [--force] [--no-install]
                                Bring added blocks up to date; files you edited are kept
  once-ui migrate <version> [dir] [--dry-run] [--force]
                                Rewrite a project for a new Once UI major (2.0 or 3.0)
  once-ui brand new "<description>" [--pick 0-3] [--engine board|board-icons|svg]
                                Generate four candidates on once-ui.com, keep one;
                                written into the app when run in one
  once-ui brand list            Your saved brands
  once-ui brand pull <id> [dir] Write a saved brand into an app: logo slots, icons,
                                once-ui.config color (brandSeed) and heading font
  once-ui landing structures    Landing page structures, and when each suits
  once-ui landing example <structure> [--write]
                                A worked landing.plan.json for a structure
  once-ui landing presets       The three preset axes: world, purpose, rendering
  once-ui landing plan --preset <world,purpose,rendering> [--product Name] [--write]
                                A first draft of landing.plan.json from three words
  once-ui landing check [file]  Check landing.plan.json before building the page
  once-ui app example [--write] A worked app.json: the signed-in shell AppShell draws
  once-ui app schema [--write]  app.json's JSON Schema
  once-ui app check [file]      Check app.json against this app's routes and icons
  once-ui list                  Surfaces and slices in the current Stack release, and which you own
  once-ui login [--no-browser]  Sign in through once-ui.com in your browser
  once-ui login --token oui_…   Or save an access token (pipe one in, or set ONCE_UI_TOKEN)
  once-ui whoami                Who you're signed in as, and what your plan unlocks
  once-ui logout                Revoke this machine's token and forget it

Options
  --api <url>   Server to use (default https://once-ui.com, or ONCE_UI_API)
  -h, --help    Show this help
  -v, --version Show the version`;

function version(): string {
  const pkg = new URL("../package.json", import.meta.url);
  return JSON.parse(readFileSync(pkg, "utf8")).version;
}

async function main(argv: string[]) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      api: { type: "string" },
      token: { type: "string" },
      surfaces: { type: "string" },
      slices: { type: "string" },
      without: { type: "string" },
      name: { type: "string" },
      url: { type: "string" },
      targets: { type: "string" },
      "app-id": { type: "string" },
      locales: { type: "string" },
      payments: { type: "string" },
      brand: { type: "string" },
      pick: { type: "string" },
      engine: { type: "string" },
      overwrite: { type: "boolean" },
      write: { type: "boolean" },
      preset: { type: "string" },
      product: { type: "string" },
      css: { type: "boolean" },
      force: { type: "boolean" },
      "dry-run": { type: "boolean" },
      "no-install": { type: "boolean" },
      "no-browser": { type: "boolean" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });

  const [command, ...rest] = positionals;
  if (values.version) return console.log(version());
  if (values.help || !command) return console.log(HELP);

  const api = apiBase(values.api);
  const client = () => getToken().then((token) => createClient(api, token));

  switch (command) {
    case "login":
      return login(api, { token: values.token, browser: !values["no-browser"] });
    case "logout":
      return logout(api);
    case "whoami":
      return whoami(api);
    case "list":
      return list(await client());
    case "create":
      return create(await client(), rest[0], { ...values, appId: values["app-id"] });
    case "brand":
      return brand(await client(), rest, { pick: values.pick, engine: values.engine });
    case "add":
      return add(await client(), rest, {
        overwrite: values.overwrite,
        install: !values["no-install"],
      });
    case "update":
      return update(await client(), rest, {
        force: values.force,
        dryRun: values["dry-run"],
        install: !values["no-install"],
      });
    case "app":
      process.exitCode = await app(rest, { write: values.write });
      return;
    case "landing":
      process.exitCode = await landing(rest, {
        write: values.write,
        preset: values.preset,
        product: values.product,
      });
      return;
    case "migrate":
      return migrate(rest[0], rest[1], {
        dryRun: values["dry-run"],
        force: values.force,
        css: values.css,
      });
    default:
      throw new CliError(`Unknown command "${command}".\n\n${HELP}`);
  }
}

main(process.argv.slice(2)).catch((error: unknown) => {
  if (
    error instanceof CliError ||
    (error as { code?: string }).code?.startsWith("ERR_PARSE_ARGS")
  ) {
    console.error((error as Error).message);
  } else {
    console.error(error);
  }
  process.exit(1);
});
