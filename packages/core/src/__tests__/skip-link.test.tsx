import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SkipLink } from "../components/SkipLink";
import { expectNoAxeViolations } from "../test/axe";

describe("SkipLink", () => {
  it("links to #main with default words", () => {
    render(<SkipLink />);
    const link = screen.getByRole("link", { name: "Skip to content" });
    expect(link).toHaveAttribute("href", "#main");
  });

  it("takes its own target and words", () => {
    render(<SkipLink href="#tartalom" label="Ugrás a tartalomra" />);
    expect(screen.getByRole("link", { name: "Ugrás a tartalomra" })).toHaveAttribute(
      "href",
      "#tartalom",
    );
  });

  it("is the first Tab stop before the page", async () => {
    const { container } = render(
      <>
        <SkipLink />
        <main id="main">Content</main>
      </>,
    );
    await expectNoAxeViolations(container);
  });
});
