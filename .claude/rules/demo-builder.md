---
paths:
  - "demo/**"
  - "scripts/build-*.mjs"
  - "scripts/check-looks.mjs"
  - "scripts/lint-generated-css.mjs"
  - "src/**/*.css"
  - ".stylelintrc*.json"
  - "tests/helpers.mjs"
  - "tests/{builder,controls,layout,tiers}.test.mjs"
---

# Demo, builder and generated CSS

**Four demo pages, one generator.** `demo/index.html` is the workbench: rail of starting points,
settings panel, live stage, slide-content editor, code panel (`state.content` holds edited slide
rows, null = example content, kept per pattern in localStorage). `demo/patterns.html` renders every
pattern (`gallery.js`), `demo/brands.html` browses by OEM (`brandbook.js`), `demo/reference.html` is
the technical guide (`guide.js`) — all built from the workbench's generator. Other `demo/assets/`:
`looks.js` (the card components), `brands.js` (the brand presets; `npm run check:looks` prints both
counts), `patterns.js` (the rail entries, counted by `npm run lint:css:generated`: example rosters,
each pattern's CSS, markup and page script — a new replacement code is an entry here),
`workbench.js` (state and generators; reads `PATTERNS` off `globalThis.CARGO` like `LOOKS` and
`BRANDS`), `pane.js` (the only Tweakpane contact), `tp-plugins.js` (`note`, length and colour
controls), `vendor/tweakpane.js` (committed classic-script bundle from `scripts/build-vendor.mjs`;
`npm run check:vendor` fails `validate` after an `npm update` moves
`esbuild`/`tweakpane`/`@tweakpane/core` until it is rebuilt and committed — the intended loud
failure), `cms-paths.js`, `highlight.js`, `theme.js`, `ui.css`.

**Card styles are GENERATED, never hand-written.** `scripts/build-cards.mjs` builds the looks (eight
since 2026-11-06) plus `dos-{xs,sm,md,lg}-N` column classes from the same `LOOKS` the builder uses
and appends them to the engine stylesheet behind a `/*! cards */` marker. One file, because every
site links it. The marker is load-bearing: `npm run size` splits on it to weigh the ENGINE alone.
The builder emits shared-class markup with only the properties that differ from the look's defaults
and offers no inlined copy of the card styles — an inlined copy can never be fixed.

**A card link draws its own focus ring, `!important`** (2026-11-06). The platform's `extend.css`
pushes every link's ring 1px outside it, where the track clips it, and template 740's `layout.css`
removes it; both are `!important` at (0,1,1). `build-cards.mjs` turns that outline off on
`.cargo-card`, `.cargo-model` and `.cargo-svc` at (0,3,0) `!important` (the only `!important`) and
draws its own: a 2px `--dos-focus` border on a `::after` with `inset: 0`, the focused card
`position: relative`. Never an outline: Chrome paints a positioned child over its parent's outline,
and every `.cargo-media` is positioned for its badge, so the vehicle card showed 74% of an outline
ring and Porsche's bar 29% (2026-11-06). A look whose text ends on the card's bottom edge keeps 6px
under it for the ring (tile, wordmark: `padding-block-end: 6px`; 4px left INFINITI's Q tail on the
ring). A new link class in a pattern joins that selector: `tests/builder.test.mjs` reads the classes
off every snippet and fails until it does, and checks on patterns.html that the ring shows whole and
a descender clears it. `a11y.mjs` measures the ring against the card's own surface, so a dark card
sets `--dos-focus` (split, portrait: `#4a90e2`).

**Pattern structure and pattern scripts are SHARED too, never pasted** (spec
`2026-09-14-shared-pattern-structure-design.md`). `scripts/build-patterns.mjs` appends every
pattern's CSS and the six pattern scripts to both `dist` files behind a `/*! patterns */` marker,
from the same `PATTERNS` the builder draws with; `npm run size` splits both files on it and weighs
the engine alone. `htmlFor()` names the pattern on its outermost element, `data-cargo="<id>"` (the
wrap where there is one, else the root), and every shared rule is `:where([data-cargo])`-scoped: a
root rule at (0,1,0), a descendant one class more, a pattern's own prop defaults at (0,0,0). The
engine's rules tie and lose on source order inside the one file; a designer's rule under their
slider's name is one class higher and wins in any order — the sanctioned per-site override. A
snippet is values and markup only: `cssFor()` emits pattern-own props as deltas against those
defaults and no `.cargo-` rule but the gutter and the stacked-rows column; there is no JS part. The
pattern scripts publish `DealerOnSlider.wirePatterns()` for markup added after load; the preview
frame and the two catalogue pages call it once per build, a dealer page never does. A change to
`patterns.js` is an upload, exactly like a change under `src/`.

**Every card is a rail entry; there is no card-style picker.** All eight looks emit different
element trees, so a control that swaps markup is not a style control. The eight looks are eight rail
entries (`modelbar`/tile, `wordmark`, `cards`/vcard, `portrait`, `backdrop` (Photo with cutout, Alfa
Romeo's, 2026-11-06), `split`, `logostrip`, `locations`), each with the roster its card is built
for; the settings panel holds settings only. Deep links are `#pattern` or `#pattern?brand=id`, never
`#pattern/look`. A test fails on a picker reappearing.

**A card is built for a KIND OF PICTURE (the third axis).** Every look declares `content` (`cutout`,
`photo`, `cutout-or-photo`, `mark`, `place`) and `crop` (forced aspect or `null`); `check-looks.mjs`
fails on a look without them. `content` decides where the brand control above the stage appears:
where the card takes a cutout, and wherever a brand carries measured values for the pattern or its
card — read off the data, never a list of pattern ids. The crop warning is measured, never
categorical: compare aspects, say what will happen, stay silent when they agree. It is never a gate,
because `modelsFor()` swaps the roster under a brand preset or edited content.

**A brand variant is knob values, never a CSS block and never markup.** `brands.js` entries may
carry `styles` (card values by look, pattern values by pattern, tab names, and since 2026-09-14 the
`words` around a tabbed bar: heading, lead, button text and link, plus the platform classes the
heading and the wrap wear — `titleClass`, `wrapClass` — which is how Cadillac's bar is a `bg-main`
band with a `heading-lg` heading and the theme does the colouring), measured on the OEM's live demo
and cited in `source`. A tab name may hold a phone-only part in square brackets
(`SUVs [& Crossovers]`), which `htmlFor()` wraps in the platform's own `hidden-xs` span — markup the
platform already styles, not CSS of ours. Ford's bar (forddemo1) is the second measured tabbed bar
and the proof of the rule: a filled row of cells, a line on top, a bordered box and a lead paragraph
all became knobs on the same pattern (`--tab-flex`, `--tab-line-inset`, `--box-*`, `--*-narrow` for
the platform's 992px tier), never a second pattern. A measurement copies knob values only — never
markup, script, units or a CSS block; a demo's `18px` lands as `1.125em` of the site body, and no
gate catches a copied `px`, so this is a rule to read. `applyBrand()` writes them where the panel
edits them, `defaultFor()` resets a knob to the brand and "Start from the default" to the pattern,
`renderPattern(id, cls, { brand })` draws them on `brands.html` and as the brand control above the
stage (measured brands as chips, the rest in an Other brand list; no Brand list in the settings
panel). `check-looks.mjs` fails on a key that is not an existing knob. A value in a pattern's CSS is
a knob that lies — pattern values live in props. If an OEM needs something no knob provides, add the
knob; if it needs structure, that is a new pattern. Specs: `2026-09-09-oem-variants-design.md`,
`2026-09-10-brands-page-design.md`.

**A measured colour the live element only inherits is not a value** (Steven, 2026-11-06). A preset
sets `--name-color` only where the live bar gives the name its own colour (Chevrolet, Genesis,
Honda, Mazda, Maserati's tiles, Volkswagen's `.text-default`); where the name inherits the page's
text, the measured hex is that page's body colour, and pinned on the name it draws dark on a
dealer's dark section. Leave it to the tile's `currentcolor`. Check the same way for any other
colour knob: remove the site's own rules and re-read, as Maserati's button navy turned out to be one
demo's Custom CSS.

**A brand's second code is a preset of its own** (Steven, 2026-11-05). A preset holds one
measurement (one `source`, one ladder, one set of card values), so a second code beside a built one
gets its own entry keyed after the code, with `of: '<brand>'` and
`variant: '<the code's short name>'`. It takes the brand's label, ladder, font and theme unless it
sets its own, and the brand's roster unless `ROSTERS` has its key. Every logo and name goes through
`brandOf()` and `brandName()` (`brands.js`), so it is a chip reading "Toyota · Tabs v3" with
Toyota's mark, a block inside Toyota's section on `brands.html` (anchored `#b-<key>`), and its own
ledger row. `check-looks.mjs` fails on an `of` that names no brand, a missing `variant`, an
unmeasured one, or two with one name; `tests/brands.test.mjs` holds the drawing with a synthetic one
injected into `brands.js`. A brand with two codes OFFERS one per pattern, the one whose
`code.pattern` it is (both when both are, as Lincoln's two plain bars), else its own entry:
`pickOwn()` in `brands.js` decides it for the chips, the Other brand list and the patterns page, and
the brands page draws each code on its own pattern only. Offering both put "Honda · Tabbed" on the
plain model bar, a bar no dealer site has.

**A built preset names its code, and the code box opens it** (roadmap §2, 2026-11-05).
`code: { name, pattern }` on each measured preset is the replacement code it stands in for and the
pattern it draws it on (`also` for a retired code it replaces). The rail's **Replacing a code** box
(`#wb-oldcode`, wired after `goToPattern()` in `workbench.js`) takes the tag, a path or the bare
name and runs the same two steps as a `#pattern?brand=` deep link. `check-looks.mjs` holds code and
pattern to the preset's row in `docs/coverage.md`. Its ids are `wb-oldcode*` because `#wb-code` is
the code panel's; `tests/codes.test.mjs` fails on any id that repeats on the builder page.

**A tab can be a logo, and a band can sit behind the cars only** (2026-11-05, CDJR). Two words on
the tabbed bar: `tabMarks: 'logo'` draws each tab as `img/logo-<name>.png` (the copy panel's
`/assets/logos/transparent/<name>.png`) with the tab's name as its alt, and `bodyClass` puts
platform classes on `.cargo-body` rather than the wrap. Tab names stay strings, so the editor, the
tag matching and the tab script are unchanged; `lint-generated-css.mjs` reads a logo tab's name off
its alt. `--pane-align` (`normal` or `safe center`) places a pane's cards when they all fit. A
family with no mark of its own (CDJR) names its brands' marks in `marks`, and `logosOf()` draws them
two by two wherever a brand's logo appears; the platform has no CDJR logo, and none is made up.

**Centre mode is three knobs on the tabbed bar** (2026-11-06, Kia's `kia-model-bar-tabbed`). The tab
script marks every card but each pane's current one `cargo-side`, from the engine's own `dos:change`
(the engine marks its current slide only in fade); `--side-scale` shrinks a side card's
`.cargo-media`, `--side-name` fades its name, `--side-speed` times both. With no script nothing is
marked and every card is drawn alike. One card per view and a percentage peek make it a centred bar;
`min()` in the peek keeps the centre card at the tile's minimum on a phone.

**A preset may set Rows, and one preset may stand in for two codes** (2026-11-06). `rows: 2` on a
brand entry sets the Rows setting the way its `ladder` sets cards across, where `rowsApply()`
allows; another brand, or Default, hands it back. It is how a static grid's code (Ford's eleven,
Maserati's eight tiles) shows every model at once. `rowGap` beside it is the space between those
rows ("Space between rows", shown only above one row), where it is not the gap between cards:
Maserati's tiles butt side by side and stand 50px apart. `code.same` lists other live codes that
draw the same block (Nissan's two): each needs its own built row naming the preset, and the code box
says the code draws the same bar.

**What a card draws that is the slider's, not a row's, is `CARD_WORDS`** (2026-11-06,
`workbench.js`): the second link's words (`link2`) and the platform classes the tile's button wears
(`ctaClass`). Each is a text row in The card folder where the look's markup reads it, a preset key
of the same name set and taken back the way `rows` is, and `htmlFor()` hands it to every row (the
link's words escaped, the classes cut to a class list). **The button wears the platform's own
classes** when a live bar uses the theme's button: Maserati's "Select" is
`btn btn-alt1 btn-lg pad-horz-2x margin-top-1x`, and its navy on maseratidemo1 was that demo's
Custom CSS, not the code's (re-read with the block removed). The tile's pill steps aside for a
`.btn` with `:not(:where(.btn))`, which keeps the rule at the weight a designer's own rule beats;
the theme's values reach the preview only through the preset's `theme.css`. A preset's `cta` puts
its words on every row.

**An arrow can be an OEM's own icon, for any brand and any pattern** (2026-12-07, James: "not a
Cadillac problem"). The engine draws one chevron; Cadillac and Hyundai draw one long thin file
mirrored, Genesis a left/right pair, Kia a Font Awesome glyph. `ARROW_WORDS` in `workbench.js` holds
the icon (SVG code or an address), an optional previous icon, its width and height, and whether it
paints in Arrow colour (a `mask` in `currentcolor`, the default, so the colour and hover knobs still
work) or its own colours. `arrowIconCss()` writes it as a per-slider rule in the snippet, the way
the dot rules are: the engine and `dist/` are untouched (the engine had 42 B of budget left) and no
slider already live changes. SVG code becomes a data URI (`xmlns` added); an address must start
`https://`, `/` or `img/`. A preset carries it as `arrow: { icon, prev, width, height, color }`, set
and taken back as one block in `applyBrand()`. A preset names the demo's copy under `img/icons/`,
and `toCmsCss()` gives the copy panel the platform path from `cms-paths.js`. The `/static/brand-*/`
paths are served on every dealer domain, and four were proved byte-identical from unrelated ones.
The rule hides the engine's `svg` and draws on `::before`, which the arrow's grid centres. Use
`scale(-1, 1)`, never `scaleX`: the generated-CSS lint wants lower-case function names. The panel
rebuilds through `rebuild()` when the icon goes on or off, never from inside the field's own change
event. `tests/builder.test.mjs` and the Reference recipe in `tests/recipes` hold it.

**A tile can draw a second link under its card** (2026-11-06, BMW's and Porsche's used inventory).
Its words are the slider's, `state.link2` ("Second link under each card" in The card folder; a
preset's `link2`, set and taken back the way `rows` is), and `htmlFor()` hands them to every row.
The tile's `markup()` then returns the card and an `a.cargo-link` beside it inside one
`.cargo-item`: never a link inside the card (invalid HTML), and one element so Rows keeps a card and
its link in one grid cell. The address is the row's `href2`, else the card's `/searchnew.aspx` made
`/searchused.aspx` (`usedFor()` in `looks.js`); with neither, that card is drawn alone. Its
`aria-label` is the words, then the model, so the visible text starts the name. No words emit
exactly the old markup, so every bar already pasted stays as it is. The slide editor offers `href2`
only while the slider has words. `.cargo-link` is in the card ring's selector. `tests/builder` and
`tests/brands` hold it.

**Rows is a SETTING, not a pattern.** `state.rows` (1–3) wraps each slide's cards in `.cargo-col`
and emits the matching `grid-template-rows` from the same place. `rowsApply()` is the one place that
says where it applies — off for every `track: 'div'` pattern (the galleries and the lightbox), a
filter bar, the card grid and a crossfade; read the predicate, not this list. One slide is still one
scroll stop, so dots and the announced count stay honest.

**The lightbox opens over the demo page, not inside the preview frame.** A modal is only fullscreen
relative to its own document. `openOverlay()` in `workbench.js` clones the snippet's wrapper into a
`.wb-overlay` host in the top document and calls `showModal()` there — the only place the preview
does something the copied code does not. Two traps: a capture listener with `stopPropagation()`
beats the snippet's handler (at the target, listeners run in registration order), and the clone's
trigger is REMOVED, not hidden, because `display: inline-flex` outranks `[hidden]`.
`.cargo-lb[open]` names its state because `dialog:not([open])` is (0,1,1) and a scoped
`.cargo-lb { display: flex }` at (0,2,0) would render every closed lightbox inline.

**A video slide names its own video.** `videoSrc` lands on the poster as `data-video-src`;
`VIDEO_DIALOG_JS` builds the player at open time and tears it down on `close`, so nothing loads
until asked. An empty field emits no attribute.

**Looks collapse into components; patterns do not.** A look is values on one card; a pattern is a
different structure and stays its own rail entry. `htmlFor()` builds structural patterns from one
`carousel()` helper; `cssFor()` scopes to the wrapper: `%root%` is the carousel, `%wrap%` the outer
element.

**Two rules for pattern CSS.** Every card sets its own `font-size` and `line-height`, and any
block-styled element says `display: block`, or the host page's typography makes the card taller than
the preview. An arrow overlays media but never text: a text card reserves
`padding-inline: calc(var(--dos-arrow-size) + 0.4em)`. Both are held by the paste-parity test: each
snippet in a hostile host page must match the preview to the pixel.

**A rail entry can be another pattern with a different card: `cargo`** (2026-11-06, `tabsplit`,
Toyota's Tabs v3). Every pattern with panes writes `data-cargo="tabs"` on its wrap, so a second
tabbed entry is drawn by the tabbed bar's shared CSS and script with nothing of its own; it shares
that pattern's props by OBJECT (`PATTERNS.tabsplit.props = PATTERNS.tabs.props`, under `PATTERNS`),
so a tab knob added to one reaches both. `cargo: 'tabs'` on the entry tells `build-patterns.mjs` to
ship no block for its id (it would match nothing) and `check-looks.mjs` to take the other pattern's
props when it reads the entry's text. Only the card differs, which is why it is a rail entry and not
a card picker.

**The tabbed bar is authored as PLAIN CONTENT; the script makes it a tab interface.** `htmlFor()`
emits no `role="tab"`, `role="tabpanel"`, `role="tablist"`, id, `aria-controls`, `aria-labelledby`,
`aria-selected` or `hidden` — only a row of plain `<button>`s and a sequence of `.cargo-pane` divs,
each holding a carousel carrying the tab's name as its own `aria-label`, so a reader with scripts
off gets every pane as a named region (the README promises all content without JS). The script finds
the row by CLASS (`.cargo-tabs`, and `:scope > button` for the tabs, so the engine's arrow buttons
inside each pane are never mistaken for tabs), applies every tab semantic at once, sets
`data-tabs-on` on the wrap and hides all but the current pane at wire time;
`%wrap%:not([data-tabs-on]) .cargo-tabs` keeps the tab row out of the page until then. The deferred
script lands before the first render, so nothing flashes. `tests/builder.test.mjs` holds both halves
— the fallback and the no-flash.

**A tab row that does not fit gives way in order: spacing, then type, then it scrolls** (2026-11-06;
Steven had the first cut, which shrank type and spacing together, decided on design grounds).
Spacing first: the script sets `data-squeeze` and writes `--tab-squeeze-pad` and `--tab-squeeze-gap`
in the tab's em, bringing the side padding toward 0.5em and the gap toward 0.25em, never below what
the bar already uses and only as far as the row needs; the divider reads the same gap, so it stays
centred. Then type: everything across a tab is measured in its own em, so one multiplier,
`--tab-fit`, takes the whole row in proportionally. Both steps measure the tabs themselves (first
tab's left edge to the last one's right, margins in) inside the row's own padding, aiming 2px under
it: not `scrollWidth`, which a centred overflowing row reports at half the overflow, and not
`clientWidth`, which includes the row's padding (Mazda's is 49.6px a side). **12px is the floor**:
below it a label stops being readable, and the row scrolls instead. A phone rule never sets the
whole `padding` shorthand, which undoes the 768 tier's `padding-inline: 0.5em` squeeze. Type alone
cannot save a bar whose WORDS are too long: those get phone-short names through the `[bracket]` /
`hidden-xs` convention. The `ResizeObserver` watches the row **and every tab**: it reports an
element's own box, the row is full width either way, and only the tabs feel a font landing or a
preset repainting.

**The tab row never wraps, at any width** — `.cargo-tabs` is `nowrap`, not a media query, because
the divider glyph hangs off the tab that FOLLOWS it and a wrapped row starts with a `|` dangling in
the margin. `data-more`, set by the pattern script only while the row actually overflows, turns on
`overflow-x: auto` (a row that fits is no scroller, so it cannot clip a focused tab's ring,
2026-11-06), the left alignment, the `flex: 0 0 auto` and the edge fade; a row that fits scrolls
nowhere and stays centred. No `scroll-snap` on it: the snap area is the tab's border box, so
snapping scrolls its `--tab-gap` margin off. `tests/layout.test.mjs` holds all of it at eight
widths, and its 320px checks drive the catalogue pages directly because the builder's narrowest
frame button is 390.

**Nor does a tab's label wrap inside its tab** (`white-space: nowrap` on the tab, 2026-11-06): a tab
that may shrink did it by wrapping, so its row never overflowed and the fit script never ran.

**The catalogue pages' copy of the platform's classes keeps the platform's weight.** `ui.css` draws
`.h1` and the buttons on `.gx-stage` as page scaffolding; written `.gx-stage .h1` (0,2,0) it beat
the tabbed bar's `.cargo-title:is(h2)` and spaced every `h1` heading wrong, where the platform's own
`.h1` (0,1,0) loses. `:where(.gx-stage)` keeps it at (0,1,0).

**Code parity is structural, not policed.** `cssFor(sel)` and `htmlFor(cls)` in `workbench.js` are
the ONLY producers of CSS and markup; preview is `cssFor('.wb-live')`, copy panel
`cssFor('.my-slider')`. The preview adds exactly one thing: a `--dos-per-view` pin for the pressed
width button (`cssFor(sel, preview)`, appended after the media queries), because a media query asks
the window and the preview is a box of the chosen grid's container width. The copied CSS ships the
real ladder.

**Lengths are `em`, never `rem` — enforced.** Bootstrap 3 storefronts set
`html { font-size: 10px }`, so `rem` ships at 62.5%. Card CSS sizes off
`font-size: var(--cargo-font, 1em)` on the root; generated controls carry `font: inherit`.
`unit-disallowed-list` fails the build on a `rem` in `src/**/*.css` (an override in
`.stylelintrc.json`) and in the generated card CSS (`.stylelintrc.generated.json`).

**The preview frame simulates Bootstrap 3 with TWO rules:** `html { font-size: 10px }` and
`* { box-sizing: border-box }` (plus `*:before, *:after`). The card CSS is written for border-box.
`tests/helpers.mjs` `hostHtml()` carries both; `tests/layout.test.mjs` asserts no card overflows its
slide on any pattern.

**Fill means no container.** The width buttons set a real screen width and Bootstrap's container
rules give 750/970/1170 inside it. Fill drops the container (`html[data-fill] #wb-live-root`,
(1,1,1) over the bare id's (1,0,0)) as well as widening the frame; widening alone draws the same
picture as Desktop.

**The workbench preview scales to fit; it never clips.** The iframe keeps its true CSS width so
media queries fire honestly, and `transform: scale(k)` fits it to the stage with a shown-at-nn%
readout. Never clip, scroll or cap the frame. Below 50% (`FLOOR = 0.5` in `workbench.js`)
`shownTier()` previews the next tier down.

**Six tiers, two grids (since 2026-09-15).** `BPS` in `workbench.js` is 576 / 768 / 992 / 1200 /
1400: the platform's Bootstrap 3 three plus Bootstrap 5's two, because the platform is moving to
Bootstrap 5 and the three shared numbers mean the same thing in both. The column classes keep the
frozen `xs/sm/md/lg` names at the Bootstrap 3 numbers and add `dos-576-N` / `dos-1400-N`, named by
width because Bootstrap 5's letters mean different numbers (`TIER_CLASS`). A four-rung ladder in
`looks.js`, `patterns.js` or a brand preset is filled out by `fullLadder()` (576 from the phone
rung, 1400 from the desktop's), and a rung equal to the one below emits no class, so an untouched
slider ships exactly the classes it did. The **Grid** select beside the width buttons picks which
container the preview draws in (`html[data-grid]` on the frame; Bootstrap 3 750/970/1170, Bootstrap
5 540/720/960/1140/1320), is saved with the width, and is the `grid` that `perViewFor()` clamps a
preset against; `check-looks` clamps every preset against both grids (`TIER_BOX` in `brands.js`).
Pick the grid before the brand: the clamp runs when the preset is applied. `tests/tiers.test.mjs`
holds all of it.

**Every copied link carries GA4 tagging (since 2026-12-14).** `tagLinks()` in `workbench.js` runs
over the finished markup after `toCms()`, on both copy paths (the Copy buttons and `renderSnippet`
for the Brands page), and reproduces replacer.dealeron.us (the design team's Custom Content Tagger,
a Blazor Server app behind the login with no API) attribute for attribute and in its order.
`tests/ga4.test.mjs` holds replacer's own output for each kind of link; if replacer changes, paste
its new output there. The one deliberate difference: a card photo is `alt=""`, so `creative-name`
takes the card's name where replacer would leave it empty. The preview is not tagged; only what is
copied.

**A seventh tier, 1800 (since 2026-12-09).** `dos-1800-N`, in neither grid, for bars that add a card
on big monitors (Sarah, from Alfa Romeo's bar). Named by width like 576 and 1400 — never `dos-xl-N`,
which would read as Bootstrap 5's 1200. No container changes there (`TIER_BOX` keeps the 1400 box),
`fullLadder()` fills it from the 1400 rung, and `restoreSettings()` does the same for a save that
predates it, so no slider grows an 1800 class nobody chose.

**CSS in JS template literals is linted too.** `scripts/lint-generated-css.mjs` runs the real
generator (`cssFor`) and stylelints its output, so what is checked is what ships.
`.stylelintrc.generated.json` turns off source-layout rules (the card CSS is deliberately compact)
and keeps the semantic ones: the `rem` ban, the legacy `rgba()` notation, hex length, zero units.
Property order is not checked since recess-order went (2026-11-05).

**`npm run validate` also guards the data.** `scripts/check-looks.mjs` (which prints the current
counts) asserts every old skin is claimed by exactly one component, a component absorbing nothing is
marked `isNew`, every brand preset names a real look and lands on a card no narrower than it needs,
and no look sets `padding`, `padding-block`, `padding-bottom` or `padding-block-end` on the carousel
root (any of them wipes the engine's `padding-bottom` dot-row reservation; `padding-block-start` and
`padding-inline` are fine).

## Architecture

**Demo assets are classic scripts** hanging off `globalThis.CARGO`, because ES modules are blocked
over `file://` and the demo must open by double-click. `check-looks.mjs` reads them with
`new Function` for the same reason.

**The settings panel is a Tweakpane pane; the engine knows nothing about it.** `buildPanel()`
decides which controls exist and what a change does; `pane.js` decides how one is drawn. Every
control binds to a private `{ v }` and calls back, so `state` keeps its owners and a structural
change rebuilds the pane. Length and colour plugins in `tp-plugins.js` normalise on the way out
(zero to `0.1px`, colour to hex/legacy `rgba()`/`transparent`) to what `okValue()` and the platform
accept.

**Every settings folder is open and cannot be closed.** Tweakpane 4.0.5 has no non-collapsible
folder and wires the click in `FolderController`'s constructor, so the click is starved, not
unbound: `pointer-events: none` on `#wb-settings .tp-fldv_b` in `ui.css`, `tabindex="-1"` in
`pane.js`. A same-element capture listener cannot help (registration order wins at the target).
Folder order is style-first in `buildPanel()`, which packs the `columns: 23rem` flow.

## What the builder must never hand a designer

**One predicate decides whether a value may be emitted.** A unitless `0`, an empty value and a bare
number each collapse the cards while the readout still looks right. `okValue()` in `workbench.js` is
the single gate; `cssFor()` drops what it refuses so the value falls back instead of shipping. Which
knobs are lengths is read off the shape of their default, never a hand-kept list. A bare `0` is
refused deliberately: it is what the minifier makes of `0px` and what the engine's `calc()` cannot
use.

**Anything `cssFor()` or `htmlFor()` calls is declared ABOVE `if (!stage) return`** —
`patterns.html` and `lint-generated-css.mjs` take that early return, and a helper below it is a
`ReferenceError` in the generator.

**Snippet rules on the carousel are written `.name.dos`, not `.name`.** A bare class ties with the
engine's `.dos` and the shared `.cargo-<look>`, and where the platform emits its aggregated Style
Only sheet relative to a head `<link>` is undocumented, so paste order would decide.

**The shared card sheet weakens its own class with `:where()` — descendants only.** A designer's
`.my-slider .cargo-name` ties at (0,2,0) with `.cargo-tile .cargo-name` on the same undocumented
order. `weaken()` in `build-cards.mjs` wraps the look class wherever it is a PARENT, never where it
is the whole selector — that rule carries the look's custom properties, and at (0,0,0) the engine's
`.dos` block would outrank it.

**The slider's name is the one setting about the PAGE, so it lives beside the copy buttons.** Two
snippets sharing a name share rules and the second paste wins. Auto-numbering a repeat copy is wrong
— the builder cannot see the page it is pasted into. Uniqueness can only be surfaced.

**Classic `rgba()` and `em` in everything the copy panel emits**, enforced by `.stylelintrc*.json`
(`color-function-notation: legacy`, `alpha-value-notation: number`,
`color-function-alias-notation: with-alpha` in both; the `rem` ban, `unit-disallowed-list`, in
`.stylelintrc.generated.json` and, since 2026-09-14, as an `overrides` entry for `src/**/*.css` in
`.stylelintrc.json` — never on `demo/`, because the demo's own `ui.css` uses `rem` and is never
pasted). `stylelint-config-standard` defaults to `"modern"` and the format hook would rewrite
`rgba()` back — point the rule at the platform's form rather than skipping it.

**A control must show what the slider is actually using.** A knob lies by a value set in pattern CSS
instead of props, a switch for something that does not exist, a click on the selected option
resetting a hand-set ladder, or a reset restoring only half. None shows in the generated CSS, which
is why `tests/controls.test.mjs` exists.
