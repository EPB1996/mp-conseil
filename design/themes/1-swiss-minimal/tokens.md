# Design tokens: Swiss minimal

Names follow the shared list in `../README.md`. Names marked + are added by this theme. Contrast ratios were calculated with the WCAG 2.1 formula. AA needs 4.5:1 for text, and 3:1 for large text and meaningful graphics.

## Colours (default set A, "White")

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--bg` | `#ffffff` | Page | |
| `--bg-alt` | `#f4f6f8` | Rarely used; staging panel, code | |
| `--surface` | `#ffffff` | Same as page; this theme has no cards | |
| `--heading`, `--text` | `#111820` | Headlines, main text | 17.87 on bg |
| `--text-muted` | `#4d555e` | Descriptions, navigation, footer | 7.56 on bg, 6.98 on bg-alt |
| `--accent` | `#0c61c2` | Line, dots, links, main button | 5.99 on bg, 5.53 on bg-alt |
| `--accent-contrast` | `#ffffff` | Text on the blue button | 5.99 on accent |
| `--accent-hover` + | `#084a96` | Button and link hover | 8.64 with white |
| `--border` | `#d5dae0` | Thin rules | 1.41, decorative only |
| `--border-strong` + | `#7c8591` | Edges that carry meaning | 3.74 on bg |
| `--header-bg` + | `#ffffff` | Header strip | Logo grey 5.74, logo blue 5.99 |
| `--header-text` + | `#4d555e` | Navigation | 7.56 on header |
| `--header-accent` + | `#0c61c2` | Current language, hover, focus in header | 5.99 on header |

The logo grey `#666666` is reserved for the logo.

**The header stays white in every colour set.** The logo may not be recoloured, and its colours fail on dark or blue: grey on the Ink background is 3.30, blue is 3.16, and the blue "p" disappears on a blue page.

## Typography

| Role | Size | Weight | Line height | Tracking |
|---|---|---|---|---|
| Display (h1) | `clamp(1.875rem, 5.6vw, 5rem)` | 600 | 1.0 | -0.035em |
| Contact link | `clamp(1.75rem, 4.5vw, 4rem)` | 600 | 1.05 | -0.03em |
| h2 | `clamp(1.75rem, 3.4vw, 2.5rem)` | 600 | 1.1 | -0.025em |
| About text | `clamp(1.25rem, 2.2vw, 1.875rem)` | 400 | 1.3 | -0.015em |
| Service number | `clamp(1.75rem, 3.4vw, 2.5rem)` | 400 | 1 | -0.02em, tabular figures |
| h3 | 1.375rem | 600 | 1.25 | -0.01em |
| Introduction | 1.1875rem | 400 | 1.5 | 0 |
| Body | 1.0625rem | 400 | 1.55 | 0 |
| Label, navigation, footer | 0.875rem | 500 | 1.4 | 0 |

Labels use normal capitalisation, not spaced capitals. Everything is flush left, with no justified or centred text. Maximum measure is 60 characters.

**Default family:** Inter, variable, weights 400–600 used (`@fontsource-variable/inter`, OFL-1.1). It is an open typeface close to Helvetica in character. One file serves headings and body: 48 KB for the Latin subset, whose character range includes ä ö ü é è ê ç à œ and « ».

Font fallback: `"Helvetica Neue", Helvetica, Arial, sans-serif`.

## Space, shape and motion

| Token | Value | Note |
|---|---|---|
| `--space-unit` | `0.5rem` | All spacing is a multiple: 1, 2, 3, 4, 6, 8, 12, 16, 24 |
| `--section-gap` | `clamp(5rem, 12vw, 12rem)` | Between sections |
| `--content-width` | `90rem` | Maximum grid width |
| `--gutter` + | `clamp(1rem, 1.7vw, 1.5rem)` | Between columns |
| `--page-margin` + | `clamp(1rem, 3.3vw, 3rem)` | Left and right |
| `--radius` | `0` | Square corners throughout |
| `--border-width` | `1px` | Grey rules |
| `--line-width` + | `2px` | Blue line |
| `--dot-size` + | `0.75rem` | Blue dots |
| `--shadow` | `none` | |
| `--motion` | `1` | 0 = everything already drawn; 1 = full drawing |
| `--duration` | `600ms` | Rules drawing in |
| `--duration-fast` + | `120ms` | Hover colour |
| `--ease` | `cubic-bezier(0.2, 0, 0, 1)` | Quick start, exact stop |

## Ready to paste

