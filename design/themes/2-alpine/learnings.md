# Alpine: what was learned building it

Built 2026-12-30 in `src/themes/alpine/`: `Home.astro`, `Scene.astro` (the landscape), `ridges.ts` (geometry, build time only), `season.ts` (scroll to season), `theme.css`.

## Techniques that worked

- **Believable ridges from few points** (`ridges.ts`, `ridge()`). Hand-place the silhouette (summits, shoulders, saddles; 25 to 45 points), then add rock detail by seeded midpoint displacement. The seed keeps every build identical. Roughness 0.2 for the far rock range, 0.07 for wooded slopes.
- **Volume with flat colour** (`face()` in `ridges.ts`). A shaded face is the slice of the ridge from the previous saddle to the summit, closed by a jagged spur line going down. One translucent dark fill over it turns a flat outline into a mountain. All faces shade on the same side (left, because the sun is right).
- **Snow that sits on the rock.** A snow patch is also a ridge slice plus a hand-drawn lower edge with alternating long and short points (couloirs). It follows the outline exactly. Broad caps (`cap()`) must taper at both ends, or they read as a painted stripe.
- **Forest as texture** (`forest()`): small random triangles along a ridge line. Very cheap, and it instantly gives scale.
- **Season blend without JavaScript knowing any colour** (`season.ts`). The script writes `--sky: color-mix(in srgb, var(--s2-sky) 40%, var(--s1-sky))` and so on onto the scene. The stops stay in CSS, so a colour set switch needs no script work and no event handling for colours.
- **Seasons tied to the open gaps.** Each `[data-clearing]` element gives one unit of progress (0 to 4 in total), so the three languages with different section heights stay in step. The last range is clamped to the bottom of the page, otherwise dusk never completes.
- **Fixed scene behind content:** one `position: fixed` wrapper at `z-index: -1`, height `100lvh` (no jump when a phone's address bar hides), the SVG anchored to the bottom with `preserveAspectRatio="xMidYMax slice"` and a height in `svh`. Every land path extends to y = 760 of a 600 canvas, so parallax never shows an edge.
- **Logo first over the scene** without a white screen: `--intro-sheet: transparent` on the theme. `LogoIntro` then paints the big wordmark straight onto the sky.
- **Corner logo without a bar:** a `::before` tile on `.li-word`, sized in percentages so it scales with the logo, faded in with `--intro`.

## Pitfalls

- The new worktree had been cut from `main`, not from `themes`; it was fast-forwarded to `themes` before any work.
- Content sheets pass under the corner logo. Without its own white tile the grey lettering would sit on headings.
- A `preserveAspectRatio` "slice" scene crops the sides hard on phones (about 500 of 1600 units visible at 375 px). The sun fell outside and the blue summit sat at the edge; narrow screens get a wider SVG and a moved sun (`@media` block in `theme.css`).
- White shade over white snow looked grey-beige with a near-black blue; a mid blue (`#1c5aa6` at 16 %) looks like snow in shadow. The grey colour set needs its own `--shade`.
- The dusk moon was hidden behind the contact sheet; it moves 64 units right as dusk arrives.
- In a background browser tab the logo paint-in animation and screenshots stall. Check `document.getAnimations()` before calling it a bug.

## Measurements

| Item | Size |
|---|---|
| Scene SVG inline in the HTML | 24.9 KB, 8.3 KB gzipped |
| Whole HTML page (en) | 54.7 KB, 17.6 KB gzipped |
| CSS file (all themes share one) | 34.4 KB, 12.3 KB gzipped |
| Scripts (inline) | under 6 KB in total, shared logo and panel scripts included |
| Figtree, Latin (default pairing) | 19.5 KB |
| Monogram (About) | 2.4 KB |

One `requestAnimationFrame` per scroll event at most, nothing runs when the page is still. Colour changes repaint the whole scene while a clearing scrolls past; frame rate was **not** measured on a phone.

## Useful for theme 4 (constellation to mountains)

- `ridges.ts` is independent of this theme. The same key points can be the target positions of constellation nodes: the network's dots settle on the summits, then the fill fades in.
- The clearing-based progress in `season.ts` is a reusable "scroll story" clock: add one marker element per step, read one number from 0 to n.
- Write only ratios from script and keep colours in CSS (`color-mix`).
- Near-opaque sheets make contrast independent of whatever moves behind; no `backdrop-filter` needed.
- `LogoIntro` can sit on any background with `--intro-sheet: transparent`; the content starts one screen down, so the first screen shows only logo and scenery.

## Deviations from the concept

| Deviation | Reason |
|---|---|
| Season blend by a small script instead of CSS view timelines with `@property` | One code path for all browsers; colour sets switch for free. Without JavaScript the scene stays in winter. |
| Winter scene and no blending with motion off | As the build notes say; section labels keep their season colours |
| No sticky white header. Section links and language links sit at the top of the opening sheet and scroll away | Decision D1 |
| Corner logo stays the **wordmark**, on a small white tile, at every season; no monogram swap | The sky stays light in all sets (grey lettering 4.8:1 or better at dusk); the tile covers the case of content passing underneath |
| Hero text on a white sheet, not directly on the sky | Task rule: text only on sheets |
| Sizes: scene 66svh (54svh on phones) instead of 26 to 42svh | At the smaller size the range read as a strip, not a landscape |
| About uses `monogram-on-navy.svg` instead of the JPEG | Vector, 2.4 KB instead of 39 KB |
| An extra middle range between the far and blue ridges, and two snow-free spurs of forest | More depth; less like a chart |
| Footer has no dark-ground morph: it is a solid dark blue band that covers the bottom of the scene | Matches the dusk ground colour, simpler |

English-only aria-labels added: `Main`, `Language` (as on the current home page).

## Needed from the shared parts

- `LogoIntro`: a way to set the large logo's vertical position and a corner backing, instead of overriding `.li-word` from the theme.
- Nothing else.

## Not verified

- Real devices, Safari and Firefox; frame rate on a mid-range phone.
- JavaScript switched off in a browser (checked only that the delivered HTML hides nothing).
- The device reduced-motion setting itself (checked through `?motion=off`).
- Print.
