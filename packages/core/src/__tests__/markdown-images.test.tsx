import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { Markdown, StreamingMarkdown } from "../modules/mdx/index";

const draw = (source: string, allowImage?: (src: string) => boolean) =>
  render(
    <LayoutProvider>
      <Markdown allowImage={allowImage}>{source}</Markdown>
    </LayoutProvider>,
  ).container;

/** Everything the browser would request on its own, without a click. */
const loads = (container: HTMLElement) =>
  container.querySelectorAll("img, video, iframe, source, audio, object, embed");

describe("Markdown images", () => {
  it.each([
    "https://evil.example/a.png?d=secret",
    "https://evil.example/a.mp4?d=secret",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "HTTPS://evil.example/a.png",
    "//evil.example/a.png",
    "/\\\\evil.example/a.png",
    "https:evil.example/a.png",
    "/_next/image?url=https%3A%2F%2Fevil.example%2Fa.png",
    "/api/og/proxy?url=https://evil.example/a.png",
  ])("loads nothing for %s", (src) => {
    const container = draw(`Look: ![a chart](${src})`);
    expect(loads(container)).toHaveLength(0);
    expect(container.textContent).toContain("a chart");
  });

  it("keeps an image on another site one click away", () => {
    const link = draw("![a chart](https://cdn.example/a.png)").querySelector("a");
    expect(link?.getAttribute("href")).toBe("https://cdn.example/a.png");
    expect(link?.textContent).toContain("a chart");
  });

  it("never nests a link in a link", () => {
    const container = draw("[![logo](https://cdn.example/a.png)](https://example.com)");
    expect(container.querySelectorAll("a")).toHaveLength(1);
    expect(container.querySelector("a")?.getAttribute("href")).toBe("https://example.com");
  });

  it("does not link a refused path on the app's own site", () => {
    expect(draw("![x](/api/og/proxy?url=https://evil.example)").querySelector("a")).toBeNull();
  });

  it("loads the app's own images", () => {
    expect(loads(draw("![a](/images/a.png)"))).toHaveLength(1);
    expect(loads(draw("![a](images/a.png)"))).toHaveLength(1);
  });

  it("loads what allowImage lets through, but never as a video", () => {
    const cdn = (src: string) => src.startsWith("https://cdn.example/");
    expect(loads(draw("![a](https://cdn.example/a.png)", cdn))).toHaveLength(1);
    expect(loads(draw("![a](https://evil.example/a.png)", cdn))).toHaveLength(0);
    expect(loads(draw("![a](https://cdn.example/a.mp4)", cdn))).toHaveLength(0);
  });

  it("holds while the text streams", () => {
    const { container } = render(
      <LayoutProvider>
        <StreamingMarkdown>{"![a](https://evil.example/a.mp4?d=1) and"}</StreamingMarkdown>
      </LayoutProvider>,
    );
    expect(loads(container)).toHaveLength(0);
  });
});
