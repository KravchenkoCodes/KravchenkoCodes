// Draws the profile header as an animated engineering drawing (dark + light).
// The title block shows the view count from stats/repo-views.json, so the daily
// Action re-runs this after counting views.
// Usage: node scripts/gen-header.mjs
import fs from 'node:fs';

const W = 1200, H = 400;
const f = (n) => Number(n.toFixed(2));
const views = (() => {
  try { return JSON.parse(fs.readFileSync(new URL('../stats/repo-views.json', import.meta.url))).message; }
  catch { return '0'; }
})();

const themes = {
  dark: { bg1: '#11407a', bg2: '#0a2a52', grid: 'rgba(230,240,255,0.06)', grid2: 'rgba(230,240,255,0.12)',
          ink: '#e6f0ff', dim: 'rgba(230,240,255,0.55)', faint: 'rgba(230,240,255,0.3)', accent: '#7fd4ff' },
  light: { bg1: '#f7f9fc', bg2: '#eef3f9', grid: 'rgba(17,64,122,0.05)', grid2: 'rgba(17,64,122,0.10)',
           ink: '#11407a', dim: 'rgba(17,64,122,0.6)', faint: 'rgba(17,64,122,0.3)', accent: '#0969da' },
};

// Brake disc, front view.
const C = { x: 215, y: 195 }, R = 130;
const polar = (r, deg) => [f(C.x + r * Math.cos((deg * Math.PI) / 180)), f(C.y + r * Math.sin((deg * Math.PI) / 180))];

// Annular sector (caliper body) between radii r1 < r2, angles a1 -> a2 (degrees).
function sector(r1, r2, a1, a2) {
  const [x1, y1] = polar(r2, a1), [x2, y2] = polar(r2, a2), [x3, y3] = polar(r1, a2), [x4, y4] = polar(r1, a1);
  return `M${x1},${y1} A${r2},${r2} 0 0 1 ${x2},${y2} L${x3},${y3} A${r1},${r1} 0 0 0 ${x4},${y4} Z`;
}

function build(name, c) {
  let d = 0; // animation delay helper
  const draw = (el, delay, dur = 0.9) => el.replace('/>', ` pathLength="1" class="d" style="animation-delay:${delay}s;animation-duration:${dur}s"/>`);
  const fade = (delay) => `class="f" style="animation-delay:${delay}s"`;

  const holes = [];
  for (let i = 0; i < 18; i++) {
    const [ax, ay] = polar(96, i * 20), [bx, by] = polar(114, i * 20 + 10);
    holes.push(`<circle cx="${ax}" cy="${ay}" r="4"/>`, `<circle cx="${bx}" cy="${by}" r="4"/>`);
  }
  const bolts = [0, 72, 144, 216, 288].map((a) => { const [x, y] = polar(40, a - 90); return `<circle cx="${x}" cy="${y}" r="7"/>`; });

  // Title block: 2 rows x 3 cols, bottom right.
  const tb = { x: 690, y: 290, w: [200, 190, 96], h: 42 };
  const cells = [
    ['DRAWN BY', 'A. KRAVCHENKO'], ['TEAM', 'FORMULA TRINITY'], ['SHEET', '1 OF 1'],
    ['PROJECT', 'EMERGENCY BRAKE'], ['STATUS', 'IN DESIGN'], ['VIEWS', views],
  ];
  const tbW = tb.w.reduce((a, b) => a + b, 0);
  const tbText = cells.map(([k, v], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = tb.x + tb.w.slice(0, col).reduce((a, b) => a + b, 0) + 10;
    const y = tb.y + row * tb.h;
    return `<text x="${x}" y="${y + 14}" class="lbl">${k}</text><text x="${x}" y="${y + 34}" class="val">${v}</text>`;
  }).join('');
  let cx = tb.x;
  const tbLines = [
    `<rect x="${tb.x}" y="${tb.y}" width="${tbW}" height="${tb.h * 2}"/>`,
    `<path d="M${tb.x} ${tb.y + tb.h}H${tb.x + tbW}"/>`,
    ...tb.w.slice(0, -1).map((w) => { cx += w; return `<path d="M${cx} ${tb.y}V${tb.y + tb.h * 2}"/>`; }),
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">Andriy Kravchenko</title>
<desc id="d">Engineering drawing of a brake disc and caliper. Andriy Kravchenko, engineering student at Trinity College Dublin, chasing a feeling of Fernweh. Title block: Formula Trinity, emergency brake, in design, ${views} repo views.</desc>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.bg1}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient>
  <pattern id="g1" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="${c.grid}"/></pattern>
  <pattern id="g2" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="url(#g1)"/><path d="M50 0H0V50" fill="none" stroke="${c.grid2}"/></pattern>
  <marker id="ar" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" fill="${c.dim}"/></marker>
</defs>
<style>
  text{font-family:'Segoe UI','Helvetica Neue',Arial,sans-serif;fill:${c.ink}}
  .mono,.lbl,.val,.dimt{font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace}
  .lbl{font-size:10px;fill:${c.dim};letter-spacing:1px}
  .val{font-size:15px;letter-spacing:.5px}
  .dimt{font-size:14px;fill:${c.dim}}
  .ln{fill:none;stroke:${c.ink};stroke-width:2;stroke-linejoin:round}
  .th{fill:none;stroke:${c.faint};stroke-width:1}
  .cl{fill:none;stroke:${c.faint};stroke-width:1;stroke-dasharray:18 4 3 4}
  .d{stroke-dasharray:1;stroke-dashoffset:1;animation:draw .9s ease-in-out forwards}
  .f{opacity:0;animation:fade .6s ease forwards}
  .spin{transform-origin:${C.x}px ${C.y}px;animation:spin 40s linear infinite}
  @keyframes draw{to{stroke-dashoffset:0}}
  @keyframes fade{to{opacity:1}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}.d{stroke-dashoffset:0}.f{opacity:1}}
