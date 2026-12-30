# Review of themes 1 to 3

Reviewed 2026-12-30 on branch `themes` at `a2aaf04`, against [build-contract.md](build-contract.md), [decisions.md](decisions.md) and each theme's concept. No code was changed. Checked in the built-in Chromium pane (1440 x 900, 1024 x 768, 390 x 844, 360 x 740) and by reading the code. A separate copy of the repo was built with `astro build`: 16 pages, no errors or warnings.

| Theme | Contract | D1 logo first, no bar | D3 movement | Concept fidelity | Switching | Robustness |
|---|---|---|---|---|---|---|
| 1 Swiss minimal | OK | Needs fixing (headline cut by the logo cover) | OK | OK | OK | Needs fixing (invisible focus ring in one colour set) |
| 2 Alpine | Minor issues | Minor issues (no bar, but see robustness) | OK | Minor issues | OK | Needs fixing (logo tile covers text on phones and tablets) |
| 3 Connected network | Minor issues | Minor issues | OK | Minor issues | OK | Needs fixing (no language switch on the page) |

Severity: **must fix** = breaks a contract rule or a decision; **should fix** = a visitor would notice; **nice to have** = polish.

## Theme 1: Swiss minimal

### Findings

1. **Must fix. The logo cover cuts the headline while scrolling (desktop).** `src/themes/swiss-minimal/theme.css:436-446` and `:524-527` (`.sm-mask`). See "Known flaw" below.
2. **Must fix. The logo's focus ring is invisible in colour set C (Poster), and weak in D (Ink).** `theme.css:109-110`, `/themes/swiss-minimal/de/?colors=c`. After one Tab press the focused logo link has outline `rgb(255,255,255)` on the arrival sheet `rgb(255,255,255)`: 1:1. After docking the 3 px offset still falls inside the white tile (12 px padding). In D the ring is `#6aa9ee` on white, about 2.5:1. Fix: `[data-theme="swiss-minimal"] a.li-link:focus-visible { outline-color: #0c61c2; }`, because this link always sits on white.
3. **Should fix. The line appears before the logo it starts from.** `theme.css:204-205`. At `--intro` 0.78 the first bracket of the line stands alone in the left margin while the logo is still larger and higher up. The two only meet at `scrollY` = one viewport height. Fix: fade the pieces before the first dot in with the docking, for example `opacity: calc((var(--intro, 1) - 0.9) * 10)` on `.sm-from-p`, `.sm-from-turn`, `.sm-into-first` and `.sm-past-top`.
4. **Should fix. On phones the logo link stays in the tab order after it has scrolled away.** `theme.css:460-462`. It is `position: fixed` with a negative `translate`, so the browser cannot scroll it into view; Shift+Tab would put focus on something off screen. Found by reading the code, not reproduced. Fix: `.li-link:focus-visible { translate: 0 0; }`.
5. **Nice to have. On phones the cycle's return line is complete before the last stop.** 390 px, German: the loop around the four stops was fully drawn while "Anpassung" was still hollow and its segment missing. `line.ts:48-50` shows the loop as soon as the tip is 200 px past its top. Fix: for type `loop`, use `passed >= item.length`.
6. **Nice to have. The arrowhead touches the first stop's dot on phones.** `theme.css:364-374`. Move it up by about 4 px.

### Contract

All selectors are scoped. No files outside the theme folder and its `learnings.md`. Links use `base`; mail and LinkedIn come from `contact`. Script runs only if `main.sm-page` exists. Visible text not from `t`: the copyright line and the numerals 01 to 05. English aria-label: `Languages`.

### Concept, element by element

| Element | Status | Note |
|---|---|---|
| White header with rule | Changed | D1. Sound |
| 12-column grid, labels 1-4, content 5-12, line between | Done | |
| Stepped tagline with dots and right-angle line | Done | Fits at 1024 and 1440 px in all three fonts |
| Services as ruled index | Done | |
| Three line figures | Done | |
| Four-step cycle with return line | Done | Findings 5 and 6 on phones |
| Large About text, empty label column | Done | |
| Line ends as underline of "Write an email" | Done | Completes at the bottom of the page in every case seen |
| Footer on the same columns | Done | |
| Phone: one column, line in the margin | Done | |
| Line draws at about 60 % of the screen, dots fill, rules draw once, reversible | Done | By script instead of CSS timelines. Sound: the path has to draw in order |
| Text never moves or fades | Done | |

## Theme 2: Alpine

### Findings

