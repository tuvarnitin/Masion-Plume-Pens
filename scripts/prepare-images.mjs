import sharp from 'sharp';
const U='/root/.claude/uploads/789a0aaf-c8d2-5bcd-84b5-a1476a57f75f';
const map = { burgundy:'772ac11d-image.jpg', black:'74d40e28-image.jpg', blue:'50844413-image.jpg', green:'e0237888-image.jpg', ivory:'2e457ddc-image.jpg', mocha:'e02f2293-image.jpg' };
for (const [k,f] of Object.entries(map)) {
  const out = `public/images/colorway-${k}.webp`;
  const info = await sharp(`${U}/${f}`).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 84 }).toFile(out);
  console.log(out, info.width, info.height, info.size);
}
