# Learnings from themes 1 to 3, for theme 4

Consolidated from the three per-theme `learnings.md` files and the [review](review.md), 2026-12-30. The per-theme files stay as the detailed record. Paths are relative to `src/`.

## Start here for theme 4

1. Read the concept, then [decisions.md](decisions.md): D1 (logo first, required), D2 (pink dawn), D3 (no pause button). D3 overrides the pause button in the theme's `build-notes.md` and `concept.md`; `LogoIntro` replaces the intro described there.
2. Build the still version first: network drawing, wireframe, photo as three stacked layers. It is also the version for motion off and for no JavaScript.
3. Settle the shared parts first: `LogoIntro` options, the general network module, the scroll clock (review, "Shared optimisations" 1 to 3).
4. Use `<LogoIntro mark="monogram" monogramSrc={…} />` with `themes/connected-network/assets/monogram-dark.svg`. For the wordmark at the end use `assets/logo.svg` as an `<img>`, never a second `<Logo />`.
5. Put one marker element per story step in the page and derive progress from the markers, not from a percentage of the page.
6. Put plain-text language links on the page itself; the panel is staging only.
7. Trace the ridge on `design/themes/4-constellation-to-mountains/assets/gadmertal-dawn-ridges.jpg` and use one cover formula for photo and canvas (theme 4 `build-notes.md`, section 8).
8. Measure the grey wordmark on the actual dawn pixels before placing it. It needs a light area: it reaches only 2.9:1 on navy.
9. Check German at 360 and 390 px, 1024 px, motion off, no JavaScript, and the focus ring on both the white sheet and the dark page.

## Techniques that worked

### Scroll-linked motion

| Technique | Code |
|---|---|
| One "tip" height drives everything: `tip = scrollY + 0.6 * viewport`. Each element has its own start and length, so scrolling back reverses for free | `themes/swiss-minimal/line.ts` |
| Story clock from marker elements: each gives one unit of progress (0 to n), so languages with different section heights stay in step | `themes/alpine/season.ts` |
| Let the last step finish at the page end: clamp its range to the maximum scroll, or run the tip to the bottom edge over the last 40 % of a screen | `season.ts`, `line.ts` |
| Script writes only ratios; colours stay in CSS: `--sky: color-mix(in srgb, var(--s2-sky) 40%, var(--s1-sky))`. Colour sets then switch without script | `season.ts` |
| Scroll energy: scrolling adds to a value that decays with `exp(-dt * 1.8)` and speeds up the drift clock | `themes/connected-network/network.ts` |
| Path that also runs sideways: sample it once, keep the running maximum of y, find the drawn length by binary search | `themes/connected-network/thread.ts` |

### Network on canvas (`themes/connected-network/network.ts`)

- Nodes are 0 to 1 inside an element that CSS places; the canvas reads its rectangle at each draw.
- Morph by giving each node a second position and one eased mix value. Mountains are a third position.
- Links by distance, with opacity falling to zero at the limit, so none pop in or out.
- Glow from a gradient painted once into a small canvas and stamped. No blur filters.
- One animation frame loop for everything (`onFrame`), half rate when calm, stopped when hidden or motion is off, pixel ratio capped at 2.
- The same data renders the still SVG at build time (`HeroNet.astro`).

### Mountains (`themes/alpine/ridges.ts`)

- Hand-place 25 to 45 points per silhouette, then add seeded midpoint displacement: roughness 0.2 for rock, 0.07 for wooded slopes.
- Shaded faces and snow are slices of the same ridge, so they always fit it. Shade one side only.
- For theme 4 the ridge must come from the photo. `ridges.ts` is useful for extra detail between traced points and for the fallback drawing.

### Layers and layout

- Fixed background: `position: fixed`, height `100lvh`, so a phone's address bar does not make it jump. Extend artwork past the edges that parallax can reveal.
- Things that must line up with text belong in the document as SVG. The fixed canvas is only for things that may float.
- Make the finished picture the CSS default and let the script only take away from it. No JavaScript, motion off and print then work without extra code.
- Grid positions without measuring: container units (`100cqw`), see `.sm-page` in `themes/swiss-minimal/theme.css`.

## Text over moving or illustrated backgrounds

