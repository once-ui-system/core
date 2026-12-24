import { LayoutProvider } from "@once-ui-system/core";
import { render as rtlRender, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type React from "react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  type ConsentChoice,
  ConsentChoiceList,
  consentClientAvatar,
  consentReturnHost,
  OAuthConsent,
  OAuthConsentNotice,
} from "../index.js";
import { expectNoAxeViolations } from "../test/axe.js";

const render = (ui: React.ReactElement) => rtlRender(ui, { wrapper: LayoutProvider });

const venues: ConsentChoice[] = [
  { id: "side", name: "Side Cafe", description: "Owner" },
  { id: "fjell", name: "Fjell", icon: "store" },
  { id: "halden", name: "Halden & Co", avatar: { value: "H" } },
];

function Picker({
  multiple,
  onChange,
}: {
  multiple?: boolean;
  onChange?: (ids: string[]) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <ConsentChoiceList
      title="Venues"
      selectAllLabel="Select all"
      items={venues}
      multiple={multiple}
      selected={selected}
      onSelectedChange={(ids) => {
        setSelected(ids);
        onChange?.(ids);
      }}
    />
  );
}

describe("ConsentChoiceList", () => {
  it("toggles a card from anywhere on it, and from its box, once each", async () => {
    const onChange = vi.fn();
    render(<Picker onChange={onChange} />);
    await userEvent.click(screen.getByText("Side Cafe"));
    expect(onChange).toHaveBeenLastCalledWith(["side"]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Fjell" }));
    expect(onChange).toHaveBeenLastCalledWith(["side", "fjell"]);
    expect(onChange).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByText("Side Cafe"));
    expect(onChange).toHaveBeenLastCalledWith(["fjell"]);
  });

  it("selects all and none", async () => {
    const onChange = vi.fn();
    render(<Picker onChange={onChange} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    expect(onChange).toHaveBeenLastCalledWith(["side", "fjell", "halden"]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("keeps one pick when not multiple", async () => {
    const onChange = vi.fn();
    render(<Picker multiple={false} onChange={onChange} />);
    expect(screen.queryByRole("checkbox", { name: "Select all" })).toBeNull();
    await userEvent.click(screen.getByText("Side Cafe"));
    await userEvent.click(screen.getByText("Fjell"));
    expect(onChange).toHaveBeenLastCalledWith(["fjell"]);
  });

  it("has no axe violations", async () => {
    const { container } = render(<Picker />);
    await expectNoAxeViolations(container);
  });
});

describe("OAuthConsent", () => {
  it("keeps Approve off until a place is picked", async () => {
    const onApprove = vi.fn();
    function Screen() {
      const [selected, setSelected] = useState<string[]>([]);
      return (
        <OAuthConsent
          client={{ value: "C" }}
          product={{ value: "T" }}
          title="Claude wants to use Tavilio"
          approveLabel="Approve"
          denyLabel="Deny"
          onApprove={onApprove}
          onDeny={() => {}}
          choices={{ items: venues, selected, onSelectedChange: setSelected }}
        />
      );
    }
    render(<Screen />);
    const approve = screen.getByRole("button", { name: "Approve" });
    expect(approve).toBeDisabled();
    await userEvent.click(screen.getByText("Halden & Co"));
    expect(approve).toBeEnabled();
    await userEvent.click(approve);
    expect(onApprove).toHaveBeenCalledOnce();
  });
});

describe("consent helpers", () => {
  it("never takes a mark from a name, and drops non-https logos", () => {
    expect(consentClientAvatar({ name: "Claude" })).toEqual({ value: "C" });
    expect(consentClientAvatar({ name: "x", logo: "http://a/b.png" })).toEqual({ value: "X" });
    expect(consentClientAvatar({ name: "x", mark: "/m.svg" })).toEqual({ src: "/m.svg" });
  });

  it("names the return host", () => {
    expect(consentReturnHost("https://claude.ai/api/mcp/auth_callback")).toBe("claude.ai");
    expect(consentReturnHost("cursor://anysphere/cb")).toBe("anysphere");
    expect(consentReturnHost("nope")).toBeNull();
  });
});

describe("OAuthConsentNotice", () => {
  it("heads the page in both its states", () => {
    const { rerender } = render(<OAuthConsentNotice title="Nothing to approve" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Nothing to approve");
    rerender(<OAuthConsentNotice danger title="This request expired" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("This request expired");
  });
});