</style>
<rect width="${W}" height="${H}" rx="10" fill="url(#bg)"/>
<rect width="${W}" height="${H}" rx="10" fill="url(#g2)"/>
<g class="ln">${draw(`<rect x="14" y="14" width="${W - 28}" height="${H - 28}"/>`, 0, 1.2)}</g>

<g ${fade(0.3)}>
  <path class="cl" d="M${C.x - R - 30} ${C.y}H${C.x + R + 30}"/>
  <path class="cl" d="M${C.x} ${C.y - R - 30}V${C.y + R + 30}"/>
</g>
<g class="ln">
  ${draw(`<circle cx="${C.x}" cy="${C.y}" r="${R}"/>`, 0.4, 1.1)}
  ${draw(`<circle cx="${C.x}" cy="${C.y}" r="78"/>`, 0.7)}
  ${draw(`<circle cx="${C.x}" cy="${C.y}" r="58"/>`, 0.9)}
  ${draw(`<circle cx="${C.x}" cy="${C.y}" r="22"/>`, 1.1, 0.6)}
</g>
<g class="spin"><g class="ln f" style="animation-delay:1.4s;stroke-width:1.5">${holes.join('')}${bolts.join('')}</g></g>
<g class="ln" style="stroke:${c.accent}">
  ${draw(`<path fill="url(#bg)" d="${sector(70, 146, -62, -14)}"/>`, 1.6, 1)}
  ${draw(`<path d="${sector(86, 130, -56, -20)}"/>`, 1.9, 0.8)}
</g>

<g ${fade(2.3)}>
  <path class="th" d="M${C.x - R} ${C.y + 6}V${C.y + R + 52}M${C.x + R} ${C.y + 6}V${C.y + R + 52}"/>
  <path class="th" style="stroke:${c.dim}" d="M${C.x - R + 2} ${C.y + R + 44}H${C.x + R - 2}" marker-start="url(#ar)" marker-end="url(#ar)"/>
  <text x="${C.x}" y="${C.y + R + 38}" text-anchor="middle" class="dimt">Ø260</text>
  <path class="th" style="stroke:${c.dim}" d="M${polar(140, -38).join(' ')}L410 44H520"/>
  <text x="416" y="38" class="dimt">EBS CALIPER ASSY</text>
</g>

<g ${fade(1.0)}><text x="440" y="150" style="font-size:54px;font-weight:700;letter-spacing:3px">ANDRIY KRAVCHENKO</text></g>
<g ${fade(1.5)}><text x="442" y="190" class="mono" style="font-size:17px;letter-spacing:2px;fill:${c.dim}">ENGINEERING STUDENT · TRINITY COLLEGE DUBLIN</text></g>
<g ${fade(2.0)}><text x="442" y="236" style="font-size:24px">Chasing a feeling of <tspan style="font-style:italic;fill:${c.accent}">Fernweh</tspan>.</text></g>

<g class="ln" style="stroke-width:1.5">${tbLines.map((l, i) => draw(l, 2.5 + i * 0.1, 0.6)).join('')}</g>
<g ${fade(3.0)}>${tbText}</g>
</svg>
`;
  fs.writeFileSync(new URL(`../assets/header-${name}.svg`, import.meta.url), svg);
  console.log(`header-${name}.svg`);
}

fs.mkdirSync(new URL('../assets/', import.meta.url), { recursive: true });
for (const [name, c] of Object.entries(themes)) build(name, c);
