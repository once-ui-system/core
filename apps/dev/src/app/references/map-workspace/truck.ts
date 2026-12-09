import * as THREE from "three";

/**
 * A low-poly box truck built in code, about 12 m long, front on +Z and up on
 * +Y as glTF has it, so MapModel can place it like any model file. The cab
 * takes the brand colour; the box stays a pale grey that reads in both themes.
 */
export function buildTruck(cabColor: string, boxColor = "#e8ecef"): THREE.Group {
  const truck = new THREE.Group();
  const paint = (color: string, roughness = 0.55, metalness = 0.1) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const cabPaint = paint(cabColor, 0.4, 0.2);
  const boxPaint = paint(boxColor, 0.7, 0);
  const dark = paint("#1b1f24", 0.8, 0);
  const glass = paint("#9fd3e6", 0.15, 0.6);

  const box = (w: number, h: number, l: number, material: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), material);
    mesh.position.set(x, y, z);
    truck.add(mesh);
    return mesh;
  };

  // Chassis, cargo box, cab and windscreen.
  box(2.3, 0.35, 11.4, dark, 0, 0.75, 0);
  box(2.55, 3.1, 8.4, boxPaint, 0, 2.5, -1.4);
  box(2.45, 2.5, 2.4, cabPaint, 0, 2.15, 4.25);
  box(2.2, 0.9, 0.05, glass, 0, 2.85, 5.46);
  // A roof fairing that steps the cab up to the box.
  const fairing = box(2.45, 0.5, 1.4, cabPaint, 0, 3.6, 3.75);
  fairing.rotation.x = -0.25;

  // Wheels: one front axle, two at the back.
  const wheel = new THREE.CylinderGeometry(0.55, 0.55, 0.4, 16);
  wheel.rotateZ(Math.PI / 2);
  for (const z of [4.1, -3.3, -4.6]) {
    for (const x of [-1.2, 1.2]) {
      const mesh = new THREE.Mesh(wheel, dark);
      mesh.position.set(x, 0.55, z);
      truck.add(mesh);
    }
  }
  return truck;
}