1. **Must fix. The logo tile covers text on phones and tablets.** `theme.css:354-366`, `/themes/alpine/de/`. At 390 px the tile spans x 14 to 154 and y 10 to 49 and never leaves, while the sheets are nearly full width. At `scrollY` 3290 it covers the upper half of the heading "Vom Ist zum Soll"; at 960 it covers the language links. At 1024 px, 14 of 30 text blocks start in the tile's column. The contract says no text over text. Fix: below about 80rem let the docked logo scroll away with the page, as theme 1 does below 64rem (`--sm-away`), ideally through the shared `LogoIntro` option proposed below. At 1440 px the tile only touches the sheet's edge and hides nothing.
2. **Should fix. The tagline breaks into four lines at 1440 px.** `theme.css:37` and `:249`. "Real / transformation." wraps in all three font pairings: 68 px type in a 576 px text column. At 1024 px it fits on one line. This is the main statement of the page. Fix: widen the sheet (`.al-hero .al-sheet { max-width: 48rem }`) or cap `--text-display` at about 3.75rem. On phones it also wraps at 360 and 390 px; `min(var(--text-display), 8vw)` with `white-space: nowrap` per sentence, as theme 3 does, would fix that. Check each font after the change.
3. **Should fix. Language links drop the chosen colours, fonts and motion.** `Home.astro:36`. Theme 1 keeps them (`line.ts:91-93`). With `?motion=off` chosen, changing language on the page turns movement back on. Fix with the shared links component below.
4. **Should fix. Shared token names are missing.** The contract asks for `--surface`, `--heading`, `--text-muted`, `--border`, `--accent-contrast`. Alpine defines `--bg`, `--text` and `--accent` but uses `--sheet`, `--ink-soft`, `--rule` for the rest. Fix: add the shared names as aliases.
5. **Nice to have. `season.ts` has no `data-theme` guard.** `season.ts:7-10, 83-87`. Only `update()` returns early without a scene; listeners and observers are always installed. No effect today (see "Leaks"), but the contract asks for it. Wrap the file in `if (scene) { … }`.

### Contract

All selectors scoped, no files outside the theme, links and contact data correct. Visible text not from `t`: copyright line, numerals, and `DE` `FR` `EN` (full names in `title`). English aria-labels: `Main`, `Language`.

### Concept, element by element

| Element | Status | Note |
|---|---|---|
| White header bar | Changed | D1. Sound |
| Winter opening, range in the lower third | Changed | Scene is 66svh, not 26-42. Sound: it carries the first screen |
| Tagline large on the sky | Changed | On a white sheet. Sound for contrast, but it hides much of the range and causes finding 2 |
| One ridge always brand blue | Done | `#0c61c2` in every season and set |
| Services, spring, one ruled sheet | Done | |
| Approach, summer, ridge-shaped four-step line | Done | |
| About, autumn, sheet to the right, small monogram | Done | Vector instead of JPEG. Sound |
| Contact, dusk, moon, snow returns | Done | Dusk completes at the page end |
| Ground turns into the footer | Partly | A solid band in the same colour as the dusk ground; reads as intended |
| Seasons change only in the clearings | Done | |
| Parallax 8 to 48 px, sheets rise, nothing idle | Done | |
| Monogram replaces the wordmark at dusk (decisions.md, optional) | Missing | Sound: the tile makes it unnecessary, and the grey measures at least 4.68:1 on every sky |

## Theme 3: Connected network

### Findings

1. **Must fix. The page itself has no way to change language.** `Home.astro`. The only language links are in the staging panel, which is to be removed after the choice; without JavaScript there is no switch at all, because the panel is hidden then. Section links are missing too. The builder names this under "Needed from the shared parts". For the side-by-side comparison it is tolerable. Fix: plain light text links at the top right of the opening, scrolling away with it; decisions.md describes the same for theme 4.
2. **Should fix. The line hangs in the air during the opening.** `thread.ts:55-69`. At `scrollY` 300 a pale vertical line runs down the left margin through the half-faded sheet, while the logo is still large and elsewhere. decisions.md says the line leaves the "p" as the sheet lifts. Fix: `.cn-thread { opacity: calc((var(--intro, 1) - 0.85) / 0.15); }`.
3. **Should fix. The monogram's blue "p" is weak in "Deep brand blue".** `assets/monogram-dark.svg`. `#0c61c2` measures 2.65:1 on the page and 2.03:1 on the Approach band (3.28 and 2.76 in "Banner night"). Logos are exempt from WCAG, but D1 chose the monogram for legibility. Fix: in this set use the colours of `monogram-on-blue.svg` without its square.
4. **Nice to have. The corner logo leads to a different place than in the other themes.** `Home.astro:27` sets `id="top"` on the content, one screen down. A click ended at `scrollY` 900 instead of 0. Arguably better, since the visitor does not land on a white screen. Decide once for all themes.
5. **Nice to have. The network keeps drawing behind the opaque arrival sheet.** Skip drawing while `data-intro="start"`.

