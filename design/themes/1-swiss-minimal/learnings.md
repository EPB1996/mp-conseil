# Learnings: Swiss minimal

Built 2026-12-30 in `src/themes/swiss-minimal/`: `Home.astro`, `Figure.astro`, `line.ts`, `theme.css` (`meta.ts` unchanged).

## Techniques that worked

- **The line is empty boxes placed by CSS, drawn by one small script.** Every piece is an `<i class="sm-seg is-y|is-x">` whose `::after` is the 2 px stroke, scaled by `var(--p, 1)`. The fallback is the finished state, so no JavaScript, motion off and print need no extra code. `line.ts` only measures each box's top and sets `--p`.
- **One "tip" height drives everything** (`update()` in `line.ts`): `tip = scrollY + 0.6 * viewport`. Vertical pieces fill as the tip passes them; horizontal ones over a short `data-run`, and the next vertical piece waits with `data-lag`. Dots fill at their centre. Scrolling up reverses it for free.
- **Arriving at the end of the page:** in the last 40 % of a viewport of scrolling, the tip is ramped to the bottom edge, so the email underline always completes.
- **Measure the unscaled box, scale the child.** `getBoundingClientRect` then stays correct while the line is partly drawn. A `ResizeObserver` on `body` covers fonts, language and window changes.
- **Leaving the "p":** the stem of the "p" is at 0.198 of the wordmark's width, and the logo's height is 0.212 of its width (`--stem-x`, `--logo-h` in `theme.css`). The opening section's top aligns with the viewport top one screen after arrival, so the first segment meets the docked logo exactly there.
- **Lining the grid up without measuring:** `.sm-page` is a size container, so column 5 starts at `(100cqw + gutter) / 3` and two columns are `(100cqw + gutter) / 6`. The stepped tagline and the page line both use this.
- **Logo without a bar:** on wide screens `.sm-mask`, a page-coloured box covering columns 1 to 4 only, keeps section labels from running into the fixed logo. Its height grows from the logo's foot to the full margin as the page scrolls (`--sm-away`), so the line stays visible leaving the "p". On narrow screens the docked logo uses `translate` to scroll away with the page.
- **Dark colour sets:** the wordmark is not recoloured. A white square tile (`--logo-plate`, transparent in light sets) sits behind it.
- Services rules are `::before` with `scaleX`, added once with a class; the cycle's return line fades in the same way.

## Pitfalls

- `hyphens: auto` made the browser fetch Inter's 104 KB "extra" file, because its hyphen (U+2010) lives there (Archivo's too). Fixed with `hyphenate-character: "-"`.
- A theme rule that set `width` on `.li-link` also shrank the large arrival logo. Style `.li-link` only under `:not([data-intro])` or `[data-motion="off"]`, or leave its geometry alone.
- A cover element under the logo can hide exactly the thing that should be seen leaving the logo. It cannot be fixed with `z-index` on the line: `container-type` puts the page content in its own stacking context.
- A sentence whose stroke starts late (`data-lag`) but keeps its full length leaves a gap before the next piece. Its length is the box height minus the lag.
- `min-height: 100svh` on the opening broke the line, because the last segment ended with its content. The opening is a flex column and `.sm-lead` takes the rest.
- In the in-app browser the logo paint-in and `requestAnimationFrame` can lag noticeably, so screenshots may show a half-painted or missing logo. Wait and look again before treating it as a bug.
- A new worktree may start from `main`, not from `themes`; check `git log` before reading for files.

## Measurements

Production build (`astro build`):

- Theme CSS: about 18.7 KB of rules, 4.0 KB gzipped (inside the CSS file shared by all themes, 34 KB, 8.8 KB gzipped).
- Line script: 1.6 KB minified, 0.8 KB gzipped, inlined in the page.
- Page HTML: 32 KB, 8.9 KB gzipped.
- Fonts per page: one file. Inter 49 KB, Archivo 39 KB, or Hanken Grotesk 36 KB plus Plex Mono 15 KB. No images or video.
- Scripted scroll through the whole page at 1440 x 900 in headless Chromium: 69 frames, median 8.3 ms, 95th percentile 9.1 ms (the display's frame interval, on a desktop Mac). Phones were not measured.

## Useful for theme 4 (constellation to mountains)

- Drive every scroll effect from one tip or progress value and give each element its own start and length. It keeps one rAF loop and makes reverse scrolling automatic.
- Make the CSS default the finished picture and let script only subtract from it.
- `LogoIntro`: the sheet ends at 0.7 viewport of scrolling but the content only reaches the top at 1.0. Anything that should meet the docked logo must be aligned for the 1.0 position.
- `position: fixed` covers for the docked logo need a `z-index` of `calc(var(--intro-z) - 1)`: above content, below the sheet and logo.
- For anything crossing the docked logo, decide early how it is kept legible; a column-wide cover only protects that column.
- Listen for `themepanel:change` synchronously and re-measure; `LogoIntro` changes the page height and scroll position when motion is switched.

## Deviations from the concept

- **No header bar and no rule under it** (decision D1). Navigation and languages sit in one row on the logo's line, start at column 5 and scroll away with the page. On phones they are two rows under the logo.
- **The line starts at the logo's "p"**, turns to the left margin, then reaches the first dot (decision D1).
- **Phones:** the small logo scrolls away instead of staying fixed; there is no column to hold it without covering text.
- **Sets C and D:** a white tile behind the wordmark, instead of the white header strip in `tokens.md`.
- **Scroll drawing uses a small script**, not CSS view timelines: the right-angle path through the headline needs pieces to draw in order, and this works the same in every browser.
- **Subtle motion:** the tip sits at 92 % of the screen height instead of 60 %, so the line is nearly always already there; rules start half drawn.
- **Phone cycle:** the return line is a loop around the four stops.
- The Inter font file is not preloaded, and the fallback font is not tuned with `size-adjust`.

English-only aria-label added: `Languages` (language list).

## Needed from the shared parts

- `LogoIntro`: an option for the corner logo to scroll away after docking (on phones), and a hook for a backing tile. Both are worked around in `theme.css`.
- `Logo.astro`: it is focusable itself until `LogoIntro`'s script runs, so without JavaScript there are two tab stops on the logo.
- A real site needs routes for the language links; they point to `/themes/swiss-minimal/<lang>/`.

## Not verified

- **Known limitation:** on wide screens, while the tagline scrolls past the top, the docked logo's cover clips the first sentences where they cross columns 1 to 4, leaving the ends visible beside the logo. A full-width page-coloured strip would fix it but acts like a header bar, which D1 rules out.
- Safari, Firefox and real phones; touch scrolling.
- Forced-colours mode and printing (rules written, not viewed).
- A screen reader.
- Colour sets and font pairings were sampled in combinations, not every one in every language and width.
