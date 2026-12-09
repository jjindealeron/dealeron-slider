// Builds the card-styles half of dist/do-slider.css and its .min twin,
// and appends it to both.
//
// The engine styles no cards on purpose (dos-* is mechanism, cargo-* is content),
// so without this every slider had to paste its own card CSS — 810 B gzip per
// model bar, in the page HTML, repeated per slider and cached by nothing. With
// the card styles in the linked stylesheet a slider becomes a markup paste:
//
//   <div class="dos cargo-tile dos-xs-2 dos-sm-3 dos-md-4 dos-lg-5" data-dos> …
//
// and a preset nobody should edit — a Chevrolet model bar — can ship as HTML
// with no style block at all, which is the point of a replacement code.
//
// It is generated from the SAME LOOKS object demo/assets/looks.js gives the
// builder, never hand-written. That is the whole point: a hand-kept copy of
// seven card looks would drift from the builder within a week, and the drift
// would only show up on a dealer's page. Same source, same scoping rule the
// builder uses, so the file cannot disagree with the preview.
//
// Run from `npm run build`.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { transform } from 'esbuild';

const noop = () => {};
const sandbox = {};
sandbox.document = {
  getElementById: () => null,
  querySelectorAll: () => [],
  querySelector: () => null,
  createElement: () => ({ style: {}, setAttribute: noop, append: noop }),
  addEventListener: noop,
};
sandbox.addEventListener = noop;
sandbox.getComputedStyle = () => ({ getPropertyValue: () => '', fontSize: '16px' });
sandbox.location = { hash: '' };
sandbox.history = { replaceState: noop };
for (const f of ['looks.js', 'brands.js']) {
  new Function('globalThis', 'document', 'window', readFileSync(`demo/assets/${f}`, 'utf8')).call(sandbox, sandbox, sandbox.document, sandbox);
}
const { LOOKS } = sandbox.CARGO;

// The tiers. xs / sm / md / lg are the platform's Bootstrap 3 grid (0 / 768 /
// 992 / 1200) and are a frozen part of the markup contract, so they keep their
// names and their numbers. Bootstrap 5, which the platform is moving to, has
// the same three numbers under DIFFERENT letters (its sm is 576, md 768, lg
// 992, xl 1200) plus two tiers we lacked: 576 and 1400. Those two are named by
// their width (dos-576-N, dos-1400-N) on purpose - `sm` already means 768 here,
// and a second alphabet on the same element would make every class a guess
// about which grid it came from (2026-09-15, Steven: match Bootstrap 5).
// .98 because max-width:767px and min-width:768px leave a dead zone at any
// fractional viewport width — the same reason Bootstrap 4 and 5 use it.
// 1800 is in neither grid: a wide-screen rung (2026-12-09, Sarah: Alfa Romeo's
// own bar breaks at 1800), named by width for the same reason, never `xl`,
// which is 1200 in Bootstrap 5.
const TIERS = [
  ['xs', null],
  ['576', 576],
  ['sm', 768],
  ['md', 992],
  ['lg', 1200],
  ['1400', 1400],
  ['1800', 1800],
];
const MAX_COLS = 8;

// The builder's own scoping rule, applied with the look's class as the root.
// %wrap% never appears in a LOOK (only structural patterns wrap themselves), so
// a look that grows one would show up here as an unscoped selector rather than
// silently shipping broken CSS.
const scope = (css, sel) =>
  css.replace(/(^|[{}\n,]\s*)(%root%|%wrap%|\.cargo[\w-]*)/g, (_, pre, tok) => {
    if (tok === '%root%') return `${pre}${sel}`;
    if (tok === '%wrap%') throw new Error(`${sel}: a card look must not use %wrap% — that is for structural patterns, which stay in the snippet`);
    return `${pre}${sel} ${tok}`;
  });

// Drop the look's own class to zero specificity wherever it is a PARENT, so a
// designer's own rule beats the card style whichever order the two sheets land
// in. Measured before this existed: `.cargo-tile .cargo-name` and a designer's
// `.my-slider .cargo-name` are both (0,2,0), so the tie broke on source order -
// with the shared sheet first the designer's colour won, with their CSS first
// it was silently ignored. Where the platform emits Style Only relative to a
// head <link> is undocumented, so that was a coin toss.
//
// Never where the class is the WHOLE selector. That rule carries the look's
// custom properties, and at (0,0,0) the engine's own `.dos` block outranks it:
// measured, the tall tile's --dos-arrow-bg reverted from rgba(255,255,255,0.14)
// to the engine's rgba(0,0,0,0.55) and put a dark arrow on its dark strip.
const weaken = (css, sel) => css.replace(new RegExp(`(^|[{}\\n,]\\s*)${sel.replace('.', '\\.')}(?=\\s+[^{\\s])`, 'g'), (_, pre) => `${pre}:where(${sel})`);

const out = [
  '/*! DealerOn Slider — card styles. Generated from demo/assets/looks.js by',
  '   scripts/build-cards.mjs and appended to the engine stylesheet — do not',
  '   edit by hand, the next build overwrites everything below this line. */',
  '',
  '/* ---- columns ---------------------------------------------------------',
  '   Per-breakpoint so a ladder is a set of classes rather than one class per',
  '   combination: dos-xs-2 dos-sm-3 dos-md-4 dos-lg-5. Slides-per-view stays a CSS',
  "   decision, which is the engine's rule — these only set the property. */",
];

