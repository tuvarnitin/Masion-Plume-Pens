import type { Object3D } from 'three';
import { Mesh } from 'three';
import { PART_IDS, PART_NODES } from './componentRegistry';
import type { PartId } from '@/types/pen';

export interface ModelInventory {
  /** Every named node, with its parent and local origin in millimetres. */
  nodes: { name: string; parent: string | null; originMm: [number, number, number]; meshes: number }[];
  missing: PartId[];
  materials: string[];
}

/**
 * Inspect the loaded GLB instead of assuming a structure. Used at load time to validate that every part the
 * disassembly relies on really exists as separate geometry (missing parts are skipped, never fabricated).
 */
export function inspectModel(root: Object3D): ModelInventory {
  const nodes: ModelInventory['nodes'] = [];
  const materials = new Set<string>();
  root.traverse((o) => {
    let meshes = 0;
    if ((o as Mesh).isMesh) {
      meshes = 1;
      const m = (o as Mesh).material;
      (Array.isArray(m) ? m : [m]).forEach((mm) => mm?.name && materials.add(mm.name));
    }
    nodes.push({
      name: o.name,
      parent: o.parent && o.parent !== root.parent ? o.parent.name : null,
      originMm: [o.position.x * 1000, o.position.y * 1000, o.position.z * 1000].map((v) => Math.round(v * 100) / 100) as [number, number, number],
      meshes,
    });
  });
  const missing = PART_IDS.filter((id) => !root.getObjectByName(PART_NODES[id]));
  return { nodes, missing, materials: [...materials] };
}
