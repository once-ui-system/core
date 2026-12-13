import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { ConfirmButton } from "../src/components/ConfirmButton";
import { Logo, monogramShape } from "../src/components/Logo";
import { ThemeProvider } from "../src/theme";

const wrap = (node: ReactNode) => render(<ThemeProvider theme="dark">{node}</ThemeProvider>);

describe("ConfirmButton", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it("arms on the first press, ignores a double tap, confirms on a second press", async () => {
    const onConfirm = jest.fn();
    await wrap(<ConfirmButton label="Delete venue" onConfirm={onConfirm} />);
    await fireEvent.press(screen.getByText("Delete venue"));
    expect(screen.getByText("Press again to confirm")).toBeTruthy();
    // A second press inside a double tap is not a confirmation.
    await fireEvent.press(screen.getByText("Press again to confirm"));
    expect(onConfirm).not.toHaveBeenCalled();
    await act(() => jest.advanceTimersByTime(500));
    await fireEvent.press(screen.getByText("Press again to confirm"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Delete venue")).toBeTruthy();
  });

  it("disarms when the time runs out", async () => {
    const onConfirm = jest.fn();
    await wrap(<ConfirmButton label="Send" timeout={2000} onConfirm={onConfirm} />);
    await fireEvent.press(screen.getByText("Send"));
    await act(() => jest.advanceTimersByTime(2100));
    expect(screen.getByText("Send")).toBeTruthy();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("in hold mode acts only when held to the end", async () => {
    const onConfirm = jest.fn();
    await wrap(
      <ConfirmButton mode="hold" label="Trip" holdDuration={1000} onConfirm={onConfirm} />,
    );
    await fireEvent(screen.getByText("Trip"), "pressIn");
    expect(screen.getByText("Keep holding…")).toBeTruthy();
    await act(() => jest.advanceTimersByTime(500));
    await fireEvent(screen.getByText("Keep holding…"), "pressOut");
    await act(() => jest.advanceTimersByTime(1000));
    expect(onConfirm).not.toHaveBeenCalled();
    await fireEvent(screen.getByText("Trip"), "pressIn");
    await act(() => jest.advanceTimersByTime(1000));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});

describe("Logo", () => {
  it("is named by its text, or by alt, and is a link with onPress", async () => {
    const onPress = jest.fn();
    await wrap(
      <>
        <Logo text="Acme" monogram onPress={onPress} />
        <Logo monogram="F" tone="brand" alt="Fjell" />
        <Logo symbol="heart" />
      </>,
    );
    await fireEvent.press(screen.getByRole("link", { name: "Acme" }));
    expect(onPress).toHaveBeenCalled();
    expect(screen.getByRole("image", { name: "Fjell" })).toBeTruthy();
    expect(screen.getByRole("image", { name: "Trademark" })).toBeTruthy();
  });

  it("draws the same shape for a name as core does", () => {
    expect(monogramShape("Acme")).toBe(monogramShape(" acme "));
    expect(monogramShape("Acme")).toMatch(/^M/);
  });

  it("shows only in its theme", async () => {
    await wrap(<Logo text="Night" showIn="light" />);
    expect(screen.queryByText("Night")).toBeNull();
  });
});