### Contract

All selectors scoped; the one `@keyframes` is prefixed. No files outside the theme. Script guarded by `data-theme`. DPR capped at 2. Tokens re-read on `themepanel:change`. Measured with a counter on `clearRect`: 30 draws per second when calm, 0 when the page is hidden (simulated), 0 with motion off. Minor issue is finding 1.

### Concept, element by element

| Element | Status | Note |
|---|---|---|
| White sticky header | Changed | D1. Sound |
| Opening: tagline left, about 16 nodes in three depths, beams | Done | Eight nodes above the text on phones |
| Line from the logo to the email button | Done | Finding 2 during the opening only |
| Services on an angled line, 1/3/5 above, 2/4 below, vertical under 1024 px | Done | On panels instead of without boxes. Sound: the network passes behind |
| Approach: lighter band, "is to should" drawing | Done | |
| Closed four-node cycle, one pulse | Done | Pulse seen once at 390 px |
| About: text left, monogram right, two lines stopping short | Done | |
| Lines converge on one node above "Let's talk" | Done | |
| Only the opening shows a full network | Changed | Faint nodes stay at the edges. Sound, follows D3 |
| Network comes to rest | Changed | D3 |
| One bright glow per screen | Partly | The hero's bright node and the line's current node can both show near the opening. Acceptable |
| Wordmark on a white card at the end | Done | As decisions.md suggests |

## Switching: what was measured

**Colour sets.** All 11 sets change the tokens. Lowest contrast found over all text on each German page (AA: 4.5, or 3 for large text). Nothing fails.

| Set | Lowest text | h2 |
|---|---|---|
| 1 White / Paper / Poster / Ink | 5.99 / 5.50 / 4.87 / 7.69 | 17.87 / 16.12 / 5.99 / 17.33 |
| 2 Four Seasons / One day / Glacier / Granite | 5.06 / 5.74 / 5.74 / 5.74 | 15.48 in all |
| 3 Banner night / Graphite / Deep brand blue | 5.99 / 5.99 / 7.20 (English page) | 15.57 / 15.80 / 12.39 |

Theme 3's opening text has no panel, so it was measured against the live canvas pixels, with an estimated 35 % of the gradient's end colour on top: lowest 6.21:1 for the introduction and 6.61:1 for the blue tagline line, both while the network passes behind (`scrollY` 1300).

Theme 2's grey logo lettering on the sky, sampled every 94 px of scroll: lowest 4.83 / 4.74 / 4.68 / 4.80, always at dusk.

**Brand blue.** Recognisable in every set. In set D of theme 1 it appears only in the logo; in set C it is the page.

**Fonts.** All 9 pairings change the computed font family and load on demand. A fresh page loaded only its default fonts.

**Motion.** Off: no running animations, no canvas, nothing hidden, no reserved arrival screen in any theme. Subtle against full: in theme 3 confirmed by measurement that both move, with half amplitude and 0.55 speed in the code; in themes 1 and 2 from the code only (line tip at 92 % instead of 60 % of the screen; half parallax and rise). Switching motion in the middle of theme 3 moved the text by at most 12 px.

## Robustness: what was checked

- **Narrow screens:** at 360 px, German and French, all fonts: `scrollWidth` equals the window width, and no text runs outside its box. Exception on overlap: theme 2, finding 1.
- **Keyboard:** order follows the page, then the panel. Every stop has a visible outline, except theme 1, finding 2. One tab stop on the logo when JavaScript runs.
- **Without JavaScript** (sandboxed frame): nothing hidden and no arrival sheet in any theme, at 1440 and 390 px. In themes 1 and 2 the logo then has two tab stops, the link and the SVG (shared fix below).
- **Console:** no errors from the themes.
- **Panel on phones:** the closed button covers no primary button at rest in the views checked. It covers the end of a text line now and then while scrolling.
- **Panel focus ring (nice to have):** blue `#0c61c2` around the round button cannot be seen on theme 1's blue page. Add a white outer ring in `ThemePanel.astro`.

## Leaks between themes

No visible leaks: no foreign canvas, class, background or font on any theme page.

- **Scripts:** the note that all theme scripts are bundled into every theme page does not hold for the production build with Astro 5.18.2. Each page contains only its own theme's script. Keep the guards anyway; they cost nothing.
- **CSS:** this is shared. Every theme page, and the overview, loads one file of 104 KB (35 KB gzipped). About 50 KB of it is 59 `@font-face` rules. Scoping keeps it harmless; it is only weight.

