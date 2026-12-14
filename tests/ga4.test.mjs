// GA4 tagging on the copied markup (2026-12-14). The design team tags custom
// content with replacer.dealeron.us (Custom Content Tagger); the builder
// reproduces its output so a copied snippet needs no second trip through it.
// The expected strings below are replacer's own output, pasted from the tool
// on 2026-12-14 with its Bootstrap 5 switch off (with it on, it tags nothing).
// The one deliberate difference is a card photo with alt="": replacer writes
// creative-name="", the builder writes the card's name.
import { test } from '@playwright/test';
import assert from 'node:assert/strict';
import { openBuilder, pick, copyParts } from './helpers.mjs';

test.describe.configure({ mode: 'serial' });

let page;
test.beforeAll(async ({ browser }) => {
  ({ page } = await openBuilder(browser, 1400));
});

const tag = (html) => page.evaluate((h) => globalThis.CARGO.tagLinks(h), html);

// [input, replacer's output]
const REPLACER = [
  [
    '<a href="/specials.aspx">Specials</a>',
    '<a href="/specials.aspx" data-dotagging-product-name="Website|Custom Content" data-dotagging-element-type="body" data-dotagging-event-action-result="open" data-dotagging-link-url="/specials.aspx" data-dotagging-element-subtype="hyperlink" data-dotagging-event="cta_interaction">Specials</a>',
  ],
  [
    '<a href="/specials.aspx"><img src="/x.jpg" alt="Spring offer"></a>',
    '<a href="/specials.aspx" data-dotagging-product-name="Website|Custom Content" data-dotagging-element-type="body" data-dotagging-event-action-result="open" data-dotagging-link-url="/specials.aspx" data-dotagging-element-subtype="image" data-dotagging-event="media_interaction" data-dotagging-media-type="image" data-dotagging-creative-name="Spring offer"><img src="/x.jpg" alt="Spring offer"></a>',
  ],
  [
    '<a href="/searchnew.aspx">All new</a>',
    '<a href="/searchnew.aspx" data-dotagging-product-name="Website|Custom Content" data-dotagging-element-type="body" data-dotagging-event-action-result="open" data-dotagging-link-url="/searchnew.aspx" data-dotagging-element-subtype="hyperlink" data-dotagging-event="cta_interaction">All new</a>',
  ],
  [
    '<a href="https://www.hyundaiusa.com/" target="_blank">Hyundai</a>',
    '<a href="https://www.hyundaiusa.com/" target="_blank" data-dotagging-product-name="Website|Custom Content" data-dotagging-element-type="body" data-dotagging-event-action-result="redirect" data-dotagging-link-url="https://www.hyundaiusa.com/" data-dotagging-element-subtype="hyperlink" data-dotagging-event="cta_interaction">Hyundai</a>',
  ],
  [
    '<a class="btn btn-cta" href="/service.aspx">Book service</a>',
    '<a class="btn btn-cta" href="/service.aspx" data-dotagging-product-name="Website|Custom Content" data-dotagging-element-type="body" data-dotagging-event-action-result="open" data-dotagging-element-subtype="cta_button" data-dotagging-link-url="/service.aspx" data-dotagging-event="cta_interaction">Book service</a>',
  ],
  [
    '<a href="tel:5551234567">555-123-4567</a>',
    '<a href="tel:5551234567" data-dotagging-product-name="Website|Custom Content" data-dotagging-element-type="body" data-dotagging-event-action-result="redirect" data-dotagging-link-url="tel:5551234567" data-dotagging-element-subtype="hyperlink" data-dotagging-event="cta_interaction">555-123-4567</a>',
  ],
];

// The model-bar card as the builder ships it, and replacer's output for it
// with creative-name="" - the builder's differs there and only there.
const CARD_IN = `<a class="cargo-card" href="/searchnew.aspx?Make=Hyundai&amp;Model=Kona%20Electric">
          <span class="cargo-media"><img src="/static/brand-hyundai/Homepage/model-bar/2025/kona-ev-profile.png" width="340" height="213" alt="" loading="eager" decoding="async"></span>
          <p class="cargo-name h4">KONA Electric</p>
        </a>`;
const CARD_REPLACER = `<a class="cargo-card" href="/searchnew.aspx?Make=Hyundai&amp;Model=Kona%20Electric" data-dotagging-product-name="Website|Custom Content" data-dotagging-element-type="search_tool" data-dotagging-event-action-result="search" data-dotagging-link-url="/searchnew.aspx?Make=Hyundai&amp;Model=Kona%20Electric" data-dotagging-element-subtype="image" data-dotagging-event="media_interaction" data-dotagging-media-type="image" data-dotagging-creative-name="">
          <span class="cargo-media"><img src="/static/brand-hyundai/Homepage/model-bar/2025/kona-ev-profile.png" width="340" height="213" alt="" loading="eager" decoding="async"></span>
          <p class="cargo-name h4">KONA Electric</p>
        </a>`;

test.describe('the copy panel tags links the way replacer does', () => {
  test("replacer's own output, byte for byte, for every kind of link", async () => {
    for (const [input, want] of REPLACER) assert.equal(await tag(input), want, `differs from replacer for ${input}`);
    assert.equal(await tag(REPLACER.map(([i]) => i).join('\n')), REPLACER.map(([, w]) => w).join('\n'), 'differs when the links come together');
  });

  test("a card with a silent photo names the card, and is otherwise replacer's output", async () => {
    const got = await tag(CARD_IN);
    assert.equal(got, CARD_REPLACER.replace('data-dotagging-creative-name=""', 'data-dotagging-creative-name="KONA Electric"'));
  });

  test('a link already tagged is left alone, and a second pass changes nothing', async () => {
    const once = await tag(REPLACER.map(([i]) => i).join('\n'));
    assert.equal(await tag(once), once);
  });

  test('every link in every pattern the builder copies carries the tagging', async () => {
    const bad = await page.evaluate(() => {
      const { PATTERNS, renderSnippet } = globalThis.CARGO;
      const out = [];
      for (const id of Object.keys(PATTERNS)) {
        const doc = new DOMParser().parseFromString(renderSnippet(id).html, 'text/html');
        for (const a of doc.querySelectorAll('a')) {
          const need = ['product-name', 'element-type', 'event-action-result', 'link-url', 'element-subtype', 'event'];
          const missing = need.filter((k) => !a.hasAttribute(`data-dotagging-${k}`));
          if (missing.length) out.push(`${id}: ${a.outerHTML.slice(0, 80)} lacks ${missing.join(', ')}`);
          if (a.getAttribute('data-dotagging-link-url') !== a.getAttribute('href')) out.push(`${id}: link-url is not the href on ${a.outerHTML.slice(0, 80)}`);
          if (a.querySelector('img') && !a.getAttribute('data-dotagging-creative-name')) out.push(`${id}: an image link with no creative-name: ${a.outerHTML.slice(0, 80)}`);
        }
      }
      return out;
    });
    assert.deepEqual(bad, []);
  });

  test('the Copy HTML button hands over the tagged markup', async () => {
    await pick(page, 'modelbar');
    const { html } = await copyParts(page);
    assert.match(html, /<a class="cargo-card" href="[^"]+" data-dotagging-product-name="Website\|Custom Content"/);
    assert.match(html, /data-dotagging-element-type="search_tool" data-dotagging-event-action-result="search"/);
  });
});
