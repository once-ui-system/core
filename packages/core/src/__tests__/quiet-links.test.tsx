import { render } from "@testing-library/react";
import type React from "react";
import { describe, expect, it, vi } from "vitest";

// Stands in for next/link, and writes down whether it may prefetch.
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    prefetch,
    ...props
  }: {
    href: string;
    children?: React.ReactNode;
    prefetch?: boolean;
  }) => (
    <a href={href} data-prefetch={String(prefetch ?? "default")} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: () => {} }),
}));

import { SmartLink } from "../components/SmartLink";
import { LayoutProvider as DomLayoutProvider } from "../contexts/LayoutProvider";
import { CatalogRenderer } from "../modules/catalog/react";
import { Markdown, MdxLink, StreamingMarkdown } from "../modules/mdx/index";
import { LayoutProvider } from "../next";

const links = (ui: React.ReactNode) => {
  const { container } = render(<LayoutProvider>{ui}</LayoutProvider>);
  return [...container.querySelectorAll("a")].map((a) => [
    a.getAttribute("href"),
    a.getAttribute("data-prefetch"),
  ]);
};

describe("links in content the app did not write", () => {
  it("are not prefetched in Markdown", () => {
    expect(links(<Markdown>{"[a](/one?x=1)\n\n- [b](two)"}</Markdown>)).toEqual([
      ["/one?x=1", "false"],
      ["two", "false"],
    ]);
    expect(links(<StreamingMarkdown>{"[a](/one)"}</StreamingMarkdown>)).toEqual([
      ["/one", "false"],
    ]);
  });

  it("are not prefetched when the app draws the link itself", () => {
    const a = (props: { href?: string; children?: React.ReactNode }) => (
      <SmartLink href={props.href}>{props.children}</SmartLink>
    );
    expect(links(<Markdown components={{ a }}>{"[a](/one)"}</Markdown>)).toEqual([
      ["/one", "false"],
    ]);
  });

  it("are not prefetched in the runtime catalog", () => {
    const found = links(
      <CatalogRenderer
        node={{
          type: "Column",
          children: [
            { type: "SmartLink", props: { href: "/one", text: "One" } },
            { type: "Button", props: { href: "/two", label: "Two" } },
            {
              type: "Card",
              props: { href: "/three" },
              children: [{ type: "Text", props: { text: "Three" } }],
            },
          ],
        }}
      />,
    );
    expect(found).toEqual([
      ["/one", "false"],
      ["/two", "false"],
      ["/three", "false"],
    ]);
  });

  it("leaves the app's own links as they were", () => {
    expect(
      links(
        <>
          <SmartLink href="/one">One</SmartLink>
          <MdxLink href="/two">Two</MdxLink>
        </>,
      ),
    ).toEqual([
      ["/one", "default"],
      ["/two", "default"],
    ]);
  });

  it("adds nothing to a plain link", () => {
    const { container } = render(
      <DomLayoutProvider>
        <Markdown>{"[a](/one)"}</Markdown>
      </DomLayoutProvider>,
    );
    expect(container.querySelector("a")?.hasAttribute("prefetch")).toBe(false);
  });
});
