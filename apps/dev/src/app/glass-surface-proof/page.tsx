"use client";

import {
  Button,
  Card,
  Column,
  Dialog,
  Drawer,
  Dropdown,
  Grid,
  Heading,
  Input,
  Line,
  Media,
  Option,
  Row,
  SegmentedControl,
  type SurfaceStyle,
  Tag,
  Text,
  useStyle,
  useToast,
} from "@once-ui-system/core";
import { useEffect, useState } from "react";

// The three surface styles on one screen: cards stay as translucent draws
// them, and with `glass` the header, menu, dialog, drawer and toast bend what
// is behind them. ?surface=glass&theme=light opens on one of them.
const SURFACES: { value: SurfaceStyle; label: string }[] = [
  { value: "filled", label: "Filled" },
  { value: "translucent", label: "Translucent" },
  { value: "glass", label: "Glass" },
];

const TRIPS = [
  { image: "/images/cover-01.jpg", title: "Ridge walk", days: "3 days", tag: "Open" },
  { image: "/images/cover-03.jpg", title: "Glacier lakes", days: "5 days", tag: "Two places left" },
  { image: "/images/cover-04.jpg", title: "Night train north", days: "2 days", tag: "Open" },
  { image: "/images/cover-05.jpg", title: "Winter hut", days: "4 days", tag: "Waitlist" },
  { image: "/images/image-02.jpg", title: "Coast path", days: "6 days", tag: "Open" },
  { image: "/images/image-03.jpg", title: "Forest loop", days: "1 day", tag: "Open" },
];

export default function GlassSurfaceProof() {
  const { surface, setStyle } = useStyle();
  const { addToast } = useToast();
  const [dialog, setDialog] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [mounted, setMounted] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the address is read once
  useEffect(() => {
    setMounted(true);
    const query = new URLSearchParams(window.location.search);
    const wanted = SURFACES.find((option) => option.value === query.get("surface"));
    const theme = query.get("theme");
    setStyle({
      ...(wanted && { surface: wanted.value }),
      ...((theme === "light" || theme === "dark") && { theme }),
    });
  }, []);

  return (
    <Column fillWidth background="page" horizontal="center" paddingX="24" paddingBottom="80">
      <Row
        as="header"
        data-testid="header"
        position="sticky"
        top="16"
        zIndex={5}
        fillWidth
        maxWidth="l"
        background="floating"
        border="neutral-alpha-weak"
        radius="full"
        paddingX="20"
        paddingY="8"
        gap="16"
        vertical="center"
        horizontal="between"
      >
        <Text textVariant="label-strong-m">Fjell</Text>
        <SegmentedControl
          fillWidth={false}
          aria-label="Surface style"
          buttons={SURFACES}
          value={mounted ? surface : "filled"}
          onValueChange={(value) => setStyle({ surface: value as SurfaceStyle })}
        />
        <Dropdown
          placement="bottom-end"
          trigger={
            <Button size="s" variant="secondary" data-testid="menu">
              Menu
            </Button>
          }
        >
          <Column padding="4" gap="2" minWidth={240}>
            <Option value="trips" label="Your trips" description="Three coming up" />
            <Option value="saved" label="Saved" description="Routes and huts" />
            <Option value="gear" label="Gear list" description="Shared with four people" />
            <Line marginY="4" />
            <Option value="help" label="Help" />
            <Option value="leave" label="Sign out" danger />
          </Column>
        </Dropdown>
      </Row>
      <Column fillWidth maxWidth="l" gap="32" style={{ marginTop: "-3.5rem" }}>
        <Media src="/images/cover-02.jpg" alt="" aspectRatio="16 / 8" radius="xl" sizes="1200px" />
        <Row gap="12" wrap>
          <Button data-testid="dialog" onClick={() => setDialog(true)}>
            Book a trip
          </Button>
          <Button variant="secondary" data-testid="drawer" onClick={() => setDrawer(true)}>
            Filters
          </Button>
          <Button
            variant="secondary"
            data-testid="toast"
            onClick={() =>
              addToast({ tone: "success", message: "Ridge walk is saved to your trips" })
            }
          >
            Save
          </Button>
        </Row>
        <Grid columns="3" m={{ columns: 2 }} s={{ columns: 1 }} gap="16">
          {TRIPS.map((trip) => (
            <Card key={trip.title} direction="column" radius="l" padding="8" gap="12" href="#">
              <Media src={trip.image} alt="" aspectRatio="4 / 3" radius="m" sizes="400px" />
              <Row horizontal="between" vertical="center" paddingX="8" paddingBottom="8">
                <Column gap="4">
                  <Text textVariant="label-strong-m">{trip.title}</Text>
                  <Text textVariant="body-default-s" onBackground="neutral-weak">
                    {trip.days}
                  </Text>
                </Column>
                <Tag size="s">{trip.tag}</Tag>
              </Row>
            </Card>
          ))}
        </Grid>
        <Column gap="16">
          <Heading as="h2" textVariant="heading-strong-l">
            Before you go
          </Heading>
          {Array.from({ length: 6 }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: identical filler lines
            <Text key={i} textVariant="body-default-l" onBackground="neutral-medium">
              Huts open at four in the afternoon and dinner is at seven. Bring a sleeping liner, a
              head torch and cash, since the card reader needs a signal the valley rarely has. The
              warden posts the forecast by the door each evening.
            </Text>
          ))}
        </Column>
      </Column>
      <Dialog
        open={dialog}
        onClose={() => setDialog(false)}
        title="Book Ridge walk"
        description="Three days, two huts, up to eight people."
        footer={<Button onClick={() => setDialog(false)}>Reserve</Button>}
      >
        <Column gap="16">
          <Input id="name" label="Name" />
          <Input id="email" label="Email" />
        </Column>
      </Dialog>
      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Filters" size="s">
        <Column gap="16">
          <Input id="where" label="Where" />
          <Input id="days" label="How many days" />
        </Column>
      </Drawer>
    </Column>
  );
}
