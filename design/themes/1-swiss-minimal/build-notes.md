# Build notes: Swiss minimal

Nothing here has been built or tested. Headline widths and page weight are estimates.

## Structure

| Piece | Change |
|---|---|
| `src/styles/themes/swiss-minimal.css` (new) | Tokens, grid, all theme styling, scroll animations |
| `src/components/swiss/Figures.astro` (new) | The three small figures as inline SVG |
| `src/components/swiss/Cycle.astro` (new) | List of four steps with the drawn line and return line |
| Home page markup | Shared by all themes. Needs hooks: a wrapper per section with separate label and content parts, and an element around each tagline sentence (exists already) |
| `Base.astro` | Its button styles and the `.reveal` effect need to become themeable. This theme switches `.reveal` off, so text is never hidden |

The hero video and the About image must not be rendered at all in this theme. Hiding them with CSS could still download the video.

## Techniques

| Effect | Technique |
|---|---|
| 12-column grid | CSS Grid. Sections use the same column tracks through `subgrid`, or repeat the definition |
| Stepped headline | From 64rem: sentences start at columns 1, 3 and 5. Below that: flush left |
| Page line | A pseudo-element per section, scaled vertically, driven by a CSS view timeline |
| Dots filling in | Same timeline, scale 0 to 1 |
| Rules in Services | Horizontal scale, view timeline |
| Contact underline | Horizontal scale on a pseudo-element, after the vertical segment |

**No library is needed, and no new JavaScript.** Only the existing logo script remains.

Core of the page line. The normal state is fully drawn, and animation is added on top:

```css
.section { position: relative; }
.section-content { position: relative; grid-column: 5 / -1; }
.section-content::before {
  content: "";
  position: absolute;
  inset-block: 0;
  left: calc(var(--gutter) / -2);
  width: var(--line-width);
  background: var(--accent);
  transform-origin: top;
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .section-content::before {
      animation: draw-y 1ms linear both;
      animation-timeline: view(block 60% 39%);
    }
  }
}
@keyframes draw-y {
  from { transform: scaleY(calc(1 - var(--motion))); }
}
```

The two percentages shrink the observed area to a thin band about 60% down the screen, so the tip should stay at that height in every section. This is the first thing to prove in a prototype. Section spacing must be padding inside `.section-content`, not margin, or the line will have gaps.

**Browser support.** Chrome and Edge since version 115, Safari since 26. [InfoQ reports](https://infoq.com/news/2026/12/firefox-159-scroll-animations) that Firefox 159, released on 27 October 2026, enables it by default. The same article notes that Firefox needs a non-zero animation duration (hence `1ms`) and that `animation-timeline` must come after the `animation` shorthand. Older browsers show the finished line, which is acceptable, so no script fallback is planned.

## Effort

| Task | Hours |
|---|---|
| Tokens, font, base styling | 2–3 |
| Grid and section layouts, three screen sizes | 4–6 |
| Headline line, page line, contact turn | 3–5 |
| Figures and cycle diagram | 2–3 |
| Fine adjustment in three languages | 2–3 |
| Accessibility, browser and phone checks | 1–2 |
| **Total** | **14–22** |

This excludes the shared switching panel and the shared markup changes. Colour sets and font pairings add about 1–2 hours.

## Performance

- Expected first load is under 150 KB: one 48 KB font file, plus HTML, CSS and the inline logo. No image or video.
- Preload the Latin font file. Tune the fallback font with `size-adjust` so the large headline does not jump when Inter loads.
- **Avoid the "→" character.** In Inter's Fontsource package it is in a separate "extra" file, so one arrow triggers another download. Draw arrows instead.
- Alternative fonts load only when chosen in the panel.
- Only `transform` is animated, which is cheap on phones.

## Accessibility

- Text and meaningful graphics meet AA in all four colour sets (see `tokens.md`). Thin grey rules are decorative only.
- The visual steps do not change the reading order. The headline stays one `h1` marked as English.
- Links in text are underlined, not marked by colour alone.
- Focus: 2 px outline in `--accent`, offset 3 px; `--header-accent` in the header. The current pale `--glow` outline would be nearly invisible on white.
- Touch targets at least 44 px high, including the language links.
- The cycle stays an ordered list. The return line is decorative.

## Fallbacks

| Case | Result |
|---|---|
| No JavaScript | Complete page; line still draws, since it is CSS |
| Reduced motion | Line, dots and rules fully drawn from the start; logo static |
| Older browser | Same as reduced motion, except that the logo still animates |
| 360 px wide | One column, line in the left margin, headline about 30 px and allowed to wrap |
| Forced colours (Windows) | Line needs a border instead of a background to stay visible |
| Print | White page, line drawn |

**Navigation on phones.** The current draft hides it below 48rem. This theme would show the four links as a second header row, allowed to wrap for German. That needs no menu button or script.

## Check first in a prototype

1. Does "Real transformation." fit when it starts at column 5, between 1024 and 1440 px? If not, use one-column steps or a smaller display size.
2. Does the line stay continuous where sections meet?
3. Does the page still feel complete in a static screenshot?

## Open questions for the owner

1. Is a page without mountains or pictures acceptable, or is one image essential?
2. Is a professional portrait planned soon? This theme benefits from one most.
3. White only, or also the bolder full-blue version (set C)?
4. In Contact, show the email address itself in large type, or "Write an email"? The address is easier to copy, but it is not confirmed yet (.ch or .com).
5. Is it fine that the site looks lighter than the LinkedIn page, or should the LinkedIn banner be adapted later?
