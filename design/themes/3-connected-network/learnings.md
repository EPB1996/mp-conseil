# Learnings: Theme 3, Connected network

Code: `src/themes/connected-network/`. Built 2026-12-30.

## Files

| File | Role |
|---|---|
| `network-data.ts` | Node layouts (wide, narrow, ambient), link rule, seeded random. No DOM. |
| `network.ts` | Canvas network: draw, drift, scroll energy, morph, colours, loop |
| `thread.ts` | The one line from the monogram to the email button, and the cycle loop |
| `main.ts` | Wires both to the page, motion switch, text reveal |
| `HeroNet.astro` | Still SVG of the same network, drawn at build time |
| `assets/monogram-dark.svg` | Copy of `monogram-on-navy.svg` without its square, cropped |

## Techniques that worked

**Network module (`createNetwork(canvas, frame)` in `network.ts`)**
- *Layout:* nodes are 0..1 inside a "frame" element that CSS positions; the canvas reads its rectangle every draw. CSS alone decides where the composition sits. Wide or narrow layout is chosen by the frame's shape.
- *Morph:* each node has a second position in viewport fractions (`ambient()`), pushed to the left and right edges. `mix` follows how far the frame has scrolled out (smoothstep). Alpha drops to 38 % at the same time, so one canvas gives "loud once, quiet afterwards".
- *Depth:* far nodes scroll more slowly (`lag`), are soft discs and have wide pale links.
- *Links by distance:* any two nodes of neighbouring depth within `reach` are joined, alpha falling with distance, so links appear and vanish without popping.
- *Drift:* two sine terms per node with different speeds; amplitude by depth. Scrolling adds `energy` (decays with `exp(-dt * 1.8)`) that speeds up the clock and widens the drift.
- *Cheap glow:* radial gradients painted once into small canvases and tinted with `source-in`. No blur filters, any CSS colour format works.
- *Colours:* read from CSS tokens (`refreshColours()`), again on `themepanel:change`.
- *Loop:* one `requestAnimationFrame`, every second frame when calm, stopped on `visibilitychange` and when motion is off; DPR capped at 2. Other work joins the same frame through `onFrame(hook)`.

**The line (`thread.ts`)**
- An SVG in the document, above section backgrounds and below text. It scrolls natively with the content; a fixed canvas would lag a frame and visibly slide against the text.
- The route is computed from the positions of HTML dots (`data-node`), so it follows any language, font or width. Rounded corners, but `sharp` at nodes so the line passes through them exactly.
- Draw-on-scroll with `stroke-dasharray`. Because the route goes sideways and loops, sample it once (`getPointAtLength`) and keep the running maximum of y; binary search gives the length for the current scroll. The drawn length eases towards it, so horizontal stretches draw across.
- "Starts at the logo": the line starts at the foot of the corner "p" as it is at the top of the page, and `clip-path: inset()` removes everything above that point each frame. It leaves the "p" at every scroll position.

**Fallbacks**
- The same data renders a static SVG (`HeroNet.astro`). No JavaScript and motion off both show it; the canvas is only used when something should move.

## Pitfalls

- All theme pages share one route, so **this theme's script is bundled into other themes' pages**. `main.ts` checks `data-theme` before doing anything.
- A `mask-image` on the hero section faded the buttons too. Put gradient and mask on a `::before` layer.
- `white-space: nowrap` on the tagline overflowed the hero column at 1024 px. The h1 size is now tied to the column width, and smaller on phones for the wider faces.
- Rounded corners at nodes left visible stubs; a route entering the cycle from above crossed its labels. Enter and leave from the side.
- Choosing the narrow layout by frame width picked it for the 1024 px desktop column.
- In the hidden preview pane the frame rate drops to a few per second and screenshots can catch half-finished drawing. Check state (classes, dash length) before treating it as a bug.

## Measurements

Production build, 2026-12-30:

| Part | Raw | Gzip |
|---|---|---|
| Script (network, line, wiring) | 8.8 KB | 4.1 KB |
| Theme CSS rules (inside the shared 49.7 KB sheet) | 18.8 KB | 3.8 KB |
| Page HTML (en, includes panel and logo) | 34.9 KB | 9.3 KB |
| Monogram / wordmark SVG | 2.1 / 3.8 KB | 0.9 / 1.5 KB |
| Default fonts (Red Hat Display + Text, latin) | 59 KB | already compressed |

One network draw took about 0.1 ms median (1440 x 900, DPR 2, desktop). Main-thread command time only, not GPU cost. Not measured on a phone.

## Useful for theme 4 (constellation to mountains)

- Mountains are one more target layout: give each node a third position along a ridge line and a second `mix`. Add more nodes through `seeded()`; the link loop is O(n²), fine up to a few hundred, then use a grid.
- Use `ambient()`-style edge placement behind reading text, and lower alpha rather than removing nodes.
- Keep text on 93 % plates (`--plate`); the network can then run behind everything without contrast problems.
- Draw anything that must line up with text in the document (SVG); use the fixed canvas only for things allowed to float.
- `LogoIntro`: the content starts one screen down, so any scroll maths must use element rectangles, not `scrollY` from zero. The corner logo settles at `scrollY = 0.7 * innerHeight`; `.li-target` gives its final place before it gets there.
- A monogram with no background square reads much better in the corner than the square variants.

## Deviations from the concept

| Concept | Built | Reason |
|---|---|---|
| White sticky header with the wordmark | `LogoIntro` with the monogram | D1 |
| Network settles within 5 s | Slow continuous drift, livelier while scrolling | D3 |
| Only the opening shows a full network | The same nodes move to the edges and stay faint behind the page | Task asked for a background that keeps drifting; opacity keeps it quiet |
| SVG hero animated by script | Canvas when moving, SVG when still | Morph and continuous drift; reusable for theme 4 |
| About: `logo-monogram.jpg` with a soft mask | Transparent vector monogram | The JPEG's navy only suits Banner night |
| Services without boxes | Near-opaque panels without borders | Text now has the network behind it |
| Cycle drawn as a 560 x 240 rounded rectangle | A rectangle that is part of the line, closed by its fourth side; two by two on phones | One continuous line through the four nodes |
| CSS `view()` timelines for the line | Script | One route across sections; same behaviour in every browser |
| Deep brand blue gradient ends at `#0c61c2` | `#0b4592` | Keeps muted and accent text readable over it |
| Sign-off | Wordmark on a small white card under the contact buttons | No light area exists (decisions.md) |

Monogram choice: `monogram-on-navy.svg` colours (lightened M, `#7f8791`) without the square. The gloss file's `#666666` M nearly disappears on the dark.

No new visible text and no new aria-labels (all drawings are `aria-hidden`).

## Needed from the shared parts

- A way to run a theme's script only on its own pages, or a documented rule that each script checks `data-theme`.
- `LogoIntro`: an exposed scroll position or event for "logo has arrived" (theme 4 will likely need it), and a focus style for its links that suits the white sheet.
- A language switch and section links for a page without a header bar; this theme has only the panel's.

## Not verified

- A real phone: smoothness, battery, the mobile address bar changing the viewport height.
- Safari and Firefox (checked only in the built-in Chromium pane).
- The pause when the tab is hidden, `prefers-reduced-motion` on a real device setting, print and forced-colours styles: written, not exercised.
- No-JavaScript view was checked with a script-blocked frame, not a browser with JavaScript turned off. The logo intro's own no-script state was not looked at separately.
- The cycle pulse was not observed (the preview pane's frame rate is too low).
- Contrast was judged from the token tables; not re-measured with a tool over the gradients and the moving network. While the hero scrolls away, faint nodes pass behind its text for a moment.
