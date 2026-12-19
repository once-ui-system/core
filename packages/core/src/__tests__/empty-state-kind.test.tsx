import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "../components/EmptyState.js";
import { LayoutProvider } from "../contexts/LayoutProvider.js";
import { StateArtProvider } from "../contexts/StateArtProvider.js";
import { mascotStateArt } from "../modules/ai/mascotStateArt.js";

describe("EmptyState kind", () => {
  it("shows nothing above a bare empty state, as before", () => {
    const { container } = render(<EmptyState title="No clients yet" />);
    expect(container.querySelector("[aria-hidden='true']")).toBeNull();
  });

  it("gives an error an alert role and a warning icon", () => {
    const { container } = render(<EmptyState kind="error" title="Couldn't load clients" />);
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(container.querySelector("[data-kind='error'] svg")).toBeTruthy();
  });

  it("asks the provider for the kind's picture and size", () => {
    const seen: string[] = [];
    render(
      <StateArtProvider
        art={(kind, size) => {
          seen.push(`${kind}:${size}`);
          return <span data-testid="art">{kind}</span>;
        }}
      >
        <EmptyState kind="notFound" size="l" title="Page not found" />
      </StateArtProvider>,
    );
    expect(screen.getByTestId("art").textContent).toBe("notFound");
    expect(seen).toContain("notFound:l");
  });

  it("lets a page's own visual or icon win over the provider", () => {
    render(
      <StateArtProvider art={() => <span data-testid="art" />}>
        <EmptyState icon="inbox" title="No mail" />
        <EmptyState visual={<span data-testid="own" />} title="No files" />
      </StateArtProvider>,
    );
    expect(screen.queryByTestId("art")).toBeNull();
    expect(screen.getByTestId("own")).toBeTruthy();
  });

  it("falls back to the kind's icon when the provider returns null", () => {
    const { container } = render(
      <StateArtProvider art={() => null}>
        <EmptyState kind="offline" title="You're offline" />
      </StateArtProvider>,
    );
    expect(container.querySelector("[data-kind='offline'] svg")).toBeTruthy();
  });

  it("draws the app's mascot with mascotStateArt", () => {
    const { container } = render(
      <LayoutProvider>
        <StateArtProvider art={mascotStateArt({ seed: "sigilio" })}>
          <EmptyState kind="error" title="Something broke" />
        </StateArtProvider>
      </LayoutProvider>,
    );
    expect(container.querySelector("[data-kind='error'] [aria-hidden='true'] *")).toBeTruthy();
  });
});
