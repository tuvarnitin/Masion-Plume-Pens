// Renders close-ups of the supplied GLB for the craftsmanship section.
//   1. npm run dev            (the /dev/capture route only exists in development)
//   2. node scripts/capture-craft.mjs
// Needs Playwright (not a project dependency): npm i -D playwright, or run from a folder that has it.
// Output: public/images/craft-<id>.webp — transparent render composited on a wine backdrop.
import { chromium } from 'playwright';
import sharp from 'sharp';

const BASE = process.env.BASE ?? 'http://localhost:3100';
const CHROME = process.env.CHROME; // optional executablePath
const IDS = ['lacquer', 'band', 'clip', 'nib', 'feed', 'converter'];
const W = 1800, H = 1350;

const backdrop = (id) => {
  // warm wine backdrop with a soft pool of light; the crop changes the light's position a little so the six read as a set
  const pos = { lacquer: '38% 42%', band: '62% 40%', clip: '52% 36%', nib: '58% 44%', feed: '56% 50%', converter: '44% 46%' }[id];
  const [cx, cy] = pos.split(' ').map((v) => parseFloat(v));
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <radialGradient id="g" cx="${cx}%" cy="${cy}%" r="75%">
        <stop offset="0" stop-color="#7b3346"/><stop offset="0.55" stop-color="#3d1423"/><stop offset="1" stop-color="#220a14"/>
      </radialGradient>
      <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 0.92  0 0 0 0 0.85  0 0 0 0.05 0"/></filter>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" filter="url(#n)"/>
  </svg>`);
};

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'],
});
const page = await browser.newPage({ viewport: { width: W / 2, height: H / 2 }, deviceScaleFactor: 2 });
for (const id of IDS) {
  await page.goto(`${BASE}/dev/capture?id=${id}`, { waitUntil: 'load' });
  await page.waitForSelector('[data-ready="true"]', { timeout: 60000 });
  await page.waitForTimeout(1500); // let the frame loop settle
  const png = await page.screenshot({ omitBackground: true });
  const out = `public/images/craft-${id}.webp`;
  const fg = await sharp(png).resize(W, H, { fit: 'fill' }).toBuffer();
  const merged = await sharp(backdrop(id)).composite([{ input: fg }]).png().toBuffer();
  await sharp(merged).resize({ width: 1500 }).webp({ quality: 86 }).toFile(out);
  console.log('wrote', out);
}
await browser.close();