for (const [name, bp] of TIERS) {
  const rules = Array.from({ length: MAX_COLS }, (_, i) => `.dos-${name}-${i + 1} { --dos-per-view: ${i + 1}; }`);
  out.push(bp ? `@media (min-width: ${bp}px) {\n${rules.map((r) => '  ' + r).join('\n')}\n}` : rules.join('\n'));
}

// Keyboard focus on the card links: every look's card is one link
// (.cargo-card), the models and service patterns have their own
// (.cargo-model, .cargo-svc), and the tile can draw a second link under its
// card (.cargo-link, BMW's "Pre-Owned"). They had no ring of their own, only the
// browser's, and the platform takes that away. Its shared extend.css forces a
// link's ring 1px OUTSIDE it (`a:focus-visible { outline-offset: 1px
// !important }`), where the track's overflow clips all but a sliver, and
// template 740's layout.css then removes it from every link
// (`a:focus { outline: 0 none !important }`; maseratidemo1, 2026-11-06). Both
// are !important at (0,1,1), so only an !important rule that weighs more can
// take the platform's ring off; that is the one !important here, so a second,
// clipped ring never shows beside ours on another DealerOn site.
//
// Ours is a 2px --dos-focus border on a layer over the whole card, inside it so
// the scroll container cannot clip it. Not an outline: until 2026-11-06 it was
// one (2px, offset -2px), and Chrome paints a positioned child over its
// parent's outline, so every picture box with a badge slot (.cargo-media is
// position: relative) hid it. Measured on the catalogue pages, focused: 29% of
// Porsche's ring showed, 34% of INFINITI's photo bar's, 73-74% on the vehicle
// card and the models pattern. The ::after comes last in the card, so it paints
// over all of them. The tile and wordmark looks keep 6px under their name for
// it (looks.js); their names sat on the card's bottom edge, in the ring. A site
// still recolours it through --dos-focus; the platform's buttons keep their own
// rings.
out.push(
  '',
  '/* ---- keyboard focus on a card link ---- */',
  '.dos-slide :is(.cargo-card, .cargo-model, .cargo-svc, .cargo-link):focus-visible {\n  position: relative;\n  outline: 0 !important;\n}',
  '.dos-slide :is(.cargo-card, .cargo-model, .cargo-svc, .cargo-link):focus-visible::after {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  content: "";\n  border: 2px solid var(--dos-focus);\n  border-radius: inherit;\n}',
);

for (const [id, look] of Object.entries(LOOKS)) {
  const sel = `.cargo-${id}`;
  const decls = Object.entries(look.settings)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  out.push(
    '',
    `/* ---- ${look.label} ---- */`,
    // The same font-size the builder puts on the carousel root: everything in
    // the card is sized in em from it, so it has to be here too or a pasted
    // card inherits <html> and Bootstrap 3's 10px root shrinks it to 62.5%.
    `${sel} {\n${decls}\n  font-size: var(--cargo-font, 1em);\n}`,
    weaken(scope(look.css, sel), sel),
  );
}

const css = out.join('\n') + '\n';

// A look that still carries a generator token would ship broken CSS. Checked
// before anything is written, so a bad build leaves the old file in place.
const stray = css.match(/%root%|%wrap%/g);
if (stray) {
  console.error(`build-cards: ${stray.length} unscoped generator token(s) left in the output`);
  process.exit(1);
}

// Two copies, like the engine: the readable one is for anyone opening the
// file to see what a look does, the minified one is what a dealer site links.
const pretty = (await transform(css, { loader: 'css' })).code;
const min = (await transform(css, { loader: 'css', minify: true })).code;

// APPENDED to the engine stylesheet rather than shipped beside it. Two files
// was the wrong trade once the house rule became "every site links both": the
// separate file saves 1742 B gzip only on a site that uses no card style, and
// there are none - while the alternative made every snippet carry its own card
// CSS, 810 B gzip per model bar, in the page HTML where it is neither cached
// nor shared. Three model bars on a site already cost more than the whole card
// library does once.
//
// The marker is load-bearing: scripts/size.mjs splits on it to weigh the ENGINE
// against its budget, so merging the cards in does not quietly turn a number
// that means "smaller than Embla's core" into one that means something else.
mkdirSync('dist', { recursive: true });
for (const [file, cards] of [
  ['dist/do-slider.css', pretty],
  ['dist/do-slider.min.css', min],
]) {
  // Strip any cards half a previous build appended, so this is idempotent.
  const engine = readFileSync(file, 'utf8').replace(/\s*\/\*! cards \*\/[\s\S]*$/, '');
  writeFileSync(
    file,
    `${engine.trimEnd()}
/*! cards */
${cards}
`,
  );
}
console.log(`dist/do-slider.min.css: engine + ${Object.keys(LOOKS).length} card styles, ${TIERS.length * MAX_COLS} column classes (${min.length} B of cards)`);
