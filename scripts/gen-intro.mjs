// Generates the animated terminal intro for the profile README.
// Usage: node scripts/gen-intro.mjs   (writes assets/intro-dark.svg and assets/intro-light.svg)
import fs from 'node:fs';

const W = 1200;
const FS = 22;            // font size
const CW = FS * 0.6;      // fixed character width (forced with textLength)
const LH = 36;            // line height
const X0 = 40;            // text left edge
const TOP = 96;           // first baseline
const PROMPT = 'andriy@tcd:~$ ';

const themes = {
  dark: {
    bg: '#0d1117', bar: '#161b22', border: '#30363d', text: '#e6edf3', dim: '#8b949e',
    prompt: '#3fb950', accent: '#7fd4ff', dots: ['#ff5f57', '#febc2e', '#28c840'],
  },
  light: {
    bg: '#ffffff', bar: '#f6f8fa', border: '#d0d7de', text: '#1f2328', dim: '#59636e',
    prompt: '#1a7f37', accent: '#0969da', dots: ['#ff5f57', '#febc2e', '#28c840'],
  },
};

// Script: typed command lines and instant output lines. `parts` lets one line mix styles.
const script = [
  { cmd: 'whoami' },
  { out: [{ t: 'Andriy Kravchenko', c: 'accent', b: true }] },
  { cmd: 'cat about.txt' },
  { out: [{ t: 'Engineering student at Trinity College Dublin.' }] },
  { out: [{ t: 'Chasing a feeling of ' }, { t: 'Fernweh', i: true, c: 'accent' }, { t: '.' }] },
  { cmd: 'cat now.txt' },
  { out: [{ t: 'An emergency brake for a driverless race car.' }] },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const f = (n) => Number(n.toFixed(2));

function build(name, c) {
  let t = 0.5;            // running clock, seconds
  let line = 0;
  const css = [];
  const body = [];
  let id = 0;

  for (const step of script) {
    const y = TOP + line * LH;
    const n = ++id;
    if (step.cmd) {
      const chars = step.cmd.length;
      const dur = Math.max(0.5, chars * 0.07);
      const start = t;
      const fullChars = PROMPT.length + chars;
      const cmdX = X0 + PROMPT.length * CW;
      css.push(`.s${n}{opacity:0;animation:show .01s linear ${f(start)}s forwards}`);
      css.push(`.k${n}{animation:type${n} ${f(dur)}s steps(${chars},end) ${f(start + 0.15)}s forwards}`);
      css.push(`@keyframes type${n}{to{transform:translateX(${f(chars * CW + 4)}px)}}`);
      body.push(
        `<g class="s${n}">` +
        `<text x="${X0}" y="${y}" textLength="${f(fullChars * CW)}" lengthAdjust="spacing" xml:space="preserve">` +
        `<tspan fill="${c.prompt}">${esc(PROMPT)}</tspan><tspan fill="${c.text}">${esc(step.cmd)}</tspan></text>` +
        `<rect class="k${n}" x="${f(cmdX - 1)}" y="${y - FS}" width="${f(chars * CW + 6)}" height="${FS + 10}" fill="${c.bg}"/>` +
        `</g>`
      );
      t = start + 0.15 + dur + 0.35;
    } else {
      const total = step.out.reduce((a, p) => a + p.t.length, 0);
      css.push(`.s${n}{opacity:0;animation:show .01s linear ${f(t)}s forwards}`);
      const spans = step.out.map((p) =>
        `<tspan fill="${c[p.c] || c.text}"${p.b ? ' font-weight="700"' : ''}${p.i ? ' font-style="italic"' : ''}>${esc(p.t)}</tspan>`
      ).join('');
      body.push(
        `<text class="s${n}" x="${X0}" y="${y}" textLength="${f(total * CW)}" lengthAdjust="spacing" xml:space="preserve">${spans}</text>`
      );
      t += 0.45;
    }
    line++;
  }

  // Final prompt with a blinking cursor.
  const yEnd = TOP + line * LH;
  const endN = ++id;
  css.push(`.s${endN}{opacity:0;animation:show .01s linear ${f(t)}s forwards}`);
  body.push(
    `<g class="s${endN}"><text x="${X0}" y="${yEnd}" textLength="${f(PROMPT.length * CW)}" lengthAdjust="spacing" xml:space="preserve" fill="${c.prompt}">${esc(PROMPT)}</text>` +
    `<rect class="cur" x="${f(X0 + PROMPT.length * CW + 2)}" y="${yEnd - FS + 3}" width="${f(CW * 0.9)}" height="${FS + 2}" fill="${c.accent}"/></g>`
  );

  const H = yEnd + 40;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">Andriy Kravchenko</title>
<desc id="d">Terminal animation. whoami: Andriy Kravchenko. about.txt: Engineering student at Trinity College Dublin, chasing a feeling of Fernweh. now.txt: An emergency brake for a driverless race car.</desc>
<style>
text{font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,'Courier New',monospace;font-size:${FS}px}
@keyframes show{to{opacity:1}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
.cur{animation:blink 1.1s steps(1,end) infinite}
${css.join('\n')}
@media (prefers-reduced-motion:reduce){*{animation:none!important}[class^="s"]{opacity:1!important}[class^="k"]{display:none}}
</style>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${c.bg}" stroke="${c.border}" stroke-width="2"/>
<path d="M1 13a12 12 0 0 1 12-12h${W - 26}a12 12 0 0 1 12 12v30H1z" fill="${c.bar}"/>
<path d="M1 43H${W - 1}" stroke="${c.border}" stroke-width="2"/>
${c.dots.map((d, i) => `<circle cx="${28 + i * 24}" cy="22" r="7" fill="${d}"/>`).join('\n')}
<text x="${W / 2}" y="28" text-anchor="middle" fill="${c.dim}" style="font-size:16px">andriy — zsh</text>
${body.join('\n')}
</svg>
`;
  fs.writeFileSync(new URL(`../assets/intro-${name}.svg`, import.meta.url), svg);
  console.log(name, `${W}x${H}`, `${f(t)}s`);
}

for (const [name, c] of Object.entries(themes)) build(name, c);
