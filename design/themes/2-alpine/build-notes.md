# Alpine: build notes

Nothing here has been built or tested; techniques and hours are proposals.

## Components

| Component | Role |
|---|---|
| `AlpineScene.astro` | Inline SVG in a fixed, `aria-hidden` container behind the page |
| `Sheet.astro` | White content panel, with a width and side option |
| `Clearing.astro` | Empty gap before a section; carries the season change |
| `alpine.css` | Tokens, sheets, scene, timelines |
| `season.ts` | Small fallback script, about 1 KB |

Texts continue to come from `src/i18n/ui.ts`. To serve all four themes, the shared home page markup needs neutral section wrappers. That decision should be made once, across themes.

## Techniques

| Effect | How |
|---|---|
| Scene behind the whole page | `position: fixed; inset: auto 0 0 0; height: var(--scene-height)`, below the content. The sky is a separate fixed full-screen layer. Both sit inside one `.scene` wrapper, which holds the season colours. Use `svh` units so a phone's address bar does not make it jump. |
| Readable text | Opaque white sheets. No transparency or `backdrop-filter`: contrast stays predictable and phones have less to draw. |
| Season change | Colour properties registered with `@property` (type `<color>`), so the browser can blend them. Each clearing defines a named `view-timeline`; `timeline-scope` on a shared ancestor lets the scene use it. |
| Parallax | `transform: translateY()` on each ridge group with `animation-timeline: scroll(root)` |
| Sheets rising | The existing `.reveal` pattern in `Base.astro`, using `--rise` and `--dur-reveal` |
| Fallback | `IntersectionObserver` sets `data-season` on the scene; colours change with a CSS transition of `--dur-season` |

The season changes are tied to the clearings, not to a percentage of the page. Section heights differ between German, French and English, so percentages would drift.

```css
@property --sky { syntax: '<color>'; inherits: true; initial-value: #eef4fa; }

@supports (animation-timeline: scroll()) and (timeline-scope: --x) {
  .page  { timeline-scope: --to-spring, --to-summer, --to-autumn, --to-dusk; }
  .clearing.spring { view-timeline: --to-spring block; }
  .scene {
    animation: to-spring 1s linear forwards, to-summer 1s linear forwards,
               to-autumn 1s linear forwards, to-dusk 1s linear forwards;
    animation-timeline: --to-spring, --to-summer, --to-autumn, --to-dusk;
    animation-range: entry 50% exit 50%;
  }
}
@keyframes to-spring { from { --sky: var(--s1-sky); } to { --sky: var(--s2-sky); } }
```

Two details matter. `forwards` (not `both`) lets each season hold until the next begins; with `both`, the last one would override all the others from the start. `animation-timeline` must come after the `animation` shorthand, and the duration must not be zero for Firefox.

### Browser support

Scroll-driven animations are in Chrome and Edge from 115, Safari from 26, and Firefox from 159, released on 27 October 2026 ([InfoQ](https://infoq.com/news/2026/12/firefox-159-scroll-animations), [WebKit](https://webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/)). Many visitors will still have older versions, so the fallback is needed. Support for `timeline-scope` specifically was not confirmed for each browser; the `@supports` test covers this.

**Libraries: none.** GSAP ScrollTrigger is useful for pinned, sequenced scenes; this theme has none.

### Calendar option

A few lines of script could set the starting season from the visitor's date and rotate the five stops. Without script the page starts in winter. The date is read locally and nothing is sent or stored.

## Performance

| Item | Estimate |
|---|---|
| Scene SVG, before compression | under 25 KB |
| Figtree variable, Latin | about 30 to 50 KB; measure at build |
| CSS and script | under 15 KB |
| Monogram (existing file, lazy-loaded) | 39 KB |
| **Total** | **about 150 KB**, against a target of 1 MB |

The colour blend is the point to watch. Transforms are cheap, but changing colours redraws the scene on every scroll frame in a clearing. Keep the registered colours on the scene, not on `:root`, so the text is not recalculated. If a mid-range phone drops below 60 fps, stack two ready-coloured scenes and fade opacity between them.

## Accessibility

- The scene is decorative and hidden from screen readers. Season names are never needed to understand anything.
- Text pairs meet AA in every season and blend (see `tokens.md`). Repeat the check in the browser with real content.
- Focus ring: 3 px brand blue with a 2 px offset; white in the footer.
- Add `scroll-margin-top` to sections, so the sticky header does not cover headings.
- Heading order, lists and links stay as in the current page.

## Fallbacks

| Situation | Result |
|---|---|
| No JavaScript | Current browsers still get seasons and parallax from CSS; older ones show the winter scene. All text is visible through the existing `noscript` rule. |
| Reduced motion | Winter scene, no blending, parallax or rising. Section labels keep their season colours. Hover movement is off too. |
| Small screens | Scene about 26% of the screen height, clearings about 35%, sheets almost full width. If the opening text is too tall to clear the ridges (long German text, landscape), it gets a white sheet as well. |
| Very wide screens | The drawing scales up to fill the width and is cropped at the top. Check that the summits stay visible at 2560 px. |
| Print | Scene hidden, sheets without shadow |

The reduced-motion rule must also switch the timelines off with `animation: none`; `--motion: 0` alone stops the movement but not the colour change.

## Effort

| Work | Hours |
|---|---|
| Drawing the ridges, trees and snow, with one correction round | 8 to 14 |
| Layout: sheets, clearings, sections, three languages | 6 to 9 |
| Season timeline, parallax, fallback script | 5 to 8 |
| Colour sets, font pairings, connection to the live panel | 3 to 5 |
| Testing: phones, browsers, contrast, reduced motion | 4 to 6 |
| **Total** | **26 to 42** |

A sensible first step is a 6 to 8 hour trial: rough ridges, two seasons and one clearing, viewed on a phone.

## Open questions for the owner

1. **How colourful may it be?** Green, gold and orange scenery (*Four seasons*), or blues only (*Glacier*)?
2. **Real or invented mountains?** Eiger, Mönch and Jungfrau are instantly Swiss but belong to one region and appear on many souvenirs. The options are these, the owner's own region, or an invented range.
3. Should the year always start in winter, or in the visitor's current season?
4. Is a longer page with open gaps acceptable, or should it be compact?
5. Is it acceptable that the LinkedIn banner's network does not appear in this theme?