- Put body text on a near-opaque panel. 93 % (`--plate`, theme 3) keeps contrast independent of what moves behind: lowest 7.2:1 for text on panels there. Theme 4 plans 86 %; measure it over the brightest sky.
- Do not use `backdrop-filter`. It is not needed at these opacities.
- Move dots to the edges and lower their opacity behind reading text (theme 3: down to 38 %), rather than removing them.
- Large opening text can stand without a panel if the network is dim behind it. Measured in theme 3 against the live canvas: 6.2:1 or better in all three sets.
- Change background colours only in gaps without text (Alpine's clearings).
- Fade a background with a mask on a `::before` layer. A mask on the section also fades its buttons.
- Colour contrast tables miss moving backgrounds. Read canvas pixels under the text at several scroll positions.

## The logo intro and how to hook into it

- It reserves one viewport height. Content therefore starts one screen down: use element rectangles in scroll maths, never `scrollY` from zero.
- **Two positions matter.** The logo is docked at `scrollY` = 0.7 viewport heights; the content reaches the top at 1.0. Anything that should meet the logo must be aligned for 1.0.
- `--intro` runs 0 to 1 on `<html>`; write `var(--intro, 1)` so it works without JavaScript. `data-intro` is `start`, `moving` or `done`.
- `.li-target` gives the logo's final box before the logo arrives.
- With motion off there is no sheet and no reserved screen; the page height changes when motion is switched. Re-measure on `themepanel:change`.
- **Do not show anything attached to the logo before it docks.** Themes 1 and 3 both show a line hanging in the air during the journey. Fade it in over the last 10 to 15 % of `--intro`.
- **Decide what the docked logo does over content.** On desktop, a free corner is enough. On phones and tablets, either keep a rail free (theme 3: 3.5rem padding) or let the logo scroll away (theme 1). Alpine's fixed tile covers headings there.
- A partial cover under the logo cuts anything wider than itself (theme 1's headline).
- The focus ring needs a colour that works on the white sheet: brand blue, not the theme's light accent.
- Any size or position rule on `.li-link` also affects the large arrival logo. Limit it to the static state (`:not([data-intro])` or `[data-motion="off"]`).
- `--intro-sheet: transparent` shows the scene behind the big logo instead of white.
- Covers for the docked logo: `z-index: calc(var(--intro-z) - 1)`.
- `href="#top"` goes to the very top unless the theme gives another element that id (theme 3 does, one screen down).

## Pitfalls

| Pitfall | Fix |
|---|---|
| `hyphens: auto` loads an extra font file of about 100 KB for the hyphen (Inter, Archivo) | `hyphenate-character: "-"` |
| The "→" character does the same in Inter | Draw arrows |
| `preserveAspectRatio` "slice" or a cover crop removes the sides on phones (about 500 of 1600 units left at 375 px) | Check where the key summit falls; widen or shift on narrow screens |
| Rounded line corners leave stubs at nodes | No rounding at nodes |
| `nowrap` headline overflows its column at 1024 px; a fixed size wraps at 1440 px | Tie the size to the column width, per font pairing |
| Layout chosen by element width picks the phone version on small desktops | Choose by shape |
| A paused or late line segment leaves a gap | Its length is the box height minus the delay |
| Fixed elements moved off screen stay focusable | Bring them back on `:focus-visible` |
| Language links lose the panel's settings | Keep `location.search` |
| Brand blue is weak on mid blues: 2.0:1 on `#0a3372`, 2.8:1 on `#0d1f38` | Reversed monogram colours there |

**Bundling, corrected:** two notes say every theme's script runs on all theme pages. In the production build (Astro 5.18.2) each page gets only its own script. The CSS file is shared by all theme pages and the overview. So scoping CSS is essential; the `data-theme` guard in scripts is cheap insurance.

### Testing in the built-in browser pane

A pane in the background delivers animation frames only now and then, and its animation clock can stand still. Symptoms: missing logo, half-drawn lines, colours that seem stuck after switching a colour set, an empty canvas.

- Take two screenshots before judging; each one lets frames through.
- Before reading computed colours, switch transitions off with an injected style.
- For canvas checks, replace `requestAnimationFrame` with a `setTimeout` version in the test page.
- To test without JavaScript, load the page in an `<iframe sandbox="allow-same-origin">`.

## Measurements

| Item | Theme 1 | Theme 2 | Theme 3 |
|---|---|---|---|
| Page HTML, gzipped | 8.8 KB | 17.6 KB (25 KB of drawing, uncompressed) | 9.3 KB |
| Theme script, gzipped | 0.8 KB | not measured alone | 4.1 KB |
| Default fonts | 49 KB | 20 KB | 59 KB |

- Shared CSS file: 104 KB, 35 KB gzipped; about half is `@font-face` rules.
- Theme 3 draws 30 times a second when calm, 0 when hidden or off. One draw took about 0.1 ms on a desktop (builder's figure, 16 nodes, GPU cost not included).
- No theme has been measured on a phone. Theme 4 has the most to lose there, so test it on one early.

## What theme 4 can take from theme 3's network

| Part | Status |
|---|---|
| Seeded random, glow sprites, colour reading, clock and energy, start/stop, frame hook | Reuse as is |
| Node layouts | Pass them in; today they are imported directly |
| One mix from one frame element | Replace with weights per layout, driven by the scroll clock |
| Links by distance | Keep for the loose network; add fixed ridge edges and cross-fade |
| One `stroke()` per link, new point objects per frame | Group strokes by opacity and reuse arrays for 75 to 170 dots |
| Constant drift | Multiply by (1 - mountain weight), so the finished range stands still |
| Endless loop | Stop after the merge, restart when scrolling back |

Match dots to ridge points by sorting both from left to right; otherwise they cross the whole screen.

## Fix round, 2026-12-30

Newer than the sections above where they differ.

- `LogoIntro` now has options for everything the themes used to override (build contract, "As built"). Do not style `.li-*` classes. Theme 4 will likely want `mark="monogram"`, `--intro-focus` for the dark page and, if the corner is not free on phones, `after="leave"`.
- Use `themes/shared/scroll.ts` for scroll progress and `themes/shared/links.ts` for language links. With motion off `onScroll` calls only `still`, so put the finished state back there.
- A tile or ring on a scaled logo link is scaled with it. The tile is therefore a separate unscaled element; the ring width is divided by the current scale.
- `--intro-mono-image` (CSS `content: url()`) swaps the monogram per colour set. Swap only at `data-intro="done"` if the new one is too pale for the white sheet. `themes/connected-network/assets/monogram-reversed.svg` is the version for mid and brand blues.
- A one-line-per-sentence tagline: `container-type: inline-size` on the panel and `min(size, 100cqi / N)`, where N is the longest sentence's width in ems, per font.
- Testing: an empty or half-painted big logo in a background pane is the stalled paint-in animation; run `document.getAnimations().forEach(a => a.finish())` before the screenshot.
