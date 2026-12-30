# Theme concepts

Four versions of the same home page, to show the owner side by side. This folder holds the concepts only; nothing here is built yet.

| # | Folder | Idea in one line |
|---|---|---|
| 1 | [1-swiss-minimal](1-swiss-minimal/) | White, strict grid, large type, logo blue as the only accent |
| 2 | [2-alpine](2-alpine/) | Stylised mountain ridges, seasonal colours on scroll |
| 3 | [3-connected-network](3-connected-network/) | Dark blue, the LinkedIn banner's glowing network |
| 4 | [4-constellation-to-mountains](4-constellation-to-mountains/) | A moving dot network behind the whole page that forms mountains and merges into a real landscape |

## What each theme folder contains

| File | Content |
|---|---|
| `concept.md` | The idea, a walk through the page section by section, scroll behaviour, weaknesses |
| `tokens.md` | Colours, typography, spacing, radius, motion as design tokens, plus alternative colour sets and font pairings |
| `assets.md` | Repo assets used, external images with source and licence, assets still to create |
| `build-notes.md` | How it would be built, libraries, effort estimate, fallbacks, open questions |
| `ideas.md` | Optional extras to try later |
| `assets/` | Downloaded reference or stock images for this theme |

## Rules shared by all themes

- **Same content everywhere.** Texts, section order and languages come from `src/i18n/ui.ts`. A theme changes styling and background behaviour only, so the owner compares looks, not wording.
- **Fixed brand elements.** The wordmark logo is never altered (grey `#666666`, blue `#0c61c2`). The brand blue stays recognisable in every theme.
- **Tokens first.** Anything that can be a CSS custom property is one: colours, font families, type scale, spacing, radius, motion amount. Theme-specific structure or script is the exception and is named as such in `build-notes.md`.
- **Constraints.** Static site, no cookies, no third-party requests; readable without JavaScript; motion off under reduced-motion settings; WCAG 2.1 AA contrast; works from 360 px wide; three languages.
- **Fonts and images.** Open-licence, self-hosted fonts only. Images only under Unsplash, Pexels or CC0/public-domain licences, each recorded with source, author and licence in the theme's `assets.md`.

## How the versions would be shown and switched (proposal, not built)

- **Overview page** on staging at `/dev/themes/`: four cards, one per theme, each opening that version of the home page.
- **One page, four themes.** The home page is rendered once per theme at `/dev/themes/<theme>/<lang>/`. The `<html>` element carries `data-theme="<theme>"`; each theme is one CSS file that sets the tokens under that attribute, plus an optional script for its background effect (themes 3 and 4).
- **Live switching panel** (staging only): a small floating panel that changes tokens in the browser without a reload:
  - theme (jumps between the four versions, keeping scroll position and language)
  - colour set (the alternatives listed in each `tokens.md`)
  - font pairing (the alternatives listed in each `tokens.md`)
  - motion amount (off, subtle, full)
  - the choice is kept in the address (`?colors=b&fonts=2&motion=subtle`) so a combination can be sent as a link.
- **After the choice.** The chosen theme's tokens become the site's defaults in `src/styles/`, the other themes and the panel are removed, and this folder stays as the record of the decision.

## Token names shared by all themes

Every `tokens.md` should map onto these names, so the panel can switch them uniformly. Themes may add their own.

| Group | Tokens |
|---|---|
| Colour | `--bg`, `--bg-alt`, `--surface`, `--text`, `--text-muted`, `--heading`, `--accent`, `--accent-contrast`, `--border` |
| Type | `--font-heading`, `--font-body`, `--scale-ratio`, `--text-base`, `--leading-body`, `--leading-heading`, `--tracking-heading` |
| Shape | `--radius`, `--border-width`, `--shadow` |
| Space | `--space-unit`, `--section-gap`, `--content-width` |
| Motion | `--motion` (0 to 1), `--duration`, `--ease` |

Decisions taken after the concepts were written are in [decisions.md](decisions.md); where it contradicts a theme file, it wins.
