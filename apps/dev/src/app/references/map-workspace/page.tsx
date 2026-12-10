"use client";

import {
  Avatar,
  Button,
  Card,
  Column,
  Grid,
  Icon,
  IconButton,
  Input,
  Nav,
  NavItem,
  ProgressBar,
  Row,
  StatTile,
  StatusIndicator,
  StyleScope,
  Tag,
  Text,
  ToggleButton,
} from "@once-ui-system/core";
import { Sparkline } from "@once-ui-system/core/data";
import { MapMarker, MapRoute, Map as MapView, useMap } from "@once-ui-system/core/map";
import { MapModel, resolveSceneColor } from "@once-ui-system/core/scene";
import { CountFx } from "@once-ui-system/fx";
import { useEffect, useMemo, useRef, useState } from "react";
import { along, fleet, type Truck, type TruckStatus } from "./fleet";
import { buildTruck } from "./truck";

/**
 * Showpiece: a map workspace. A full-bleed 3D map with glass panels floating
 * over it, stat tiles with one number and a sparkline each, pill filters and
 * a compact icon rail. The trucks are MapModel, drawn in the map's own WebGL
 * canvas, driving their routes. Demo brand: Halden & Co.
 */

const BRAND = "#2ec4cf";

const STATUS: Record<
  TruckStatus,
  { label: string; tone: "brand" | "warning" | "neutral" | "danger" }
> = {
  onRoute: { label: "On route", tone: "brand" },
  loading: { label: "Loading", tone: "warning" },
  idle: { label: "Idle", tone: "neutral" },
  alert: { label: "Delayed", tone: "danger" },
};

const deliveries = [118, 126, 121, 134, 142, 139, 151, 158, 164, 171, 176, 182];
const onTime = [93.1, 94.0, 93.6, 94.8, 95.2, 94.9, 95.8, 96.1, 95.7, 96.3, 96.0, 96.4];
const fuel = [3880, 3760, 3810, 3690, 3640, 3600, 3570, 3540, 3500, 3470, 3440, 3420];
const idleMinutes = [41, 38, 44, 36, 33, 35, 31, 29, 30, 27, 26, 24];

/** Today's numbers for each filter, so the tiles follow the chips. */
const TODAY: Record<
  "all" | TruckStatus,
  { deliveries: number; onTime: number; fuel: number; idle: number }
> = {
  all: { deliveries: 182, onTime: 96.4, fuel: 3420, idle: 24 },
  onRoute: { deliveries: 121, onTime: 98.1, fuel: 2210, idle: 9 },
  loading: { deliveries: 23, onTime: 95.0, fuel: 410, idle: 41 },
  idle: { deliveries: 0, onTime: 0, fuel: 0, idle: 0 },
  alert: { deliveries: 38, onTime: 81.5, fuel: 800, idle: 12 },
};

