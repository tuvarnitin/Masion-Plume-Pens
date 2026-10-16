import type { PartId } from '@/types/pen';

/** Real node names in the supplied GLB (verified with lib/pen/assetInspection.ts + scripts/extract-model-dims.mjs). */
export const PART_NODES: Record<PartId, string> = {
  cap: 'Cap',
  finial: 'CapFinial',
  band: 'CapBand',
  clip: 'PocketClip',
  grip: 'GripSection',
  ring: 'GripJointRing',
  nib: 'Nib',
  feed: 'Feed',
  barrel: 'Barrel',
  converter: 'InkConverter',
  piston: 'ConverterPiston',
};

/** Scene-graph parent of each part inside the GLB. Explode offsets are world-aligned, so the parent chain is subtracted. */
export const PART_PARENT: Record<PartId, PartId | null> = {
  cap: null,
  finial: 'cap',
  band: 'cap',
  clip: 'cap',
  grip: null,
  ring: 'grip',
  nib: 'grip',
  feed: 'grip',
  barrel: null,
  converter: 'grip',
  piston: 'converter',
};

export const PART_IDS = Object.keys(PART_NODES) as PartId[];

/** Parents always precede children so offsets can be resolved in a single pass. */
export const PART_ORDER: PartId[] = ['cap', 'finial', 'band', 'clip', 'grip', 'ring', 'nib', 'feed', 'converter', 'piston', 'barrel'];

export const MODEL_URL = '/models/maison-plume-pen.glb';
export const DRACO_PATH = '/draco/';
