import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Button } from "../components/Button";
import { Dropdown } from "../components/Dropdown";
import { Option } from "../components/Option";
import { Select } from "../components/Select";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { PHONE_QUERY } from "../internal/usePhoneSheet";

const wrap = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

const original = window.matchMedia;

/** A phone: the phone query matches, nothing else does. */
const asPhone = (phone: boolean) => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: phone && query === PHONE_QUERY,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
};

const Menu = () => (
  <Dropdown trigger={<Button>Account</Button>}>
    <Option value="profile" label="Profile" />
    <Option value="sign-out" label="Sign out" />
  </Dropdown>
);

/** Long enough for the dropdown's deferred open to have run. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 120));

const panel = () => document.querySelector<HTMLElement>('[data-role="dropdown-portal"]');

describe("Dropdown on a phone", () => {
  beforeEach(() => asPhone(true));
  afterEach(() => {
    window.matchMedia = original;
  });

  it("opens as a bottom sheet with a grab bar and a backdrop that closes it", async () => {
    render(<Menu />, { wrapper: wrap });
    await userEvent.click(screen.getByRole("button", { name: "Account" }));
    await settle();
    const sheet = panel();
    expect(sheet).toHaveAttribute("data-sheet");
    expect(sheet?.style.visibility).toBe("visible");
    expect(screen.getByRole("option", { name: "Profile" })).toBeInTheDocument();
    expect(sheet?.querySelector("span[aria-hidden='true']")).toBeTruthy();
    const scrim = document.querySelector("body > [aria-hidden='true']");
    expect(scrim).toBeTruthy();
    fireEvent.click(scrim as Element);
    expect(panel()).toBeNull();
  });

  it("keeps a Select anchored to its field", async () => {
    render(
      <Select
        id="size"
        label="Size"
        options={[
          { value: "s", label: "Small" },
          { value: "l", label: "Large" },
        ]}
      />,
      { wrapper: wrap },
    );
    await userEvent.click(screen.getByRole("combobox"));
    await settle();
    expect(panel()).not.toBeNull();
    expect(panel()).not.toHaveAttribute("data-sheet");
  });

  it("floats beside its trigger on a desktop", async () => {
    asPhone(false);
    render(<Menu />, { wrapper: wrap });
    await userEvent.click(screen.getByRole("button", { name: "Account" }));
    await settle();
    expect(panel()).not.toBeNull();
    expect(panel()).not.toHaveAttribute("data-sheet");
  });
});
