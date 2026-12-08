import { describe, expect, it } from "vitest";
import { filesFromClipboard } from "../modules/media/paste";

const list = (files: File[]) => ({
  files: files as unknown as FileList,
  items: [] as unknown as DataTransferItemList,
});

describe("filesFromClipboard", () => {
  const now = new Date(2026, 11, 7, 9, 5, 3);

  it("renames a clipboard screenshot and keeps real names", () => {
    const shot = new File(["x"], "image.png", { type: "image/png" });
    const named = new File(["y"], "candle.jpg", { type: "image/jpeg" });
    const [a, b] = filesFromClipboard(list([shot, named]), now);
    expect(a?.name).toBe("pasted-20261207-090503-1.png");
    expect(a?.type).toBe("image/png");
    expect(b?.name).toBe("candle.jpg");
  });

  it("reads items when files is empty, and nothing from text", () => {
    const file = new File(["x"], "", { type: "image/jpeg" });
    const items = [
      { kind: "string", getAsFile: () => null },
      { kind: "file", getAsFile: () => file },
    ] as unknown as DataTransferItemList;
    const [only] = filesFromClipboard({ files: [] as unknown as FileList, items }, now);
    expect(only?.name).toBe("pasted-20261207-090503.jpg");
    expect(filesFromClipboard(list([]), now)).toEqual([]);
    expect(filesFromClipboard(null)).toEqual([]);
  });
});