## Known flaw: the docked logo's cover clips the tagline (theme 1)

**Reproduced** at 1440 x 900. The cover (`.sm-mask`) is page-coloured, spans columns 1 to 4 and grows to about 84 px high. The headline steps across columns 1 to 8, so the cover hides only part of a sentence:

- `scrollY` 1040: the top half of "Mindset shift." is cut off up to column 4; "ft." stays whole beside it.
- `scrollY` 1150: "Conn" is sliced horizontally; "ecting dots." is intact.

It happens during the first real scroll and hits the largest type on the page, so it looks like a rendering error. Section labels do not suffer: they lie entirely inside columns 1 to 4 and disappear cleanly.

**Proposed fix: let the logo leave with the opening, then return.**

1. While the opening is on screen, the docked logo and its cover scroll away with the header row they belong to. The mechanism exists: apply the `translate: 0 calc(-1 * var(--sm-away))` rule (`theme.css:458-462`) at all widths.
2. Once the headline has passed the top, set a class from `line.ts` (for example `sm-past-opening`, when `scrollY` exceeds the bottom of the `h1`). On wide screens this class removes the translate and fades logo and cover in within 200 ms.

Nothing is ever cut, the logo is back for the rest of the page, and there is no strip across the page. If that is too much, step 1 alone solves the flaw. Rejected: a full-width cover (a header bar), a tile only around the logo (still cuts letters), hiding the headline early (text would fade, which the concept rules out).

## Shared optimisations, by value

1. **`LogoIntro.astro`: cover what all three themes worked around.**
   - Prop `after?: 'stay' | 'leave' | 'leave-narrow'`: whether the docked logo scrolls away. Solves theme 2, finding 1, and step 1 above. Must include the focus rule from theme 1, finding 4.
   - Hooks `--intro-backing` (tile colour, default transparent) and `--intro-start-y` (default 50 %), replacing overrides in themes 1 and 2.
   - A property `--intro-docked` (0 to 1 over the last part of the way) and an event `logointro:phase` with `{ phase }`, so lines and backgrounds can wait for the logo.
   - Focus colour `#0c61c2` by default. Remove the SVG's `tabindex` in the markup rather than by script.
2. **`src/lib/network/`: the network from theme 3, made general.** Needed by theme 4.
   - Reusable as is: `seeded()`, `paintSprite()`, `refreshColours()`, the clock and scroll energy in `tick()`, start/stop on visibility and motion, `onFrame()`, DPR cap, distance-based links.
   - Must change: `network.ts` imports its own layouts and knows one blend driven by one frame element. Proposed: `createNetwork(canvas, { layouts, blend, links, dprMax })`. `layouts` is a list of target positions; `blend()` returns the weight per layout for the current progress; `links` adds fixed edges that cross-fade with the distance links.
   - Also: drift must fade out with the mountain weight; strokes should be grouped into 4 to 5 opacity steps (today one `stroke()` per link, fine for 16 nodes, not for 170); point objects should be reused rather than created per frame; an `opacity` input and a full stop after the merge.
3. **`src/lib/scroll-story.ts`: one scroll clock.** Three versions exist (`line.ts`, `season.ts`, `thread.ts`), each with its own measuring, resize, font and panel handling. Proposed: `createStory(markers, { onProgress })`, giving a number from 0 to n from marker elements, clamped at the page end as in `season.ts`, with `ResizeObserver`, one `requestAnimationFrame` and `themepanel:change` built in.
4. **`src/components/PageLinks.astro`: section and language links without a bar.** Props `lang`, `t`, `themeId`, `show?: 'all' | 'languages'`, `format?: 'name' | 'code'`. Unstyled markup, `base` prefix, `aria-current`, and it keeps the query string. Solves theme 3, finding 1, and theme 2, finding 3.
5. **Split `registry.ts`.** The panel and the overview need only `meta.ts`, but importing the registry pulls in every `Home.astro` and its CSS. Move the `Home` glob into the route. To split the CSS per theme as well, each theme needs its own route file.
6. **`src/lib/theme-state.ts`.** `motion()`, `onThemeChange(fn)`, `readTokens(names)`. Small, but repeated in every script.
7. **`src/lib/reveal.ts`.** Themes 2 and 3 have the same observer; use Alpine's version, which marks only what is below the fold and shows a section at once on keyboard focus.
8. **Move `monogram-dark.svg` to `src/assets/monogram/`** as the transparent variant for dark pages; theme 4 needs it.

