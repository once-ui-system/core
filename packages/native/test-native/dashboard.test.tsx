import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { Button } from "../src/components/Button";
import { EmptyState } from "../src/components/EmptyState";
import { StatTile, StatTiles } from "../src/components/StatTile";
import { ThemeProvider } from "../src/theme";

const wrap = (node: ReactNode) => render(<ThemeProvider theme="dark">{node}</ThemeProvider>);

describe("StatTile", () => {
  it("shows the label, value, delta and hint", async () => {
    await wrap(
      <StatTiles>
        <StatTile
          label="Bookings today"
          value="24"
          delta={{ label: "+3", direction: "up", tone: "success" }}
          hint="of 40 tables"
        />
        <StatTile label="Covers" value="61" />
      </StatTiles>,
    );
    expect(screen.getByText("Bookings today")).toBeTruthy();
    expect(screen.getByText("24")).toBeTruthy();
    expect(screen.getByText("+3")).toBeTruthy();
    expect(screen.getByText("of 40 tables")).toBeTruthy();
  });

  it("draws a placeholder instead of the value while loading", async () => {
    await wrap(<StatTile label="Covers" value="61" loading />);
    expect(screen.queryByText("61")).toBeNull();
  });

  it("is pressable with onPress", async () => {
    const onPress = jest.fn();
    await wrap(<StatTile label="Pending" value="3" onPress={onPress} testID="pending" />);
    await fireEvent.press(screen.getByTestId("pending"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe("EmptyState", () => {
  it("shows the title, description and action", async () => {
    const onPress = jest.fn();
    await wrap(
      <EmptyState
        icon="calendar"
        title="No bookings yet"
        description="Bookings from your site land here."
        action={<Button label="Add a booking" onPress={onPress} />}
      />,
    );
    expect(screen.getByRole("header", { name: "No bookings yet" })).toBeTruthy();
    expect(screen.getByText("Bookings from your site land here.")).toBeTruthy();
    await fireEvent.press(screen.getByText("Add a booking"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
