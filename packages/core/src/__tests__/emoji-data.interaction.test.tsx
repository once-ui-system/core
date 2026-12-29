import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EmojiPicker } from "../components/EmojiPicker";
import { LayoutProvider } from "../contexts/LayoutProvider";
import data from "../data/emoji-data.json";

type Item = { char: string; description: string };
const tab = (char: string) =>
  Object.entries(data as Record<string, Item[]>)
    .filter(([, items]) => items.some((item) => item.char === char))
    .map(([name]) => name);

/**
 * The tabs were guessed from words in each description, so animals held 13
 * emoji and food 15, while dogs and pizza sat under objects.
 */
describe("the generated emoji", () => {
  it.each([
    ["👍", "smileys"],
    ["🐕", "animals"],
    ["🍕", "food"],
    ["🎨", "activities"],
    ["🏠", "travel"],
    ["💻", "objects"],
    ["➡️", "symbols"],
    ["🇭🇺", "flags"],
  ])("puts %s under %s", (char, name) => {
    expect(tab(char)).toEqual([name]);
  });

  it("finds an emoji by its short name and tags, not only its description", async () => {
    const onSelect = vi.fn();
    render(<EmojiPicker onSelect={onSelect} />, { wrapper: LayoutProvider });
    await userEvent.type(screen.getByRole("textbox", { name: "Search emojis" }), "Tada");
    // The whole emoji list is in the page: a role query over it is slow on a busy machine.
    const party = await waitFor(() => screen.getByRole("button", { name: "party popper" }), {
      timeout: 10_000,
    });
    await userEvent.click(party);
    expect(onSelect).toHaveBeenCalledWith("🎉");
  });
});
