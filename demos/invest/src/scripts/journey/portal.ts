/**
 * The portal on the dunes: five square frames of glass, one behind another, each smaller and turned
 * a little further. The camera flies through them. The contact screen's particles take its shape too.
 */
import { ExtrudeGeometry, Mesh, Path, Shape } from 'three';

const FRAMES = 5;
const CENTRE_Y = 3.1;

function square<T extends Path>(path: T, r: number): T {
  path.moveTo(-r, -r).lineTo(r, -r).lineTo(r, r).lineTo(-r, r).closePath();
  return path;
}

/** The frames, front to back. */
export function portal(): Mesh[] {
  return Array.from({ length: FRAMES }, (_, i) => {
    const r = 3.05 - i * 0.42;
    const shape = square(new Shape(), r);
    shape.holes.push(square(new Path(), r - 0.34));
    const mesh = new Mesh(new ExtrudeGeometry(shape, { depth: 0.26, bevelEnabled: false }));
    mesh.position.set(0, CENTRE_Y, 0.9 - i * 0.75);
    mesh.rotation.z = (i * 11 * Math.PI) / 180;
    return mesh;
  });
}
