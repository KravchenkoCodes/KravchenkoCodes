// Name mark for the GitHub profile, in the andriykrav.com style:
// Inter 600 with tight tracking, orange dot, IBM Plex Mono label. Text is converted
// to outlines so it looks the same everywhere (GitHub images can't load web fonts).
// Usage: node gen-namemark.mjs <inter-600.woff> <plex-mono-500.woff> <outDir>
import fs from 'node:fs';
import path from 'node:path';
import opentype from 'opentype.js';

const [interFile, plexFile, outDir] = process.argv.slice(2);
const load = (p) => { const b = fs.readFileSync(p); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const inter = load(interFile), plex = load(plexFile);

// Lay out text glyph by glyph with kerning plus extra tracking (in em).
function textPath(font, text, x, y, size, trackEm) {
  const scale = size / font.unitsPerEm;
  const glyphs = font.stringToGlyphs(text);
  const p = new opentype.Path();
  let cx = x;
  glyphs.forEach((g, i) => {
    p.extend(g.getPath(cx, y, size));
    cx += g.advanceWidth * scale + trackEm * size;
    if (i < glyphs.length - 1) cx += font.getKerningValue(g, glyphs[i + 1]) * scale;
  });
  return { d: p.toPathData(2), end: cx - trackEm * size };
}

const PAD = 4;
const NAME = 64, LABEL = 15;
const name = textPath(inter, 'Andriy Kravchenko', PAD, PAD + NAME * 0.78, NAME, -0.03);
const dotR = NAME * 0.085;
const dotX = name.end + dotR + NAME * 0.06, dotY = PAD + NAME * 0.78 - dotR;
const label = textPath(plex, 'ENGINEERING · TRINITY COLLEGE DUBLIN', PAD + 2, PAD + NAME * 0.78 + 44, LABEL, 0.12);
const W = Math.ceil(Math.max(dotX + dotR, label.end) + PAD), H = Math.ceil(PAD + NAME * 0.78 + 44 + PAD + 4);

const themes = { dark: { name: '#f5f5f7', label: '#86868b' }, light: { name: '#000000', label: '#86868b' } };
for (const [t, c] of Object.entries(themes)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Andriy Kravchenko. Engineering, Trinity College Dublin.">
<path fill="${c.name}" d="${name.d}"/>
<circle cx="${dotX.toFixed(2)}" cy="${dotY.toFixed(2)}" r="${dotR.toFixed(2)}" fill="#ff4800"/>
<path fill="${c.label}" d="${label.d}"/>
</svg>
`;
  fs.writeFileSync(path.join(outDir, `name-${t}.svg`), svg);
}
console.log(`${W}x${H}`);
