import { View } from "react-native";
import { useTheme } from "../theme/ThemeProvider";

/** The bar at the top of a bottom sheet, so it reads as one on both platforms. */
export function Grabber() {
  const theme = useTheme();
  return (
    <View
      style={{
        alignSelf: "center",
        width: theme.space("40"),
        height: theme.space("4"),
        borderRadius: 9999,
        backgroundColor: theme.color("neutral-alpha-medium"),
      }}
    />
  );
}
