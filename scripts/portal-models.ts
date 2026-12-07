// Copia nella build di un portale solo i modelli che i livelli usano davvero, alleggeriti:
// via animazioni, scheletri e attributi che il gioco non legge (loadModel tiene solo posizione,
// normale e colore), poi compressi con meshopt (il gioco li decomprime con MeshoptDecoder di three).
// La geometria resta identica, quindi il gioco si vede uguale.
// Uso: npx vite-node scripts/portal-models.ts -- dist-crazygames
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression } from '@gltf-transform/extensions';
import { prune, dedup, reorder } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import { Board } from '../src/core/board';
import { LEVELS } from '../src/levels';
import { modelsFor } from '../src/render/scene';

const outDir = process.argv.filter((a) => a !== '--').at(-1)!;
if (!outDir || !outDir.startsWith('dist-')) throw new Error('indica la cartella della build, es. dist-poki');

const used = new Set<string>();
for (const l of LEVELS) for (const id of modelsFor(new Board(l))) used.add(id);

await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions([EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const dest = join(outDir, 'models');
mkdirSync(dest, { recursive: true });
let before = 0;
let after = 0;
for (const id of [...used].sort()) {
  const src = `public/models/${id}.glb`;
  const doc = await io.read(src);
  const root = doc.getRoot();
  for (const a of root.listAnimations()) a.dispose();
  for (const node of root.listNodes()) node.setSkin(null);
  for (const s of root.listSkins()) s.dispose();
  for (const mesh of root.listMeshes())
    for (const prim of mesh.listPrimitives())
      for (const sem of prim.listSemantics()) if (!['POSITION', 'NORMAL', 'COLOR_0'].includes(sem)) prim.setAttribute(sem, null);
  await doc.transform(dedup(), prune(), reorder({ encoder: MeshoptEncoder }));
  // Compressione meshopt senza quantizzare: il decoder restituisce gli stessi float di prima.
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  const out = join(dest, `${id}.glb`);
  await io.write(out, doc);
  before += statSync(src).size;
  after += statSync(out).size;
}
console.log(`${used.size} modelli in ${dest}: ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB`);