/** Seconds since the page opened, at 30 frames a second; still when motion is reduced. */
function useClock(): number {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (now - last > 33) {
        last = now;
        setTime((now - start) / 1000);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return time;
}

const progressOf = (truck: Truck, time: number) =>
  truck.lap ? (truck.start + time / truck.lap) % 1 : truck.start;

/**
 * A quieter skyline than the Map's default brand ramp, so the trucks and
 * routes carry the colour: slate blocks with only the tallest towers tinted.
 * Runs after each style load, once the Map has applied its own ramp.
 */
function QuietSkyline() {
  const { map, styleVersion } = useMap();
  useEffect(() => {
    if (styleVersion === 0) return;
    const rgb = (token: string) => {
      const { r, g, b } = resolveSceneColor(token, map.getContainer());
      return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
    };
    const paint = () => {
      if (!map.getLayer("once-buildings-3d")) return;
      map.setPaintProperty("once-buildings-3d", "fill-extrusion-color", [
        "interpolate",
        ["linear"],
        ["coalesce", ["get", "render_height"], 10],
        0,
        rgb("--neutral-background-medium"),
        40,
        rgb("--neutral-background-strong"),
        90,
        rgb("--brand-background-medium"),
      ]);
    };
    // The Map repaints its own ramp in an effect after this one; run after it.
    const timer = window.setTimeout(paint, 50);
    return () => window.clearTimeout(timer);
  }, [map, styleVersion]);
  return null;
}

/**
 * Opens on a wide view of the city and flies down into the workspace's
 * camera, then follows the truck you pick. Still when motion is reduced.
 */
function Camera({ selected, time }: { selected: string; time: number }) {
  const { map, styleVersion } = useMap();
  const flown = useRef(false);
  const first = useRef(selected);
  useEffect(() => {
    if (styleVersion === 0 || flown.current) return;
    flown.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = {
      center: map.getCenter(),
      zoom: map.getZoom(),
      pitch: map.getPitch(),
      bearing: map.getBearing(),
    };
    map.jumpTo({ zoom: target.zoom - 1.9, pitch: 24, bearing: target.bearing - 42 });
    map.flyTo({ ...target, duration: 3400, curve: 1.2, essential: true });
  }, [map, styleVersion]);
  // Following: after the camera swings round to a picked truck, it keeps the
  // truck centred as it drives, until someone drags the map.
  const following = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: swing round only when the pick changes, not every tick
  useEffect(() => {
    if (selected === first.current) return;
    const truck = fleet.find((t) => t.id === selected);
    following.current = false;
    if (!truck || truck.path.length < 2) return;
    const { position, heading } = along(truck.path, progressOf(truck, time));
    // Swing round to see the truck from the side, at an angle, so it shows
    // its whole length and the street it is on.
    map.easeTo({
      center: position as [number, number],
      zoom: 16.1,
      pitch: 64,
      bearing: heading - 65,
      duration: 2600,
      essential: true,
    });
    const follow = () => {
      following.current = true;
    };
    const stop = () => {
      following.current = false;
    };
    map.once("moveend", follow);
    map.on("dragstart", stop);
    return () => {
      map.off("moveend", follow);
      map.off("dragstart", stop);
    };
  }, [map, selected]);
  useEffect(() => {
    if (!following.current) return;
    const truck = fleet.find((t) => t.id === selected);
    if (!truck || truck.path.length < 2) return;
    map.jumpTo({ center: along(truck.path, progressOf(truck, time)).position as [number, number] });
  }, [map, selected, time]);
  return null;
}

function Fleet({
  selected,
  onSelect,
  statusOf,
}: {
  selected: string;
  onSelect: (id: string) => void;
  statusOf: (truck: Truck) => TruckStatus;
}) {
  const time = useClock();
  // One truck object per vehicle, made once.
  const models = useMemo(() => Object.fromEntries(fleet.map((t) => [t.id, buildTruck(BRAND)])), []);

  return (
    <>
      <Camera selected={selected} time={time} />
      {fleet.map((truck) => {
        if (truck.path.length < 2) return null;
        const active = truck.id === selected;
        return (
          <MapRoute
            key={`route-${truck.id}`}
            path={truck.path}
            tone={active ? "brand" : "neutral"}
            width={active ? 5 : 3}
            progress={progressOf(truck, time)}
          />
        );
      })}
      {fleet.map((truck) => {
        const { position, heading } = along(truck.path, progressOf(truck, time));
        return (
          <MapModel
            key={truck.id}
            object={models[truck.id]}
            position={position}
            heading={heading}
            // Drawn at a readable, exaggerated size in metres so it scales with
            // the map like the buildings do; the floor only keeps it visible
            // when the camera is far out.
            size={140}
            minPixelSize={40}
          />
        );
      })}
      {fleet.map((truck) => {
        const { position } = along(truck.path, progressOf(truck, time));
        const active = truck.id === selected;
        const status = STATUS[statusOf(truck)];
        return (
          <MapMarker
            key={`label-${truck.id}`}
            position={position}
            offset={[0, -48]}
            active={active}
          >
            {active ? (
              <Column
                gap="8"
                padding="12"
                radius="l"
                minWidth="12rem"
                background="overlay"
                backdropBlur="l"
                border="brand-alpha-medium"
                shadow="l"
              >
                <Row gap="8" vertical="center">
                  <StatusIndicator
                    size="s"
                    tone={status.tone === "neutral" ? "neutral" : status.tone}
                  />
                  <Text textVariant="label-strong-s">{truck.plate}</Text>
                  <Row flex={1} />
                  <Tag size="s" tone={status.tone} label={status.label} />
                </Row>
                <Row gap="16">
                  <Column gap="2">
                    <Text textVariant="label-default-xs" onBackground="neutral-weak">
                      Speed
                    </Text>
                    <Text textVariant="label-strong-m">
                      {truck.lap ? `${44 + (Math.round(time * 3) % 9)} km/h` : "Parked"}
                    </Text>
                  </Column>
                  <Column gap="2">
                    <Text textVariant="label-default-xs" onBackground="neutral-weak">
                      Load
                    </Text>
                    <Text textVariant="label-strong-m">
                      {truck.cargo.split(" · ")[1] ?? truck.cargo}
                    </Text>
                  </Column>
                </Row>
              </Column>
            ) : (
              <Card
                onClick={() => onSelect(truck.id)}
                direction="row"
                cursor="interactive"
                gap="8"
                vertical="center"
                paddingX="12"
                paddingY="4"
                radius="full"
                background="overlay"
                backdropBlur="m"
                border="neutral-alpha-medium"
                shadow="m"
              >
                <StatusIndicator
                  size="s"
                  tone={status.tone === "neutral" ? "neutral" : status.tone}
                />
                <Text textVariant="label-strong-xs" onBackground="neutral-medium">
                  {truck.plate}
                </Text>
              </Card>
            )}
          </MapMarker>
        );
      })}
    </>
  );
}

const glass = {
  background: "overlay",
  backdropBlur: "l",
  border: "neutral-alpha-medium",
  shadow: "l",
} as const;

export default function MapWorkspace() {
  const [selected, setSelected] = useState("hc-214");
  const [filter, setFilter] = useState<"all" | TruckStatus>("all");
  const [rerouted, setRerouted] = useState<string[]>([]);
  const [rerouting, setRerouting] = useState(false);
  // The tiles count up from zero once the page has settled.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(timer);
  }, []);
  const statusOf = (t: Truck): TruckStatus => (rerouted.includes(t.id) ? "onRoute" : t.status);
  const truck = fleet.find((t) => t.id === selected) ?? fleet[0];
  const shown = filter === "all" ? fleet : fleet.filter((t) => statusOf(t) === filter);
  const count = (status: TruckStatus) => fleet.filter((t) => statusOf(t) === status).length;
  const today = ready ? TODAY[filter] : { deliveries: 0, onTime: 0, fuel: 0, idle: 0 };
  const reroute = () => {
    setRerouting(true);
    window.setTimeout(() => {
      setRerouted((ids) => [...ids, truck.id]);
      setRerouting(false);
    }, 900);
  };
  const late = fleet.find((t) => t.status === "alert");
  const lateFixed = late ? rerouted.includes(late.id) : false;

  return (
    <StyleScope
      style={{ width: "100%" }}
      config={{
        theme: "dark",
        neutral: "slate",
        brand: "custom",
        brandSeed: BRAND,
        accent: "custom",
        accentSeed: BRAND,
        solid: "color",
        border: "rounded",
        pageBackground: "#0b1116",
        surfaceBackground: "#121a21",
      }}
    >
      <Column
        position="fixed"
        top="0"
        left="0"
        right="0"
        bottom="0"
        zIndex={10}
        overflow="hidden"
        background="page"
      >
        <MapView
          fill
          radius="none"
          border="transparent"
          controls={false}
          buildings="3d"
          defaultViewport={{ center: [19.0655, 47.5035], zoom: 14.1, pitch: 58, bearing: -18 }}
          labels={{ map: "Halden & Co fleet map" }}
        >
          <QuietSkyline />
          <Fleet selected={selected} onSelect={setSelected} statusOf={statusOf} />
        </MapView>

        {/* Top bar: brand, search, filters */}
        <Row
          position="absolute"
          top="16"
          left="16"
          right="16"
          gap="12"
          vertical="center"
          pointerEvents="none"
        >
          <Row
            {...glass}
            radius="full"
            paddingLeft="4"
            paddingRight="16"
            paddingY="4"
            gap="8"
            vertical="center"
            pointerEvents="auto"
          >
            <Row solid="brand-strong" radius="full" width={32} height={32} center>
              <Icon name="truck" size="xs" onSolid="brand-strong" />
            </Row>
            <Text textVariant="label-strong-m">Halden & Co</Text>
          </Row>
          <Row {...glass} radius="full" maxWidth="22rem" pointerEvents="auto" s={{ hide: true }}>
            <Input
              id="fleet-search"
              placeholder="Search trucks, drivers, routes"
              variant="ghost"
              size="s"
              prefix={<Icon name="search" size="xs" onBackground="neutral-weak" />}
            />
          </Row>
          <Row gap="8" pointerEvents="auto" m={{ hide: true }}>
            {(
              [
                ["all", `All ${fleet.length}`],
                ["onRoute", `On route ${count("onRoute")}`],
                ["loading", `Loading ${count("loading")}`],
                ["alert", `Delayed ${count("alert")}`],
              ] as const
            ).map(([value, label]) => (
              <Row key={value} {...glass} radius="full" shadow="m">
                <ToggleButton
                  rounded
                  size="s"
                  variant="ghost"
                  selected={filter === value}
                  label={label}
                  onClick={() => setFilter(value)}
                />
              </Row>
            ))}
          </Row>
          <Row flex={1} />
          <Row
            {...glass}
            radius="full"
            padding="4"
            gap="8"
            vertical="center"
            pointerEvents="auto"
            s={{ hide: true }}
          >
            <IconButton icon="bell" variant="ghost" size="m" aria-label="Alerts" />
            <Avatar size="m" value="HV" />
            <Column gap="2" paddingRight="12">
              <Text textVariant="label-strong-s">Helena V.</Text>
              <Text textVariant="label-default-xs" onBackground="neutral-weak">
                Dispatch lead
              </Text>
            </Column>
          </Row>
        </Row>

        {/* Icon rail */}
        <Column
          position="absolute"
          left="16"
          top="80"
          {...glass}
          radius="l"
          padding="4"
          s={{ hide: true }}
        >
          <Nav
            collapsed
            expandOnHover
            expandedWidth={192}
            rail
            density="compact"
            variant="subtle"
            gap="4"
          >
            <NavItem icon="grid" label="Overview" selected href="#" />
            <NavItem icon="map" label="Live map" href="#" />
            <NavItem icon="truck" label="Vehicles" href="#" badge={fleet.length} />
            <NavItem icon="people" label="Drivers" href="#" />
            <NavItem icon="calendar" label="Schedule" href="#" />
            <NavItem icon="barChart" label="Reports" href="#" />
            <NavItem icon="settings" label="Settings" href="#" />
          </Nav>
        </Column>

        {/* Right: fleet overview */}
        <Column
          position="absolute"
          top="80"
          right="16"
          bottom="16"
          width="24rem"
          gap="12"
          {...glass}
          radius="xl"
          padding="16"
          overflowY="auto"
          m={{ hide: true }}
        >
          <Row vertical="center" horizontal="between">
            <Text textVariant="heading-strong-m">Fleet today</Text>
            <IconButton icon="arrowUpRight" variant="secondary" size="s" aria-label="Open report" />
          </Row>
          <Grid columns="2" gap="8">
            <StatTile
              size="s"
              icon="checkCircle"
              label="Deliveries"
              value={<CountFx value={today.deliveries} effect="wheel" duration={1200} />}
              delta={{ label: "Ahead", direction: "up", tone: "success" }}
              chart={<Sparkline data={deliveries} variant="area" color="brand" height={28} />}
            />
            <StatTile
              size="s"
              icon="time"
              label="On time"
              value={
                <CountFx
                  value={today.onTime}
                  decimals={1}
                  duration={1200}
                  format={(v) => `${v.toFixed(1)}%`}
                />
              }
              delta={{ label: "0.4", direction: "up", tone: "success" }}
              chart={<Sparkline data={onTime} color="brand" height={28} showLast />}
            />
            <StatTile
              size="s"
              icon="bolt"
              label="Fuel, litres"
              value={<CountFx value={today.fuel} separator="," duration={1200} />}
              delta={{ label: "6%", direction: "down", tone: "success" }}
              chart={<Sparkline data={fuel} variant="bar" color="brand-alpha-medium" height={28} />}
            />
            <StatTile
              size="s"
              icon="hourglass"
              label="Idle, min"
              value={<CountFx value={today.idle} duration={1200} />}
              delta={{ label: "Falling", direction: "down", tone: "success" }}
              chart={<Sparkline data={idleMinutes} color="warning" height={28} />}
            />
          </Grid>
          <Row vertical="center" horizontal="between" paddingTop="4">
            <Text textVariant="label-strong-s" onBackground="neutral-weak">
              Vehicles
            </Text>
            <Text textVariant="label-default-xs" onBackground="neutral-weak">
              {shown.length} shown
            </Text>
          </Row>
          <Column gap="4">
            {shown.map((t) => {
              const status = STATUS[statusOf(t)];
              const active = t.id === selected;
              return (
                <Card
                  key={t.id}
                  onClick={() => setSelected(t.id)}
                  direction="row"
                  fillWidth
                  selected={active}
                  cursor="interactive"
                  gap="12"
                  vertical="center"
                  padding="8"
                  radius="l"
                  background={active ? "brand-alpha-weak" : "transparent"}
                  border={active ? "brand-alpha-medium" : "transparent"}
                >
                  <Avatar size="m" value={t.initials} />
                  <Column flex={1} minWidth={0} gap="2" horizontal="start">
                    <Text textVariant="label-strong-s">{t.plate}</Text>
                    <Text textVariant="label-default-xs" onBackground="neutral-weak" truncate>
                      {t.driver} · {t.to}
                    </Text>
                  </Column>
                  <Tag size="s" tone={status.tone} label={status.label} />
                </Card>
              );
            })}
          </Column>
          <Text textVariant="label-strong-s" onBackground="neutral-weak" marginTop="4">
            Alerts
          </Text>
          {lateFixed ? (
            <Row
              gap="12"
              padding="12"
              radius="l"
              background="success-alpha-weak"
              border="success-alpha-medium"
              vertical="center"
            >
              <Icon name="checkCircle" size="s" onBackground="success-medium" />
              <Column flex={1} gap="2">
                <Text textVariant="label-strong-s">HC-342 rerouted via Hungária krt.</Text>
                <Text textVariant="label-default-xs" onBackground="neutral-weak">
                  Now 6 min late · both stops kept
                </Text>
              </Column>
            </Row>
          ) : (
            <Row
              gap="12"
              padding="12"
              radius="l"
              background="danger-alpha-weak"
              border="danger-alpha-medium"
              vertical="center"
            >
              <Icon name="warning" size="s" onBackground="danger-medium" />
              <Column flex={1} gap="2">
                <Text textVariant="label-strong-s">HC-342 is 18 min late</Text>
                <Text textVariant="label-default-xs" onBackground="neutral-weak">
                  Roadworks on Rákóczi út · 2 stops affected
                </Text>
              </Column>
            </Row>
          )}
          <Row
            gap="12"
            padding="12"
            radius="l"
            background="warning-alpha-weak"
            border="warning-alpha-medium"
            vertical="center"
          >
            <Icon name="time" size="s" onBackground="warning-medium" />
            <Column flex={1} gap="2">
              <Text textVariant="label-strong-s">Bay 3 loading runs long</Text>
              <Text textVariant="label-default-xs" onBackground="neutral-weak">
                HC-410 leaves Deák tér at 13:05, 12 min later
              </Text>
            </Column>
          </Row>
        </Column>

        {/* Bottom left: the selected truck */}
        <Column
          position="absolute"
          left="16"
          bottom="16"
          width="26rem"
          gap="12"
          {...glass}
          radius="xl"
          padding="16"
          s={{ left: "16", right: "16", width: "auto" }}
        >
          <Row vertical="center" gap="12">
            <Column flex={1} gap="4">
              <Text textVariant="label-default-xs" onBackground="neutral-weak">
                {truck.plate} · {truck.cargo}
              </Text>
              <Text textVariant="heading-strong-s">
                {truck.from} → {truck.to}
              </Text>
            </Column>
            <Tag
              size="s"
              tone={STATUS[statusOf(truck)].tone}
              label={STATUS[statusOf(truck)].label}
            />
          </Row>
          <Row vertical="center" gap="12">
            <Avatar size="m" value={truck.initials} statusIndicator={{ tone: "success" }} />
            <Column flex={1} gap="2">
              <Text textVariant="label-default-xs" onBackground="neutral-weak">
                Driver
              </Text>
              <Text textVariant="label-strong-s">{truck.driver}</Text>
            </Column>
            <IconButton
              icon="phone"
              variant="secondary"
              size="m"
              aria-label={`Call ${truck.driver}`}
            />
            <IconButton
              icon="chat"
              variant="secondary"
              size="m"
              aria-label={`Message ${truck.driver}`}
            />
          </Row>
          <Column gap="8">
            <Row horizontal="between">
              <Text textVariant="label-default-xs" onBackground="neutral-weak">
                Stops {truck.stops[0]}/{truck.stops[1]}
              </Text>
              <Text textVariant="label-default-xs" onBackground="neutral-weak">
                ETA 14:20
              </Text>
            </Row>
            <ProgressBar
              value={(truck.stops[0] / truck.stops[1]) * 100}
              showLabel={false}
              size="s"
            />
          </Column>
          {truck.status === "alert" && !rerouted.includes(truck.id) && (
            <Button
              fillWidth
              size="m"
              prefixIcon="map"
              loading={rerouting}
              label="Reroute around roadworks"
              onClick={reroute}
            />
          )}
        </Column>
      </Column>
    </StyleScope>
  );
}
