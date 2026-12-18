import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { PhotoViewer } from "../src/components/PhotoViewer";
import { ThemeProvider } from "../src/theme";

const ITEMS = [
  { src: "https://example.com/a.jpg", alt: "Van at dusk", title: "Nomad", caption: "Sleeps 2" },
  { src: "https://example.com/b.jpg", alt: "The bed" },
  { src: "https://example.com/c.jpg", alt: "The kitchen" },
];

async function mount(props: Partial<Parameters<typeof PhotoViewer>[0]> = {}) {
  const onClose = jest.fn();
  const onIndexChange = jest.fn();
  await render(
    <ThemeProvider theme="dark">
      <PhotoViewer items={ITEMS} onClose={onClose} onIndexChange={onIndexChange} {...props} />
    </ThemeProvider>,
  );
  return { onClose, onIndexChange };
}

describe("PhotoViewer", () => {
  it("shows the photo, its title and the counter, and closes on the photo it is on", async () => {
    const { onClose } = await mount({ defaultIndex: 0 });
    expect(screen.getByText("Nomad")).toBeTruthy();
    expect(screen.getByText("Sleeps 2")).toBeTruthy();
    expect(screen.getByText("1 / 3")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Close photo viewer"));
    expect(onClose).toHaveBeenCalledWith(0);
  });

  it("moves with the arrows and after a swipe", async () => {
    const { onIndexChange, onClose } = await mount();
    await fireEvent.press(screen.getByLabelText("Next photo"));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByText("2 / 3")).toBeTruthy();
    await fireEvent(screen.getByTestId("photo-viewer-pager"), "momentumScrollEnd", {
      nativeEvent: { contentOffset: { x: 750 * 2, y: 0 } },
    });
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    await fireEvent.press(screen.getByLabelText("Close photo viewer"));
    expect(onClose).toHaveBeenCalledWith(2);
  });

  it("hides the arrows and the title while zoomed in by a double tap", async () => {
    await mount();
    const photo = screen.getByTestId("photo-viewer-photo");
    await fireEvent.press(photo);
    await fireEvent.press(photo);
    expect(screen.queryByLabelText("Next photo")).toBeNull();
    expect(screen.queryByText("Nomad")).toBeNull();
  });

  it("takes its words from labels", async () => {
    await mount({ labels: { close: "Bezárás" } });
    expect(screen.getByLabelText("Bezárás")).toBeTruthy();
  });
});