```css
[data-theme="swiss-minimal"] {
  /* colour */
  --bg: #ffffff;
  --bg-alt: #f4f6f8;
  --surface: #ffffff;
  --text: #111820;
  --text-muted: #4d555e;
  --heading: #111820;
  --accent: #0c61c2;
  --accent-contrast: #ffffff;
  --accent-hover: #084a96;
  --border: #d5dae0;
  --border-strong: #7c8591;
  --header-bg: #ffffff;
  --header-text: #4d555e;
  --header-accent: #0c61c2;

  /* type */
  --font-heading: "Inter Variable", "Helvetica Neue", Helvetica, Arial, sans-serif;
  --font-body: var(--font-heading);
  --font-label: var(--font-body);
  --weight-heading: 600;
  --scale-ratio: 1.333;
  --text-base: 1.0625rem;
  --text-small: 0.875rem;
  --text-intro: 1.1875rem;
  --text-h3: 1.375rem;
  --text-h2: clamp(1.75rem, 3.4vw, 2.5rem);
  --text-about: clamp(1.25rem, 2.2vw, 1.875rem);
  --text-contact: clamp(1.75rem, 4.5vw, 4rem);
  --text-display: clamp(1.875rem, 5.6vw, 5rem);
  --leading-body: 1.55;
  --leading-heading: 1.1;
  --leading-display: 1;
  --tracking-heading: -0.025em;
  --tracking-display: -0.035em;

  /* space */
  --space-unit: 0.5rem;
  --section-gap: clamp(5rem, 12vw, 12rem);
  --content-width: 90rem;
  --gutter: clamp(1rem, 1.7vw, 1.5rem);
  --page-margin: clamp(1rem, 3.3vw, 3rem);

  /* shape */
  --radius: 0;
  --border-width: 1px;
  --line-width: 2px;
  --dot-size: 0.75rem;
  --shadow: none;

  /* motion */
  --motion: 1;
  --duration: 600ms;
  --duration-fast: 120ms;
  --ease: cubic-bezier(0.2, 0, 0, 1);
}

@media (prefers-reduced-motion: reduce) {
  [data-theme="swiss-minimal"] { --motion: 0; }
}
```

`--scale-ratio` records the intended ratio (h3 is about one step above body, h2 about three). The sizes are written out because CSS cannot reliably raise a number to a power in all older browsers. Changing the ratio alone therefore changes nothing; the panel should switch the size tokens.

## Alternative colour sets

| Set | Character | Text on bg | Muted on bg | Accent on bg | Text on accent |
|---|---|---|---|---|---|
| B "Paper" | Warm off-white, softer, like uncoated print | 16.12 | 7.02 | 5.50 | 5.99 |
| C "Poster" | Full brand blue page, white type and line; the boldest | 5.99 | 4.87 | 5.99 | 5.99 |
| D "Ink" | Near-black, closest to the LinkedIn banner | 17.33 | 9.01 | 7.69 | 7.69 |

```css
[data-theme="swiss-minimal"][data-colors="b"] {
  --bg: #f7f5f0; --bg-alt: #edeae2; --surface: #f7f5f0;
  --text: #1a1917; --heading: #1a1917; --text-muted: #57534c;
  --accent: #0c61c2; --accent-contrast: #ffffff; --accent-hover: #084a96;
  --border: #d9d4c8; --border-strong: #827c72;
}
[data-theme="swiss-minimal"][data-colors="c"] {
  --bg: #0c61c2; --bg-alt: #0a55aa; --surface: #0c61c2;
  --text: #ffffff; --heading: #ffffff; --text-muted: #dce9f8;
  --accent: #ffffff; --accent-contrast: #0c61c2; --accent-hover: #dce9f8;
  --border: #4f8dd6; --border-strong: #a9cbf0;
}
[data-theme="swiss-minimal"][data-colors="d"] {
  --bg: #0b1118; --bg-alt: #131c26; --surface: #0b1118;
  --text: #f2f5f8; --heading: #f2f5f8; --text-muted: #a9b4c0;
  --accent: #6aa9ee; --accent-contrast: #0b1118; --accent-hover: #9cc6f5;
  --border: #2a3541; --border-strong: #5f6c7a;
}
```

In set D the accent is a lighter tint, because the brand blue is only 3.16 on that background. The exact brand blue then appears only in the logo.

## Alternative font pairings

| Set | Headings | Body | Labels and numbers | Latin files | Character |
|---|---|---|---|---|---|
| 1 (default) | Inter 600 | Inter 400 | Inter 500 | 48 KB | Neutral, exact |
| 2 | Archivo 600 | Archivo 400 | Archivo 500 | 38 KB | Sturdier, closer to early grotesques |
| 3 | Hanken Grotesk 600 | Hanken Grotesk 400 | IBM Plex Mono 400 | 35 + 14 KB | Friendlier text, technical labels |

All are OFL-1.1 according to their Fontsource package data, checked on 2026-12-30.

```css
[data-theme="swiss-minimal"][data-fonts="2"] {
  --font-heading: "Archivo Variable", "Helvetica Neue", Arial, sans-serif;
}
[data-theme="swiss-minimal"][data-fonts="3"] {
  --font-heading: "Hanken Grotesk Variable", "Helvetica Neue", Arial, sans-serif;
  --font-label: "IBM Plex Mono", ui-monospace, Menlo, monospace;
}
```

## Token or structure

| Switchable live (token) | Fixed in this theme (structure) |
|---|---|
| Colours, fonts, sizes, tracking | 12-column grid and the 4/8 split |
| Spacing, line and dot size, radius | Stepped headline |
| Motion amount and durations | The blue line and its path |
| | Services as rows; the three figures; the cycle diagram |
