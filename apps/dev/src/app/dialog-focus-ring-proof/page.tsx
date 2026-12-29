"use client";

import { Button, Column, Dialog, Drawer, Input } from "@once-ui-system/core";
import { useState } from "react";

// The first field of a dialog and a drawer, focused by keyboard: its ring has
// to be whole on all four sides.
const fields = (id: string) => (
  <Column fillWidth gap="16">
    <Input id={`${id}-url`} label="Web address" focusRing />
    <Input id={`${id}-label`} label="Label" focusRing />
  </Column>
);

export default function Page() {
  const [open, setOpen] = useState<"dialog" | "drawer" | null>(null);
  return (
    <Column gap="16" padding="l">
      <Button onClick={() => setOpen("dialog")}>Open dialog</Button>
      <Button onClick={() => setOpen("drawer")}>Open drawer</Button>
      <Dialog open={open === "dialog"} onClose={() => setOpen(null)} title="Add a link">
        {fields("dialog")}
      </Dialog>
      <Drawer open={open === "drawer"} onClose={() => setOpen(null)} title="Add a link">
        {fields("drawer")}
      </Drawer>
    </Column>
  );
}
