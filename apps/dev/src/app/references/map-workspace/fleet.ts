import type { LngLat } from "@once-ui-system/core/map";

export type TruckStatus = "onRoute" | "loading" | "idle" | "alert";

export interface Truck {
  id: string;
  plate: string;
  driver: string;
  initials: string;
  status: TruckStatus;
  from: string;
  to: string;
  cargo: string;
  stops: [done: number, total: number];
  /** The route, start to end, along Budapest's boulevards. */
  path: LngLat[];
  /** How far along the route the truck starts, 0 to 1. */
  start: number;
  /** Seconds the demo takes to drive the whole route. */
  lap: number;
}

/** Halden & Co, a demo brand: a city freight fleet in Budapest. */
export const fleet: Truck[] = [
  {
    id: "hc-214",
    plate: "HC-214",
    driver: "Marta Silva",
    initials: "MS",
    status: "onRoute",
    from: "Csepel depot",
    to: "Hősök tere",
    cargo: "Chilled goods · 14 pallets",
    stops: [3, 5],
    path: [
      [19.0545, 47.4985],
      [19.0603, 47.5038],
      [19.0658, 47.5072],
      [19.0712, 47.5106],
      [19.0778, 47.5148],
    ],
    start: 0.35,
    lap: 70,
  },
  {
    id: "hc-187",
    plate: "HC-187",
    driver: "Bence Kovács",
    initials: "BK",
    status: "onRoute",
    from: "Nyugati",
    to: "Újpest hub",
    cargo: "Retail · 22 pallets",
    stops: [1, 4],
    path: [
      [19.0563, 47.5105],
      [19.0598, 47.5185],
      [19.0632, 47.5265],
      [19.0668, 47.5345],
      [19.07, 47.542],
    ],
    start: 0.2,
    lap: 80,
  },
  {
    id: "hc-342",
    plate: "HC-342",
    driver: "Lena Fischer",
    initials: "LF",
    status: "alert",
    from: "Astoria",
    to: "Keleti",
    cargo: "Parcels · 310 pieces",
    stops: [2, 6],
    path: [
      [19.0588, 47.4936],
      [19.0662, 47.4958],
      [19.0742, 47.498],
      [19.0822, 47.5003],
    ],
    start: 0.55,
    lap: 60,
  },
  {
    id: "hc-095",
    plate: "HC-095",
    driver: "Noah Berg",
    initials: "NB",
    status: "onRoute",
    from: "Kálvin tér",
    to: "Népliget",
    cargo: "Building supplies · 9 t",
    stops: [4, 5],
    path: [
      [19.061, 47.4895],
      [19.0715, 47.4855],
      [19.0835, 47.4808],
      [19.095, 47.476],
    ],
    start: 0.1,
    lap: 75,
  },
  {
    id: "hc-410",
    plate: "HC-410",
    driver: "Ivo Petrov",
    initials: "IP",
    status: "loading",
    from: "Deák tér",
    to: "Deák tér",
    cargo: "Loading · bay 3",
    stops: [0, 3],
    path: [[19.0548, 47.4977]],
    start: 0,
    lap: 0,
  },
];

const RAD = Math.PI / 180;

function metres([lng1, lat1]: LngLat, [lng2, lat2]: LngLat): number {
  const x = (lng2 - lng1) * Math.cos(((lat1 + lat2) / 2) * RAD);
  const y = lat2 - lat1;
  return Math.hypot(x, y) * 111320;
}

/** Bearing from a to b in degrees clockwise from north. */
function bearing([lng1, lat1]: LngLat, [lng2, lat2]: LngLat): number {
  const x = (lng2 - lng1) * Math.cos(((lat1 + lat2) / 2) * RAD);
  return (Math.atan2(x, lat2 - lat1) / RAD + 360) % 360;
}

/** Where a truck is at a fraction of its route, and which way it faces. */
export function along(path: readonly LngLat[], progress: number): { position: LngLat; heading: number } {
  if (path.length < 2) return { position: path[0], heading: 30 };
  const lengths = path.slice(1).map((point, i) => metres(path[i], point));
  let left = Math.min(Math.max(progress, 0), 1) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) {
      const t = lengths[i] === 0 ? 0 : Math.min(left / lengths[i], 1);
      const [a, b] = [path[i], path[i + 1]];
      return {
        position: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
        heading: bearing(a, b),
      };
    }
    left -= lengths[i];
  }
  return { position: path[path.length - 1], heading: 0 };
}
