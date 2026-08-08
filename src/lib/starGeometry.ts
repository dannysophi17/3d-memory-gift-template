import * as THREE from 'three';

let cachedStar: THREE.ExtrudeGeometry | null = null;

/**
 * Builds a classic 5-pointed star icon extruded into 3D with a bevel, so the
 * points catch the light and read as a solid game asset rather than an
 * abstract polyhedron.
 */
export function getStarGeometry(): THREE.ExtrudeGeometry {
  if (cachedStar) return cachedStar;

  const points = 5;
  const outer = 1;
  const inner = 0.44;

  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.11,
    bevelOffset: 0,
    bevelSegments: 2,
    curveSegments: 1,
  });

  geometry.center();
  geometry.computeVertexNormals();

  cachedStar = geometry;
  return geometry;
}
