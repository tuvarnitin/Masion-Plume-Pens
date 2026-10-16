import { Group, Object3D, Vector3 } from 'three';
import type { PartId } from '@/types/pen';
import { PART_IDS, PART_NODES } from './componentRegistry';

export interface PenRig {
  /** Receives the pen pose (position / Euler ZYX with roll first / scale). */
  root: Group;
  parts: Partial<Record<PartId, { node: Object3D; origin: Vector3 }>>;
  nodes: Map<string, Object3D>;
  /** The nib node — its tip is what touches the paper in the signature scene. */
  nib: Object3D | null;
}

/**
 * Resolve the explode targets by their real GLB node names and save every ORIGINAL local position once.
 * Positions are always computed as `origin + offset`, never accumulated, so reassembly is exact.
 */
export function buildRig(root: Group, sceneRoot: Object3D): PenRig {
  const parts: PenRig['parts'] = {};
  const nodes = new Map<string, Object3D>();
  sceneRoot.traverse((o) => o.name && nodes.set(o.name, o));
  PART_IDS.forEach((id) => {
    const node = nodes.get(PART_NODES[id]);
    if (node) parts[id] = { node, origin: node.position.clone() };
    else if (process.env.NODE_ENV !== 'production') console.warn(`[pen] node "${PART_NODES[id]}" not found — part "${id}" will not animate`);
  });
  return { root, parts, nodes, nib: nodes.get(PART_NODES.nib) ?? null };
}
