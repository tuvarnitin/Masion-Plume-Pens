// Compresses the supplied GLB: dedupe, weld, Draco geometry, WebP textures.
// Node names, hierarchy, materials and transforms are preserved (the app reads them by name).
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, weld, prune, draco, textureCompress } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';
import fs from 'node:fs';

const [src, dst] = [process.argv[2] ?? 'source/MaisonPlume_ArtisanFountainPen.source.glb', process.argv[3] ?? 'public/models/maison-plume-pen.glb'];
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.encoder': await draco3d.createEncoderModule(),
  'draco3d.decoder': await draco3d.createDecoderModule(),
});
const doc = await io.read(src);
await doc.transform(
  dedup(),
  weld(),
  prune(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 92 }),
  draco({ method: 'edgebreaker', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }),
);
await io.write(dst, doc);
const a = fs.statSync(src).size, b = fs.statSync(dst).size;
console.log(`${(a / 1e6).toFixed(2)} MB -> ${(b / 1e6).toFixed(2)} MB`);
