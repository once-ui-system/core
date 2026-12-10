import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "../components/Logo";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { ToastProvider } from "../contexts/ToastProvider";

// Logo calls useToast for its copy-to-clipboard actions, so it needs both.
const wrap = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>
    <ToastProvider>{children}</ToastProvider>
  </LayoutProvider>
);

/**
 * A per-theme source renders BOTH assets and lets CSS choose, rather than
 * reading the theme at runtime — that keeps Logo server-renderable and avoids
 * a flash of the wrong mark on first paint.
 */
describe("Logo theme-aware sources", () => {
  it("renders one image for a plain string source", () => {
    const { container } = render(<Logo icon="/mark.svg" />, { wrapper: wrap });
    expect(container.querySelectorAll("img")).toHaveLength(1);
    // The logo is named once, on its wrapper; the images inside are silent.
    expect(screen.getByRole("img", { name: "Trademark" })).toBeInTheDocument();
  });

  it("renders both assets for a per-theme source", () => {
    const { container } = render(
      <Logo icon={{ light: "/mark-light.svg", dark: "/mark-dark.svg" }} />,
      { wrapper: wrap },
    );
    expect(container.querySelectorAll("img")).toHaveLength(2);
    expect(screen.getAllByRole("img", { name: "Trademark" })).toHaveLength(1);
    expect(container.querySelector("img.light-flex")).toHaveAttribute("src", "/mark-light.svg");
    expect(container.querySelector("img.dark-flex")).toHaveAttribute("src", "/mark-dark.svg");
  });

  it("supports a per-theme wordmark alongside a plain icon", () => {
    const { container } = render(
      <Logo icon="/mark.svg" wordmark={{ light: "/word-light.svg", dark: "/word-dark.svg" }} />,
      { wrapper: wrap },
    );
    expect(container.querySelectorAll("img")).toHaveLength(3);
    expect(container.querySelectorAll("img.light-flex")).toHaveLength(1);
    expect(container.querySelectorAll("img.dark-flex")).toHaveLength(1);
  });

  it("takes its name from alt, on the link when it has one", () => {
    render(<Logo icon="/mark.svg" alt="Acme" href="/" />, { wrapper: wrap });
    expect(screen.getByRole("link", { name: "Acme" })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "Trademark" })).toBeNull();
  });

  it("is decoration with an empty alt", () => {
    const { container } = render(<Logo icon="/mark.svg" alt="" />, { wrapper: wrap });
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("still shows a whole logo in one theme with showIn", () => {
    const { container } = render(<Logo icon="/mark.svg" href="/" showIn="dark" />, {
      wrapper: wrap,
    });
    expect(container.querySelector("a")?.className).toMatch(/dark-flex/);
  });
});
