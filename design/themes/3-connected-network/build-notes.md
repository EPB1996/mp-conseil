# Build notes: Connected network

## Components

The HTML content stays shared by all themes. This theme adds decoration around it.

| Component | Role | Script? |
| --- | --- | --- |
| `themes/network.css` | Tokens and layout under `[data-theme='network']` | No |
| `NetworkHero.astro` | Draws the hero SVG at build time from `network-data.ts` | Yes, about 2 to 3 KB (estimate) |
| `ServicesWire.astro` | Line between the upper and lower services | No |
| `CycleLoop.astro` | Loop around the existing `<ol class="cycle">` | No |
| `Converge.astro` | Lines above the contact heading | No |
| `SectionThread.astro` | Line and node between sections | No |

The draft's mountain SVG and video are part of the shared page today. They should move into theme-specific slots so this theme does not download them. `display: none` alone may not stop an autoplay video from loading.

## Technique for each effect

| Effect | Technique | Without support |
| --- | --- | --- |
| Hero drift | Script updates about 16 nodes and 18 links in the SVG, using slow sine movement of up to 16 px multiplied by `--motion-amount` | Still drawing |
| Section line drawing | CSS `animation-timeline: view()`, `scaleY` from 0 to 1 | Line fully drawn |
| Nodes lighting up | Existing `.reveal` observer in `Base.astro` | Lit from the start |
| Services layout | Six-column grid: items 1, 3, 5 in the top row (columns 1-2, 3-4, 5-6); line in a fixed middle row; items 2, 4 in the bottom row (columns 2-3, 4-5) | Same |
| Cycle pulse | A short dash moved with `stroke-dashoffset`, once, when visible | Loop without pulse |
| Monogram blending | CSS `mask-image`, radial gradient | Square image, still fine |

The services grid puts every item's centre exactly above or below its node, and texts of any length grow away from the line. HTML order stays 1 to 5 for screen readers.

**Browser support.** MDN lists `view()` timelines as "Baseline 2026, newly available" (since October 2026). Caniuse lists Chrome and Edge 115, Safari 26 and Firefox 159 onwards. Older browsers need the fallback, so place these rules inside `@supports (animation-timeline: view())`.

**SVG or canvas?** SVG. With so few elements it should be fast enough, it is visible before any script runs, and it recolours with the tokens. Canvas becomes worthwhile well above this number of nodes. **No library is needed**; GSAP or a particle library would add weight without a benefit here.

## When the hero moves

WCAG 2.2.2 requires a way to pause movement that starts by itself and lasts more than five seconds beside other content. So:

1. On load the network drifts, and comes to rest within 4.5 seconds.
2. A scroll wakes it for about one second.
3. The script stops completely when the hero is off screen or the tab is hidden.

This also saves battery. If the owner prefers constant movement, a visible pause button becomes necessary.

## Fallbacks

| Situation | Behaviour |
| --- | --- |
| JavaScript off | All text and drawings visible. The existing `<noscript>` rule covers `.reveal`. |
| Reduced motion | `--motion-amount: 0`; script does not start; line, loop and nodes shown complete |
| Below 1024 px | Services become a vertical list with the line on the left |
| Below 768 px | Small hero network above the text; loop two by two; thread only between sections |
| High-contrast mode (`forced-colors`) | Drawings use system colours; buttons keep a real border |
| Print | White page, dark text, no drawings |

## Performance budget

| Item | Size |
| --- | --- |
| Two font files (Latin, measured on the CDN) | about 59 KB |
| Monogram, lazy-loaded | up to 39 KB |
| HTML, CSS and inline SVG, compressed (estimate) | 15 to 25 KB |
| Script (estimate) | 2 to 3 KB |
| **Total** | **roughly 115 to 125 KB** |

That is far below the 1 MB target. Preload only the heading font. Avoid SVG blur filters and animated `box-shadow`, which are slow on phones; use gradients and opacity. Test on a real mid-range Android phone.

## Accessibility

- Contrast pairs are in `tokens.md`. Text sits on plain surfaces, never over network lines.
- The focus ring is `--glow` on dark, but must be `--brand` in the white header, where glow would be almost invisible.
- Decorative drawings are hidden from screen readers. The cycle remains an ordered list.
- `Logo.astro` is focusable and sits inside the home link, so keyboard users stop twice and Enter is intercepted by the replay. Fix this in the shared header, for all themes.
- The draft hides the main menu below 768 px. This also concerns all themes.
- Set `lang="en"` on the tagline, as now. Use `hyphens: auto` for long German words.

## Estimated effort (developer hours)

| Work | Hours |
| --- | --- |
| Tokens, dark styling, header | 3 to 5 |
| Hero composition, static, two sizes | 4 to 7 |
| Hero movement | 2 to 4 |
| Services line, all widths | 3 to 5 |
| Cycle loop, "is to should", contact lines, thread | 4 to 7 |
| Tests: three languages, phones, contrast, reduced motion | 3 to 5 |
| **Total** | **19 to 33** |

The shared theme switcher is not included. A static version for the side-by-side comparison, without hero movement and thread, would take about 12 to 18 hours.

## Open questions for the owner

1. Does a dark, technology-leaning look fit how she wants to be seen by HR managers and SME owners, or is it too cool?
2. She mentioned mountains and seasons. Is she happy to give them up in this version?
3. Is the full-width white header acceptable? The alternative is a smaller white plate behind the logo only.
4. Should the network come to rest, as proposed, or move constantly with a pause button?
5. Where did the banner artwork come from, and may it be used outside LinkedIn?
