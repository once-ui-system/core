"use client";

import React, { ReactNode, RefObject, useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { Button } from "../../components/Button.js";
import { Column } from "../../components/Column.js";
import { type BaseColor, Fade } from "../../components/Fade.js";
import { Flex } from "../../components/Flex.js";
import { Icon } from "../../components/Icon.js";
import { IconButton } from "../../components/IconButton.js";
import { Row } from "../../components/Row.js";
import { SegmentedControl } from "../../components/SegmentedControl.js";
import { Text } from "../../components/Text.js";
import { VisuallyHidden } from "../../components/VisuallyHidden.js";
import type { IconName } from "../../icons.js";
import { copyText } from "../../internal/copyText.js";
import { useScrollableTabStop } from "../../internal/scrollableTabStop.js";
import { CSSUnit, SpacingToken } from "../../types.js";
import classNames from "../../utils/cx.js";
import { cssLength, withTokenLengths } from "../../utils/layoutClasses.js";
import { escapeHtml } from "../../utils/safe-html.js";
import styles from "./CodeBlock.module.scss";

let Prism: any;

async function getPrism() {
  if (!Prism) {
    // Plain dynamic import — no ignore directives. The bundler
    // resolves and code-splits prismjs into its own chunk; the
    // chunk only loads when this function is called (which only
    // happens when CodeBlock renders, since CodeBlock itself is
    // React.lazy()'d in the public entry — see ./CodeBlock.tsx).
    //
    // Earlier revisions used webpackIgnore / turbopackIgnore to
    // keep the import "optional" — that leaves a bare module
    // specifier in the runtime output, which browsers can't
    // resolve and fail with "Failed to resolve module specifier
    // 'prismjs'". Browser code needs a bundler-resolved path.
    //
    // Prism highlights every `code[class*="language-"]` on the page by itself
    // a frame after it loads, unless `Prism.manual` is set before it
    // evaluates. On a page of server-rendered CodeBlocks that pass reached
    // blocks React had not hydrated yet (each sits in its own Suspense
    // boundary, hydrated a slice at a time) and rewrote their text into
    // token spans, so their hydration failed with a text mismatch (React
    // #418) on whichever page lost the race. Each CodeBlock highlights its
    // own element once it is hydrated, so the automatic pass is switched off.
    if (typeof window !== "undefined") {
      const global = window as unknown as { Prism?: { manual?: boolean } };
      global.Prism = global.Prism ?? {};
      global.Prism.manual = true;
    }
    const mod = await import("prismjs");
    Prism = (mod as { default?: unknown }).default ?? mod;
  }
  return Prism;
}

const loadCssFiles = async () => {
  if (typeof window !== "undefined") {
    await Promise.all([
      import("./CodeHighlight.css"),
      import("./LineNumber.css"),
      import("./CodeDiff.css"),
    ]);
    return true;
  }
  return false;
};

// Complete dependency map for Prism.js languages
const languageDependencies: Record<string, string[]> = {
  // Languages that require clike (C-like syntax)
  arduino: ["clike"],
  c: ["clike"],
  cpp: ["c"],
  csharp: ["clike"],
  dart: ["clike"],
  java: ["clike"],
  javascript: ["clike"],
  kotlin: ["clike"],
  objectivec: ["c"],
  scala: ["java"],
  swift: ["clike"],
  processing: ["clike"],
  solidity: ["clike"],
  squirrel: ["clike"],
  unrealscript: ["clike"],
  cilkc: ["c"],
  cilkcpp: ["cpp"],
  cfscript: ["clike"],
  chaiscript: ["clike"],
  cil: ["clike"],
  concurnas: ["clike"],
  crystal: ["clike"],
  gcode: ["clike"],
  glsl: ["c"],
  hlsl: ["c"],
  opencl: ["c"],
  reason: ["clike"],

  // Languages that require markup (HTML/XML)
  "xml-doc": ["markup"],
  mathml: ["markup"],
  svg: ["markup"],
  ssml: ["markup"],
  asciidoc: ["markup"],
  "dns-zone-file": ["markup"],
  javadoclike: ["markup"],
  markdown: ["markup"],
  nasm: ["markup"],
  parser: ["markup"],
  "plant-uml": ["markup"],
  powerquery: ["markup"],
  "solution-file": ["markup"],
  "t4-templating": ["markup"],
  turtle: ["markup"],
  "web-idl": ["markup"],
  xquery: ["markup"],

  // Languages that require markup-templating
  django: ["markup-templating"],
  erb: ["markup-templating", "ruby"],
  etlua: ["markup-templating", "lua"],
  handlebars: ["markup-templating"],
  jsp: ["markup-templating", "java"],
  latte: ["markup-templating", "php"],
  liquid: ["markup-templating"],
  mustache: ["markup-templating"],
  php: ["markup-templating"],
  smarty: ["markup-templating"],
  twig: ["markup-templating"],
  velocity: ["markup-templating"],
  ejs: ["markup-templating", "javascript"],
  ftl: ["markup-templating"],
  tt2: ["clike", "markup-templating"],

  // Languages that require javascript
  actionscript: ["javascript"],
  coffeescript: ["javascript"],
  flow: ["javascript"],
  jsx: ["markup", "javascript"],
  n4js: ["javascript"],
  qml: ["javascript"],
  typescript: ["javascript"],
  tsx: ["jsx", "typescript"],
  jsdoc: ["javascript", "javadoclike"],
  "js-extras": ["javascript"],
  "js-templates": ["javascript"],
  jsstacktrace: ["javascript"],
  mongodb: ["javascript"],
  rescript: ["javascript"],

  // Languages that require CSS
  less: ["css"],
  sass: ["css"],
  scss: ["css"],
  stylus: ["css"],
  "css-extras": ["css"],

  // Languages that require JSON
  json5: ["json"],
  jsonp: ["json"],

  // Languages with specific complex dependencies
  aspnet: ["markup", "csharp"],
  cshtml: ["markup", "csharp"],
  bison: ["c"],
  docker: ["clike"],
  "firestore-security-rules": ["clike"],
  "go-module": ["go"],
  haml: ["ruby"],
  javadoc: ["markup", "java"],
  lilypond: ["scheme"],
  mel: ["python"],
  nginx: ["clike"],
  phpdoc: ["php", "javadoclike"],
  pug: ["markup", "javascript"],
  qsharp: ["csharp"],
  "t4-cs": ["csharp", "t4-templating"],
  "t4-vb": ["vbnet", "t4-templating"],
  vbnet: ["basic"],
};

// Track loaded languages to avoid re-loading
const loadedLanguages = new Set<string>(["markup", "css", "clike", "javascript"]);

// Language names that intentionally have no grammar — render as plain text
// without attempting (and warn-failing) a Prism component import.
const PLAIN_TEXT_LANGUAGES = new Set(["text", "plain", "plaintext", "none"]);

// Short names surfaced by editors → Prism component file names. Prism ships
// `prism-typescript`, `prism-markdown`, `prism-docker`, …; importing
// `prism-md` or `prism-dockerfile` throws and the code silently renders
// unhighlighted. `mdx` has no Prism grammar of its own — TSX is the closest.
const languageAliases: Record<string, string> = {
  ts: "typescript",
  js: "javascript",
  html: "markup",
  xml: "markup",
  svg: "markup",
  md: "markdown",
  mdx: "tsx",
  dockerfile: "docker",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  yml: "yaml",
};

// Make the requested name resolvable at highlight time. Most Prism components
// self-register their aliases (`markdown` registers `md`, `docker` registers
// `dockerfile`), but names Prism doesn't know (`mdx`) only highlight if we
// point them at the canonical grammar ourselves.
const registerLanguageAlias = async (lang: string, actualLang: string) => {
  if (lang === actualLang) return;
  const prism = await getPrism();
  if (!prism.languages[lang] && prism.languages[actualLang]) {
    prism.languages[lang] = prism.languages[actualLang];
  }
};

// Recursively load language dependencies
const loadLanguageWithDependencies = async (lang: string): Promise<boolean> => {
  if (typeof window === "undefined") return false;

  if (PLAIN_TEXT_LANGUAGES.has(lang)) return true;

  const actualLang = languageAliases[lang] || lang;

  // Skip if already loaded
  if (loadedLanguages.has(actualLang)) {
    await registerLanguageAlias(lang, actualLang);
    return true;
  }

  try {
    // Load dependencies first
    const dependencies = languageDependencies[actualLang] || [];
    for (const dep of dependencies) {
      if (!loadedLanguages.has(dep)) {
        await loadLanguageWithDependencies(dep);
      }
    }

    // Load the main language via a bundler-resolved template-literal
    // import. Webpack + Turbopack both pre-collect every file matching
    // `prismjs/components/prism-*.js` into per-language chunks and
    // dispatch the right one at runtime; no ignore directive needed.
    await import(`prismjs/components/prism-${actualLang}`);
    loadedLanguages.add(actualLang);
    loadedLanguages.add(lang); // Also mark the alias as loaded
    await registerLanguageAlias(lang, actualLang);
    return true;
  } catch (error) {
    console.warn(`✗ Failed to load Prism language '${lang}':`, error);
    return false;
  }
};

// Load multiple languages and plugins
const loadPrismDependencies = async (...langs: string[]): Promise<boolean> => {
  if (typeof window === "undefined") return false;

  try {
    // Ensure Prism is loaded and set as a global before plugins run
    const prism = await getPrism();
    (window as unknown as Record<string, unknown>)["Prism"] = prism;

    // Load core plugins first. Bundler-resolved — each import is a
    // static specifier so webpack + Turbopack code-split them into
    // chunks that load on first highlight.
    await Promise.all([
      import("prismjs/plugins/line-highlight/prism-line-highlight"),
      import("prismjs/plugins/line-numbers/prism-line-numbers"),
      import("prismjs/components/prism-diff"),
      import("prismjs/plugins/diff-highlight/prism-diff-highlight"),
    ]);

    // Filter out empty/invalid languages and remove duplicates
    const validLangs = [...new Set(langs.filter((lang) => lang && lang.trim()))];

    // Load each language with its dependencies
    const results = await Promise.all(validLangs.map((lang) => loadLanguageWithDependencies(lang)));

    const successCount = results.filter(Boolean).length;

    return successCount > 0;
  } catch (error) {
    console.error("💥 Error loading Prism dependencies:", error);
    return false;
  }
};

// Diff parser
const parseDiff = (diffContent: string, startLineNumber?: number) => {
  const lines = diffContent.split("\n");
  const parsedLines: Array<{
    type: "file-header" | "hunk" | "added" | "deleted" | "context";
    oldLineNumber?: number;
    newLineNumber?: number;
    content: string;
  }> = [];

  let oldLineNumber = startLineNumber ? startLineNumber - 1 : 0;
  let newLineNumber = startLineNumber ? startLineNumber - 1 : 0;

  for (const line of lines) {
    if (
      line.startsWith("diff --git") ||
      line.startsWith("index ") ||
      line.startsWith("+++") ||
      line.startsWith("---")
    ) {
      parsedLines.push({
        type: "file-header",
        content: line,
      });
    } else if (line.startsWith("@@")) {
      // Parse hunk header to get line numbers
      const match = line.match(/@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
      if (match) {
        oldLineNumber = parseInt(match[1]) - 1;
        newLineNumber = parseInt(match[2]) - 1;
      }
      parsedLines.push({
        type: "hunk",
        content: line,
      });
    } else if (line.startsWith("+")) {
      newLineNumber++;
      parsedLines.push({
        type: "added",
        newLineNumber,
        content: line.substring(1),
      });
    } else if (line.startsWith("-")) {
      oldLineNumber++;
      parsedLines.push({
        type: "deleted",
        oldLineNumber,
        content: line.substring(1),
      });
    } else if (line.startsWith("") || line === "") {
      oldLineNumber++;
      newLineNumber++;
      parsedLines.push({
        type: "context",
        oldLineNumber,
        newLineNumber,
        content: line,
      });
    }
  }

  return parsedLines;
};

const isInformationalLine = (type: "file-header" | "hunk" | "added" | "deleted" | "context") => {
  return ["hunk", "file-header"].includes(type);
};

// GitHub-style diff renderer with syntax highlighting
const renderDiff = (
  diffContent: string,
  startLineNumber: number | undefined,
  codeRef: RefObject<HTMLElement | null>,
  lang: string | undefined,
  prism: any,
) => {
  const parsedLines = parseDiff(diffContent, startLineNumber);

  const codeLines = parsedLines.filter((line) => !isInformationalLine(line.type));

  // Apply syntax highlighting to code lines
  let highlightedLines: string[] = [];

  if (lang && prism.languages[lang]) {
    try {
      highlightedLines = codeLines.map((line) => {
        try {
          // Check if language is loaded before highlighting
          if (prism.languages[lang]) {
            return prism.highlight(line.content, prism.languages[lang], lang);
          }
          return escapeHtml(line.content);
        } catch (error) {
          console.warn(`Failed to highlight line: ${line.content}`, error);
          return escapeHtml(line.content);
        }
      });
    } catch (error) {
      console.warn(`Failed to highlight code with language ${lang}:`, error);
      highlightedLines = codeLines.map((line) => escapeHtml(line.content));
    }
  } else {
    highlightedLines = codeLines.map((line) => escapeHtml(line.content));
  }

  let codeLineIndex = 0;

  return (
    <div className="diff-table">
      {parsedLines.map((line, index) => {
        let content = line.content;
        let className = "";

        if (isInformationalLine(line.type)) {
          if (prism.languages.diff) {
            try {
              content = prism.highlight(line.content, prism.languages.diff, "diff");
            } catch (error) {
              console.warn(`Failed to highlight diff line: ${line.content}`, error);
              content = escapeHtml(line.content);
            }
          } else {
            content = escapeHtml(line.content);
          }
          className = "language-diff";
        } else {
          content = highlightedLines[codeLineIndex] || escapeHtml(line.content);
          className = `language-${lang || "diff"}`;
          codeLineIndex++;
        }

        return (
          <div key={index} className={`diff-row ${line.type}`}>
            <div className="diff-line-number">
              {(line.type === "deleted" || line.type === "context") &&
                line.oldLineNumber !== undefined && (
                  <Text textVariant="code-default-s" style={{ transform: "scale(0.9)" }}>
                    {line.oldLineNumber}
                  </Text>
                )}
            </div>
            <div className="diff-line-number">
              {(line.type === "added" || line.type === "context") &&
                line.newLineNumber !== undefined && (
                  <Text textVariant="code-default-s" style={{ transform: "scale(0.9)" }}>
                    {line.newLineNumber}
                  </Text>
                )}
            </div>
            <div className="diff-line-content">
              <span className="diff-sign"></span>
              <code
                suppressHydrationWarning
                className={className}
                dangerouslySetInnerHTML={{ __html: content }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

type CodeInstance = {
  code: string | { content: string; error: string | null };
  language: string | ["diff", string];
  label: string;
  highlight?: string;
  prefixIcon?: IconName;
  startLineNumber?: number;
};

export interface CodeBlockProps extends React.ComponentProps<typeof Flex> {
  /**
   * Cap on the code area's height before it scrolls: a number is on the token
   * scale (`320` is `"20rem"`), a string a CSS length.
   */
  codeHeight?: number | CSSUnit;
  fillHeight?: boolean;
  previewPadding?: SpacingToken;
  codes?: CodeInstance[];
  preview?: ReactNode;
  copyButton?: boolean;
  /**
   * Extra controls in the header's button row, after reload and fullscreen
   * and before copy. 2.x's `styleButton` was one built in; in 3.0 pass
   * `<StyleOverlay>` from `@once-ui-system/blocks` around an `IconButton`.
   */
  actions?: ReactNode;
  reloadButton?: boolean;
  fullscreenButton?: boolean;
  compact?: boolean;
  className?: string;
  style?: React.CSSProperties;
  background?: React.ComponentProps<typeof Flex>["background"];
  onInstanceChange?: (index: number) => void;
  lineNumbers?: boolean;
  maxLines?: number;
  collapsible?: boolean;
  hideCode?: boolean;
}

const CodeBlock = ({
  codeHeight,
  fillHeight,
  previewPadding = "l",
  codes = [],
  preview,
  copyButton = true,
  actions,
  reloadButton = false,
  fullscreenButton = false,
  lineNumbers = false,
  maxLines = 5,
  collapsible = false,
  compact = false,
  hideCode = false,
  className,
  style,
  background = "surface",
  onInstanceChange,
  ...rest
}: CodeBlockProps) => {
  const styleBackgroundColor = style?.backgroundColor;
  const codeRef = useRef<HTMLElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const [selectedInstance, setSelectedInstance] = useState(0);
  // Code and previews wider or taller than their box scroll; a keyboard has to
  // be able to reach them to scroll (axe: scrollable-region-focusable).
  const previewScrollRef = useScrollableTabStop<HTMLDivElement>();
  const codeScrollRef = useScrollableTabStop<HTMLDivElement>();
  const diffScrollRef = useScrollableTabStop<HTMLDivElement>();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const codeBlockRef = useRef<HTMLDivElement>(null);
  const [prismInstance, setPrismInstance] = useState<any>(null);

  const codeInstance = codes[selectedInstance] || {
    code: "",
    language: "",
  };
  const { code, language, startLineNumber, highlight } = codeInstance;

  useEffect(() => {
    const loadDependencies = async () => {
      const resolvedPrism = await getPrism();
      await Promise.all([
        loadPrismDependencies(
          ...codes.flatMap((data) => {
            return data.language;
          }),
        ),
        loadCssFiles(),
      ]);
      setPrismInstance(resolvedPrism);
    };

    loadDependencies();
  }, []);

  useEffect(() => {
    if (prismInstance && codeRef.current && codes.length > 0) {
      const el = codeRef.current;
      const rawCode = typeof code === "string" ? code : (code?.content ?? "");
      setTimeout(() => {
        el.textContent = rawCode;
        prismInstance.highlightElement(el);
      }, 0);
    }
  }, [
    prismInstance,
    code,
    codes.length,
    selectedInstance,
    isFullscreen,
    isAnimating,
    language,
    isExpanded,
  ]);

  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = "hidden";

      // Start animation after a small delay to allow portal to render
      setTimeout(() => {
        setIsAnimating(true);
      }, 10);

      const handleEscKey = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          toggleFullscreen();
        }
      };

      document.addEventListener("keydown", handleEscKey);

      return () => {
        document.body.style.overflow = "";
        document.removeEventListener("keydown", handleEscKey);
      };
    } else {
      document.body.style.overflow = "";
      setIsAnimating(false);
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isFullscreen]);

  // Special handling for diff highlighting
  useEffect(() => {
    if (
      codeInstance &&
      Array.isArray(codeInstance.language) &&
      codeInstance.language.includes("diff")
    ) {
      const timeoutId = setTimeout(async () => {
        const Prism = await getPrism();
        if (codeRef.current) {
          const diffRows = codeRef.current.querySelectorAll(".diff-row");
          const lang = codeInstance.language[1];

          if (lang && Prism.languages[lang]) {
            diffRows.forEach((row) => {
              const codeContent = row.querySelector(".diff-line-content code");
              const rowElement = row as HTMLElement;

              if (
                codeContent &&
                (rowElement.classList.contains("added") ||
                  rowElement.classList.contains("deleted") ||
                  rowElement.classList.contains("context"))
              ) {
                const textContent = codeContent.textContent || "";
                try {
                  codeContent.innerHTML = Prism.highlight(textContent, Prism.languages[lang], lang);
                } catch (error) {
                  console.warn("Failed to re-highlight line:", error);
                  codeContent.textContent = textContent;
                }
              }
            });
          }
        }
      }, 50);

      return () => clearTimeout(timeoutId);
    }
  }, [codeInstance, codes]);

  const [copyIcon, setCopyIcon] = useState<IconName>("clipboard");
  const handleCopy = () => {
    // copyText falls back to a textarea outside a secure context (plain
    // http), where there is no `navigator.clipboard`, and reports whether the
    // copy worked, so the check only shows for a real copy.
    if (codes.length > 0 && code) {
      void copyText(typeof code === "string" ? code : code.content).then((copied) => {
        if (!copied) {
          console.error("Failed to copy code");
          return;
        }
        setCopyIcon("check");

        setTimeout(() => {
          setCopyIcon("clipboard");
        }, 5000);
      });
    }
  };

  const [refreshKey, setRefreshKey] = useState(0);
  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const toggleFullscreen = () => {
    if (isFullscreen) {
      // When exiting fullscreen, first remove animation class, then remove portal after transition
      setIsAnimating(false);
      setTimeout(async () => {
        setIsFullscreen(false);
      }, 300); // Match transition duration
    } else {
      // When entering fullscreen, immediately show portal
      setIsFullscreen(true);
    }
  };

  // Create a function to render the CodeBlock content
  const renderCodeBlock = (inPortal = false, resetMargin = false) => (
    <Column
      ref={inPortal ? undefined : codeBlockRef}
      background={background ?? "surface"}
      border
      overflow="hidden"
      vertical="center"
      fillWidth
      radius="m"
      minHeight="2.5rem"
      className={classNames(className, {
        [styles.fullscreen]: inPortal && isFullscreen,
        // Fullscreen with a preview and code: side by side on a wide screen.
        // A tab with no code (a "Preview" tab) keeps the preview full width.
        [styles.split]: inPortal && isFullscreen && !!preview && !!code && !hideCode,
      })}
      style={{
        isolation: "isolate",
        ...(inPortal
          ? {
              transition: "transform 0.3s ease, opacity 0.3s ease",
              transform: isAnimating ? "scale(1)" : "scale(0.95)",
              opacity: isAnimating ? 1 : 0,
              ...(resetMargin
                ? {
                    margin: 0,
                  }
                : {}),
            }
          : {}),
        ...style,
      }}
      {...rest}
    >
      {!compact && (
        <Row
          zIndex={2}
          position="static"
          fillWidth
          fitHeight
          horizontal="between"
          background={background}
          style={{ backgroundColor: styleBackgroundColor }}
          className={styles.header}
        >
          {codes.length > 1 ? (
            // A SegmentedControl, so the selected background slides from one
            // file to the next instead of jumping.
            <Row
              data-scaling="90"
              minWidth={0}
              paddingX="8"
              paddingY="4"
              vertical="center"
              className={styles.tabs}
            >
              <SegmentedControl
                fillWidth={false}
                aria-label="Files"
                value={String(selectedInstance)}
                onValueChange={(value) => {
                  const index = Number(value);
                  setSelectedInstance(index);
                  onInstanceChange?.(index);
                }}
                buttons={codes.map((instance, index) => ({
                  value: String(index),
                  label: instance.label,
                  prefixIcon: instance.prefixIcon,
                  weight: "default",
                }))}
              />
            </Row>
          ) : (
            <Row
              paddingY="12"
              paddingX="16"
              textVariant="label-default-s"
              onBackground="neutral-strong"
            >
              {codes[0].label}
            </Row>
          )}
          {!compact && (
            <Row paddingY="4" paddingX="8" gap="2" position="static">
              {reloadButton && (
                <Flex
                  fit
                  radius="s"
                  background={background}
                  style={{ backgroundColor: styleBackgroundColor }}
                >
                  <IconButton
                    type="button"
                    size="m"
                    tooltip="Reload"
                    tooltipPosition="bottom"
                    variant="tertiary"
                    onClick={handleRefresh}
                  >
                    <Icon name="refresh" size="s" onBackground="neutral-weak" />
                  </IconButton>
                </Flex>
              )}
              {fullscreenButton && (
                <Flex
                  fit
                  radius="s"
                  background={background}
                  style={{ backgroundColor: styleBackgroundColor }}
                >
                  <IconButton
                    type="button"
                    size="m"
                    tooltip={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                    tooltipPosition="bottom"
                    variant="tertiary"
                    onClick={toggleFullscreen}
                  >
                    <Icon
                      name={isFullscreen ? "minimize" : "maximize"}
                      size="s"
                      onBackground="neutral-weak"
                    />
                  </IconButton>
                </Flex>
              )}
              {actions}
              {copyButton && (
                <Flex
                  fit
                  radius="s"
                  background={background}
                  style={{ backgroundColor: styleBackgroundColor }}
                >
                  <IconButton
                    type="button"
                    size="m"
                    tooltip="Copy"
                    tooltipPosition="bottom"
                    variant="tertiary"
                    onClick={handleCopy}
                  >
                    <Icon name={copyIcon} size="s" onBackground="neutral-weak" />
                  </IconButton>
                </Flex>
              )}
            </Row>
          )}
        </Row>
      )}
      {preview && (
        <Row
          key={refreshKey}
          paddingX="4"
          paddingBottom="4"
          paddingTop={compact ? "4" : "0"}
          fill
          // Headings inside a demo belong to the demo, not to the page's outline.
          data-exclude-nav=""
        >
          <Row
            fill
            background="overlay"
            radius="l"
            border
            padding={previewPadding}
            ref={previewScrollRef}
            tabIndex={-1}
            className="focus-ring"
            horizontal="center"
            overflowY="auto"
          >
            {Array.isArray(preview)
              ? preview.map((item, index) => <React.Fragment key={index}>{item}</React.Fragment>)
              : preview}
          </Row>
        </Row>
      )}
      {codes.length > 0 && code && !hideCode && (
        <Row
          border={!compact && !preview ? "neutral-alpha-weak" : undefined}
          fillHeight={fillHeight}
          radius="l"
          paddingRight="2"
          paddingBottom="2"
          flex="1"
          // Math in a length (a percentage, or a var()) breaks jsdom's
          // getComputedStyle in an app's tests: it lives in a custom
          // property the length reads (see `withTokenLengths`).
          style={
            {
              left: "-1px",
              bottom: "-1px",
              "--ou-code-frame-width": "calc(100% + 2px)",
              width: "var(--ou-code-frame-width)",
            } as React.CSSProperties
          }
        >
          {((lines) => {
            const isCollapsed = collapsible && maxLines > 0 && lines > maxLines && !isExpanded;
            const collapsedMaxHeight = `calc(1.75em * ${maxLines} + 1rem)`;

            return (
              <Column
                fillWidth
                position="relative"
                style={
                  isCollapsed
                    ? ({
                        "--ou-code-collapsed-height": collapsedMaxHeight,
                        maxHeight: "var(--ou-code-collapsed-height)",
                        overflow: "hidden",
                      } as React.CSSProperties)
                    : undefined
                }
              >
                <Row
                  ref={codeScrollRef}
                  overflowX="auto"
                  fillWidth
                  tabIndex={-1}
                  className="focus-ring"
                >
                  {language.includes("diff") ? (
                    <div
                      ref={diffScrollRef}
                      className={classNames(styles.pre, `language-diff`, "focus-ring")}
                      style={withTokenLengths({
                        maxHeight: cssLength(codeHeight),
                        overflow: "auto",
                        width: "100%",
                      })}
                    >
                      {prismInstance &&
                        renderDiff(
                          typeof code === "string" ? code : code.content,
                          startLineNumber,
                          codeRef,
                          Array.isArray(language) ? language[1] : undefined,
                          prismInstance,
                        )}
                    </div>
                  ) : (
                    <pre
                      key={`${selectedInstance}-${highlight || "no-highlight"}`}
                      suppressHydrationWarning
                      tabIndex={-1}
                      style={withTokenLengths({
                        maxHeight: cssLength(codeHeight),
                      })}
                      data-line={highlight}
                      ref={preRef}
                      className={classNames(
                        lineNumbers ? styles.lineNumberPadding : styles.padding,
                        styles.pre,
                        `language-${language}`,
                        {
                          "line-numbers": lineNumbers,
                        },
                      )}
                    >
                      <code
                        tabIndex={-1}
                        ref={codeRef}
                        className={classNames(styles.code, `language-${language}`)}
                      >
                        {typeof code === "string" ? code : code.content}
                      </code>
                    </pre>
                  )}
                </Row>
                {isCollapsed && (
                  <>
                    <Fade
                      position="absolute"
                      bottom="0"
                      left="0"
                      right="0"
                      zIndex={1}
                      // The block paints its own surface, so fading to the page
                      // colour left a band of the wrong colour over the code.
                      // An opacity or the gradient has no fade colour of its own.
                      base={
                        background && !background.includes("/") && background !== "gradient"
                          ? (background as BaseColor)
                          : "surface"
                      }
                      style={
                        styleBackgroundColor
                          ? ({ "--base-color": styleBackgroundColor } as React.CSSProperties)
                          : undefined
                      }
                      to="top"
                      height={"100%"}
                    />
                    <Flex
                      position="absolute"
                      left="0"
                      right="0"
                      bottom="0"
                      zIndex={2}
                      paddingBottom="12"
                      horizontal="center"
                      pointerEvents="none"
                      background="transparent"
                    >
                      <Flex radius="m" fit pointerEvents="auto">
                        <Button
                          type="button"
                          variant="subtle"
                          weight="default"
                          size="s"
                          onClick={() => setIsExpanded(true)}
                        >
                          View code
                        </Button>
                      </Flex>
                    </Flex>
                  </>
                )}
              </Column>
            );
          })((typeof code === "string" ? code : code.content).split("\n").length)}
          {compact && copyButton && (
            <Flex
              position="absolute"
              right="4"
              top="4"
              marginRight="2"
              className={styles.compactCopy}
              zIndex={1}
              radius="s"
              background={background}
              style={{ backgroundColor: styleBackgroundColor }}
            >
              <IconButton
                type="button"
                tooltip="Copy"
                tooltipPosition="left"
                aria-label="Copy code"
                onClick={handleCopy}
                size="m"
                variant="tertiary"
              >
                <Icon name={copyIcon} size="s" onBackground="neutral-weak" />
              </IconButton>
            </Flex>
          )}
        </Row>
      )}
    </Column>
  );

  return (
    <>
      {/* The copy button only swaps its icon, which says nothing to a screen
          reader; this says it. On the page from the start, so it is read. */}
      <VisuallyHidden role="status">{copyIcon === "check" ? "Copied" : ""}</VisuallyHidden>
      {renderCodeBlock(false)}
      {isFullscreen &&
        ReactDOM.createPortal(
          <Flex
            position="fixed"
            zIndex={9}
            top="0"
            left="0"
            right="0"
            bottom="0"
            background={isAnimating ? "overlay" : "transparent"}
            style={{ backdropFilter: "blur(0.5rem)" }}
            transition="macro-medium"
          >
            {renderCodeBlock(true, true)}
          </Flex>,
          document.body,
        )}
    </>
  );
};

CodeBlock.displayName = "CodeBlock";

export default CodeBlock;
