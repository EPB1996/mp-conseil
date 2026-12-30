# Assets: Swiss minimal

## From the repo

| File | Use |
|---|---|
| `src/components/Logo.astro` | Header, unchanged, always on white |
| `src/assets/logo.svg` | Static logo where animation is unwanted, such as the legal pages |
| `public/favicon.png` | Unchanged |
| `src/assets/logo-monogram.jpg` | Not used on the page; the dark 3D style conflicts with it |
| `src/assets/linkedin-banner.mp4`, `linkedin-banner-poster.jpg`, `linkedin-cover.jpg` | Not used. Only the tagline and the idea of connected dots carry over |

## External images

**None downloaded and none proposed.** The theme works without imagery, and a stock photo would weaken it. That also means no image licences to track.

## Fonts

To be installed as npm packages at build time. Nothing was downloaded. Licence, version and file size were read from the npm registry and jsDelivr on 2026-12-30.

| Family | Package | Version seen | Licence | Latin file |
|---|---|---|---|---|
| Inter (default) | `@fontsource-variable/inter` | 6.0.2 | OFL-1.1 | 48.1 KB |
| Archivo | `@fontsource-variable/archivo` | 6.0.2 | OFL-1.1 | 37.7 KB |
| Hanken Grotesk | `@fontsource-variable/hanken-grotesk` | 6.0.2 | OFL-1.1 | 34.9 KB |
| IBM Plex Mono 400 | `@fontsource/ibm-plex-mono` | 6.0.2 | OFL-1.1 | 14.3 KB |

## To create

All are simple line drawings in SVG or CSS. They use `--line-width` strokes and `--accent`, with square line ends, right-angle joins and no gradients. They are decorative and hidden from screen readers.

| Item | Description |
|---|---|
| **Headline line** | Joins the three tagline dots. Each segment goes down from a dot to the height of the next sentence, then right to that sentence's dot. The last goes down from dot 3 to the end of the section. Built from CSS borders, so it follows the text size |
| **Page line** | One vertical segment per section, in the gap left of column 5. No gaps between sections |
| **Contact turn** | The page line turns 90° right at the baseline of the contact link and runs under its full width |
| **Section dot** | Solid circle, `--dot-size`, centred on the line at the height of each h2 |
| **Figure 1, multilingual** | 96 × 64 box. Three solid 10-unit dots at (12, 52), (48, 12), (84, 52), joined by three straight lines. The only diagonals on the page |
| **Figure 2, is to should** | 96 × 64 box. Hollow dot at (12, 52), solid dot at (84, 12), joined by a stepped line through (48, 52) and (48, 12) |
| **Figure 3, evidence loop** | 96 × 64 box. A 72 × 40 rectangle outline from (12, 12), one solid dot at its top right corner, and a small open arrowhead at the middle of the bottom edge pointing left |
| **Cycle diagram** | Four dots evenly spaced on a horizontal line, labels below. From dot 4 a line goes up, back left and down to dot 1, with an arrowhead at dot 1. On phones: vertical, with the return line on the right |
| **Share image** | 1200 × 630, white, stepped tagline with line and dots, logo bottom left. For link previews on LinkedIn |

## Style references

For background only; nothing was copied.

- [International Typographic Style, Graphic Design and Print Production Fundamentals](https://opentextbc.ca/graphicdesign/chapter/1-6-its/): grid first, sans-serif type, flush left with a ragged right edge
- [Overview of Swiss Style, Wikipedia](https://en.wikipedia.org/wiki/Swiss_Style_(design))
- Josef Müller-Brockmann, *Grid Systems in Graphic Design* (book)
