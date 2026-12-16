import { LayoutProvider } from "@once-ui-system/core";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type React from "react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  NewsletterOptIn,
  NewsletterSetting,
  NewsletterSignup,
  newsletterLabels,
  newsletterLabelsHu,
} from "../index.js";
import { expectNoAxeViolations } from "../test/axe.js";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

describe("NewsletterOptIn", () => {
  it("starts unticked with the consent sentence, and reports a tick", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Host() {
      const [checked, setChecked] = useState(false);
      return (
        <NewsletterOptIn
          checked={checked}
          onCheckedChange={(next) => {
            setChecked(next);
            onChange(next);
          }}
        />
      );
    }
    render(<Host />, { wrapper });
    const box = screen.getByRole("checkbox", { name: newsletterLabels.consent });
    expect(box).not.toBeChecked();
    await user.click(box);
    expect(onChange).toHaveBeenLastCalledWith(true);
  });

  it("speaks Hungarian with the Hungarian labels", () => {
    render(
      <NewsletterOptIn checked={false} onCheckedChange={() => {}} labels={newsletterLabelsHu} />,
      { wrapper },
    );
    expect(screen.getByRole("checkbox", { name: newsletterLabelsHu.consent })).toBeTruthy();
  });
});

describe("NewsletterSignup", () => {
  it("subscribes the typed address and thanks", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi.fn().mockResolvedValue(undefined);
    const { container } = render(<NewsletterSignup onSubscribe={onSubscribe} />, { wrapper });
    expect(screen.getByRole("heading", { name: newsletterLabels.title })).toBeTruthy();
    await user.type(screen.getByLabelText(newsletterLabels.email), " ada@example.com ");
    await user.click(screen.getByRole("button", { name: newsletterLabels.subscribe }));
    expect(onSubscribe).toHaveBeenCalledWith("ada@example.com");
    await waitFor(() => expect(screen.getByText(newsletterLabels.thanks)).toBeTruthy());
    await expectNoAxeViolations(container);
  });

  it("shows the error a failed subscribe throws, or the default", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi
      .fn()
      .mockRejectedValueOnce(new Error("That address bounced."))
      .mockRejectedValueOnce("network");
    render(<NewsletterSignup variant="plain" onSubscribe={onSubscribe} />, { wrapper });
    await user.type(screen.getByLabelText(newsletterLabels.email), "ada@example.com");
    await user.click(screen.getByRole("button", { name: newsletterLabels.subscribe }));
    await waitFor(() => expect(screen.getByText("That address bounced.")).toBeTruthy());
    await user.click(screen.getByRole("button", { name: newsletterLabels.subscribe }));
    await waitFor(() => expect(screen.getByText(newsletterLabels.failed)).toBeTruthy());
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("acts done and calls nothing when a bot fills the trap", async () => {
    const onSubscribe = vi.fn();
    const { container } = render(<NewsletterSignup onSubscribe={onSubscribe} />, { wrapper });
    const trap = container.querySelector('input[name="website"]') as HTMLInputElement;
    expect(trap).toBeTruthy();
    expect(trap.tabIndex).toBe(-1);
    const user = userEvent.setup();
    trap.hidden = false;
    await user.type(trap, "spam.example");
    await user.type(screen.getByLabelText(newsletterLabels.email), "bot@example.com");
    await user.click(screen.getByRole("button", { name: newsletterLabels.subscribe }));
    expect(onSubscribe).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByText(newsletterLabels.thanks)).toBeTruthy());
  });

  it("names the trap, or leaves it out, and takes done from the app", () => {
    const { container, rerender } = render(
      <NewsletterSignup honeypot="url" action="/subscribe" />,
      {
        wrapper,
      },
    );
    expect(container.querySelector('input[name="url"]')).toBeTruthy();
    expect(container.querySelector('input[name="email"]')).toBeTruthy();
    rerender(<NewsletterSignup honeypot={false} action="/subscribe" done />);
    expect(container.querySelector('input[name="url"]')).toBeNull();
    expect(screen.getByText(newsletterLabels.thanks)).toBeTruthy();
  });
});

describe("NewsletterSetting", () => {
  it("is a switch with the consent as its description", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NewsletterSetting on={false} onChange={onChange} />, { wrapper });
    expect(screen.getByText(newsletterLabels.consent)).toBeTruthy();
    await user.click(screen.getByRole("switch", { name: newsletterLabels.setting }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("says when the newsletter is not set up", () => {
    render(<NewsletterSetting on={false} onChange={() => {}} unavailable />, { wrapper });
    expect(screen.getByText(newsletterLabels.unavailable)).toBeTruthy();
  });
});
