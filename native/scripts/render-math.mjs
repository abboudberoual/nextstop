// Turns every formula in the question bank into shapes the app can draw.
// Phones can't draw LaTeX, and doing it here keeps MathJax out of the app.
// Run `npm run math` after changing public/bank.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { mathjax } from 'mathjax-full/js/mathjax.js';
import { TeX } from 'mathjax-full/js/input/tex.js';
import { SVG } from 'mathjax-full/js/output/svg.js';
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js';
import { AllPackages } from 'mathjax-full/js/input/tex/AllPackages.js';
import { formulas } from '../src/tokens.js';

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const page = mathjax.document('', {
  InputJax: new TeX({ packages: AllPackages.filter(p => p !== 'noerrors' && p !== 'noundefined') }),
  OutputJax: new SVG({ fontCache: 'none' }),
});

const { questions } = JSON.parse(readFileSync(new URL('../../public/bank.json', import.meta.url)));
const glyphs = [];             // each letter's outline, stored once
const glyphIndex = new Map();
const round = n => Math.round(n * 1000) / 1000;

function glyph(d) {
  if (!glyphIndex.has(d)) { glyphIndex.set(d, glyphs.length); glyphs.push(d); }
  return glyphIndex.get(d);
}

// Walks MathJax's nested SVG and lists what to draw: [glyph, x, y, scaleX, scaleY] or [x, y, width, height].
function flatten(node, [x, y, sx, sy], out) {
  const get = name => Number(adaptor.getAttribute(node, name) || 0);
  for (const [, kind, args] of (adaptor.getAttribute(node, 'transform') || '').matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [a, b] = args.split(/[ ,]+/).map(Number);
    if (kind === 'translate') { x += a * sx; y += (b || 0) * sy; }
    else if (kind === 'scale') { sx *= a; sy *= b ?? a; }
    else throw new Error(`Unknown transform: ${kind}`);
  }
  const kind = adaptor.kind(node);
  if (kind === 'path') out.push([glyph(adaptor.getAttribute(node, 'd')), x, y, sx, sy].map(round));
  else if (kind === 'rect') {
    // MathJax draws upside down, so heights come out negative. Phones refuse those.
    const [w, h] = [get('width') * sx, get('height') * sy];
    out.push([x + get('x') * sx + Math.min(w, 0), y + get('y') * sy + Math.min(h, 0), Math.abs(w), Math.abs(h)].map(round));
  }
  else if (kind === 'svg' || kind === 'g') {
    // A nested <svg> stretches a bracket or root sign into its own box.
    if (kind === 'svg') [x, y, sx, sy] = nestedBox(node, [x, y, sx, sy]);
    for (const child of adaptor.childNodes(node)) flatten(child, [x, y, sx, sy], out);
  } else if (kind !== 'defs') throw new Error(`Can't draw <${kind}>`);
  return out;
}

function nestedBox(node, [x, y, sx, sy]) {
  const get = name => Number(adaptor.getAttribute(node, name) || 0);
  const [vx, vy, vw, vh] = adaptor.getAttribute(node, 'viewBox').split(' ').map(Number);
  const kx = get('width') / vw, ky = get('height') / vh;
  return [x + (get('x') - vx * kx) * sx, y + (get('y') - vy * ky) * sy, sx * kx, sy * ky];
}

const math = {};
for (const tex of [...new Set(questions.flatMap(formulas))].sort()) {
  const svg = adaptor.firstChild(page.convert(tex, { display: false }));
  const [, top, width, height] = adaptor.getAttribute(svg, 'viewBox').split(' ').map(Number);
  // Units are thousandths of the font size. "up" is the height above the text line.
  math[tex] = { up: -top, width, height, draw: adaptor.childNodes(svg).flatMap(n => flatten(n, [0, 0, 1, 1], [])) };
}

writeFileSync(new URL('../assets/math.json', import.meta.url), JSON.stringify({ glyphs, math }) + '\n');
console.log(`${Object.keys(math).length} formulas, ${glyphs.length} letter shapes`);
