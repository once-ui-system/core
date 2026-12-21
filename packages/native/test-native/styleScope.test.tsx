import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { StyleScope } from "../src/components/StyleScope";
import { ThemeProvider, useTheme } from "../src/theme";

function Probe({ name }: { name: string }) {
  const theme = useTheme();
  return (
    <Text testID={name}>
      {[
        theme.settings.theme,
        theme.settings.brand,
        theme.color("brand-solid-strong"),
        theme.fonts.heading ?? "",
      ].join("|")}
    </Text>
  );
}

const read = (name: string) => String(screen.getByTestId(name).props.children).split("|");

describe("StyleScope", () => {
  it("lays its config over the theme around it", async () => {
    await render(
      <ThemeProvider theme="dark" brand="blue" fonts={{ heading: "Geist" }}>
        <Probe name="outside" />
        <StyleScope config={{ brandSeed: "#0b6e4f", theme: "light" }} fonts={{ body: "Inter" }}>
          <Probe name="inside" />
        </StyleScope>
      </ThemeProvider>,
    );
    const [outTheme, outBrand, outColor] = read("outside");
    const [inTheme, inBrand, inColor, inHeading] = read("inside");
    expect(outTheme).toBe("dark");
    expect(outBrand).toBe("blue");
    expect(inTheme).toBe("light");
    expect(inBrand).toBe("custom");
    expect(inColor).not.toBe(outColor);
    expect(inHeading).toBe("Geist");
  });

  it("inverts the theme around it, and nests", async () => {
    await render(
      <ThemeProvider theme="light">
        <StyleScope config={{ theme: "invert", brand: "orange" }}>
          <Probe name="dark" />
          <StyleScope config={{ theme: "invert" }}>
            <Probe name="light" />
          </StyleScope>
        </StyleScope>
      </ThemeProvider>,
    );
    expect(read("dark").slice(0, 2)).toEqual(["dark", "orange"]);
    expect(read("light").slice(0, 2)).toEqual(["light", "orange"]);
  });
});
