import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LayoutProvider } from "../contexts/LayoutProvider";
import MediaUpload from "../modules/media/MediaUpload.impl";

beforeEach(() => {
  Object.defineProperty(URL, "createObjectURL", {
    configurable: true,
    writable: true,
    value: vi.fn(() => "blob:paste"),
  });
  Object.defineProperty(URL, "revokeObjectURL", {
    configurable: true,
    writable: true,
    value: vi.fn(),
  });
});

describe("MediaUpload paste", () => {
  it("uploads a pasted image while focused, and ignores pastes elsewhere", async () => {
    const onFileUpload = vi.fn(() => Promise.resolve());
    render(
      <LayoutProvider>
        <MediaUpload compress={false} onFileUpload={onFileUpload} />
        <input aria-label="Elsewhere" />
      </LayoutProvider>,
    );
    const file = new File(["x"], "image.png", { type: "image/png" });
    fireEvent.paste(screen.getByLabelText("Elsewhere"), {
      clipboardData: { files: [file], items: [] },
    });
    expect(onFileUpload).not.toHaveBeenCalled();
    fireEvent.paste(screen.getByRole("button"), { clipboardData: { files: [file], items: [] } });
    await waitFor(() => expect(onFileUpload).toHaveBeenCalledTimes(1));
    expect((onFileUpload.mock.calls[0] as unknown as [File])[0].name).toMatch(/^pasted-/);
  });
});