## Not verified, and why

- Real phones, touch scrolling, battery and frame rate; Safari and Firefox: only the built-in Chromium pane was available. It throttles frames, so no smoothness judgement was possible.
- The device's reduced-motion setting: only `?motion=off` was tested. The code maps one to the other.
- Pause in a hidden tab: tested by overriding `document.hidden`, not by hiding a real tab.
- JavaScript off: tested in a sandboxed frame, not with the browser setting.
- Print, forced-colours mode and screen readers.
- Every colour set and font pairing was measured, but not every combination was looked at. French was checked for overflow only. Hover states were not checked.
- Contrast on theme 3's hero includes an estimated share for the gradient, because the page's final pixels cannot be read from script.

## Fix round

2026-12-30, branch `themes`. "Browser" means the built-in Chromium pane in the background, at the reviewer's viewport unless stated; the big logo's paint-in animation was finished by script where the pane had stalled it.

| Finding | Status | What was done, or why not | How verified |
|---|---|---|---|
| T1.1 cover cuts the headline | fixed | `after="leave"`: logo and cover leave with the opening; at 64rem and wider they fade back once the headline has passed the top (`data-intro-return`) | Browser 1440 x 900, scrollY 1040 (headline whole) and 1450 (logo back) |
| T1.2 invisible focus ring | fixed | `LogoIntro` default ring is `#0c61c2`, scaled so it stays 3 px; theme overrides removed | Browser, `?colors=c`, Tab on arrival and while docking |
| T1.3 line before the logo | fixed | first pieces fade in over the last 10 % of `--intro` | Browser, `?fonts=3` at `--intro` 0.78: no line |
| T1.4 logo off screen in tab order | fixed | focus clears the translate | Browser 390 x 844, Shift+Tab far down the page: logo appears with ring |
| T1.5 return line early | fixed | loop draws when the tip has passed its whole height | Code; the finished state was seen at 390 |
| T1.6 arrowhead touches the dot | fixed | moved up 4 px | Browser 390 |
| T2.1 tile covers text | fixed | `after="leave" leaveBelow="86rem"`. 86rem rather than 80rem: at 1280 the tile still reaches past the sheet's text edge | Browser 390 at scrollY 960 and 3290; measured at 1024, 1280 (leaves), 1376, 1440 (tile ends left of the text) |
| T2.2 tagline in four lines | fixed | one sentence per line, size follows the sheet's width, one divisor per font pairing (about 63 px at 1440 in Figtree, was 68) | Browser 1440, all three pairings; 390 |
| T2.3 language links drop settings | fixed | `keepSettings()` | Link's query read back |
| T2.4 shared token names | fixed | aliases added | Code |
| T2.5 `season.ts` guard | fixed | wrapped in `if (scene)` | Build; dusk at page end, reset on motion off |
| T3.1 no language switch | fixed | plain section and DE / FR / EN links at the top right of the opening, no bar, scrolling away with it. English aria-labels `Main`, `Language` | Browser 1440, 1024 (fr), 390 (de, en) |
| T3.2 line in the air | fixed | thread fades in over `--intro` 0.85 to 1 | Browser 1440, scrollY 300 |
| T3.3 weak blue "p" | fixed | new `assets/monogram-reversed.svg` (on-blue colours, no square) in "Deep brand blue", swapped at docking because the arrival sheet is white. "Banner night" keeps the dark monogram, as suggested | Browser, `?colors=deep-brand-blue`, corner and About |
| T3.4 corner logo target differs | left open | owner's choice for all themes; unchanged | |
| T3.5 drawing behind the sheet | fixed | no draw while `data-intro="start"` | Code |
| Two tab stops without JavaScript | fixed | `Untabbed.astro` removes the SVG's `tabindex` at build time. | Sandboxed frame without scripts: no `tabindex` in any theme |
| Panel focus ring on blue | fixed | white outer ring | Code |
| Shared optimisation 1 | done | see build contract, "As built". `--intro-docked` not added: `--intro` covers it | |
| Shared optimisation 3 | partly | `shared/scroll.ts` used by themes 1 and 2. Theme 3's line is stepped by the network's frame loop and has no scroll listener, so it was not moved | |
| Shared optimisations 2, 4 to 8 | left open | 2 planned separately; the rest not in scope (4 partly met by `shared/links.ts`) | |

Regression: no horizontal scrolling at 360 and 390 px in any theme and language, with and without `?motion=off`; no console errors apart from those of the script-free test frames. Not tested: real devices, Safari, Firefox, smoothness.
