# Build contract for the themes

How the theme versions are built so they can sit side by side and be switched live. Every agent or person building a theme follows this. The concept for each theme is in its folder here; [decisions.md](decisions.md) overrides the concepts where they differ.

## Where things live

| Path | Owner | Content |
|---|---|---|
| `src/themes/types.ts` | scaffold | `ThemeMeta` type |
| `src/themes/registry.ts` | scaffold | Imports every theme's `meta.ts` and `Home.astro`; exports the ordered list |
| `src/themes/<id>/meta.ts` | theme | Name, summary, colour sets, font pairings |
| `src/themes/<id>/Home.astro` | theme | The whole home page for this theme; props `lang: Lang`, `t: Texts` |
| `src/themes/<id>/theme.css` | theme | Tokens and all styles, imported by `Home.astro` |
| `src/themes/<id>/*.ts`, `*.astro`, `assets/` | theme | Anything else the theme needs |
| `src/layouts/ThemeLayout.astro` | scaffold | The `<html>` shell for theme pages, including the panel |
| `src/components/ThemePanel.astro` | scaffold | The floating switch panel |
| `src/components/LogoIntro.astro` | scaffold | Shared "big logo first" opening (decision D1) |
| `src/pages/themes/index.astro` | scaffold | Overview page |
| `src/pages/themes/[theme]/[lang]/index.astro` | scaffold | Renders one theme in one language |
| `design/themes/<n>-<name>/learnings.md` | theme | What was learned while building (techniques, pitfalls) |

Theme ids: `swiss-minimal`, `alpine`, `connected-network`, and later `constellation`.

**A theme touches only its own folder `src/themes/<id>/` and its own `design/themes/<n>-<name>/learnings.md`.** No edits to `package.json`, the lock file, shared components, layouts, routes, `src/i18n`, `src/styles`, or another theme's folder. If something shared is missing or wrong, write it in `learnings.md` under "Needed from the shared parts" and work around it locally.

## Content

- All texts come from the `t` prop (`src/i18n/ui.ts`): same wording, same sections (opening, services, approach, about, contact, footer) in every theme. Also import `contact` and `tagline` from `src/i18n/ui.ts`.
- A theme may change order of elements inside a section, layout, imagery and behaviour, but adds no new wording. If a theme truly needs a word that does not exist (for example an aria-label), keep it in English inside the theme and list it in `learnings.md`.
- Three languages: `de`, `fr`, `en`. German runs about 25 % longer; check it.

## The page shell (`ThemeLayout.astro`)

Sets on `<html>`: `lang`, `data-theme="<id>"`, `data-colors`, `data-fonts`, `data-motion`. It always adds `noindex`. A small inline script in the head applies the address's query values before first paint, so there is no flash.

| Attribute | Values | Default |
|---|---|---|
| `data-theme` | the theme id | from the route |
| `data-colors` | ids from the theme's `meta.colorSets` | first set |
| `data-fonts` | ids from the theme's `meta.fontPairings` | first pairing |
| `data-motion` | `off`, `subtle`, `full` | `full`, or `off` when the device asks for reduced motion |

The shell also sets `--motion` on `<html>`: `0`, `0.5` or `1`.

The shell adds no visual styling of its own except a minimal reset (`margin: 0`, `box-sizing`, responsive media). Each theme styles everything, including `body` background, through selectors scoped to its `data-theme`.

## The panel (`ThemePanel.astro`)

Fixed in the bottom-right corner, collapsible, keyboard-usable, visually independent of the themes (its own neutral styles, class prefix `tp-`).

Controls: theme, language, colour set, font pairing, motion, "copy link", link to the overview. Changing theme or language navigates and keeps `motion`; colour set and font pairing reset to the new theme's defaults. The other controls change the attributes in place, update the address with `history.replaceState` (`?colors=…&fonts=…&motion=…`), and dispatch on `window`:

```js
new CustomEvent('themepanel:change', { detail: { colors, fonts, motion } })
```

Theme scripts that draw on a canvas listen for this event and re-read their tokens.

## Rules for a theme's CSS

- Every selector starts with `[data-theme="<id>"]` (use `html[data-theme="<id>"]` for tokens). Nothing unscoped, no `:root`.
- Tokens use the shared names from [README.md](README.md) (`--bg`, `--text`, `--accent`, `--font-heading`, …); a theme may add its own.
- Colour sets: `html[data-theme="<id>"][data-colors="<set>"] { … }` overriding tokens only.
- Font pairings: `html[data-theme="<id>"][data-fonts="<pair>"] { --font-heading: …; --font-body: …; }`.
- Motion: multiply distances and durations by `var(--motion)` where practical, and switch movement off entirely under `html[data-motion="off"]`. Content must be fully visible and readable with motion off and with JavaScript disabled.
- Decision D3: no pause button. Background movement may run continuously unless motion is off.
- The brand blue `#0c61c2` stays recognisable in every colour set. The wordmark logo is never recoloured; where its grey is too faint, use the monogram SVGs in `src/assets/monogram/`.
- Works from 360 px wide. WCAG AA contrast for text.

## Fonts

Fontsource packages for every family named in the three `tokens.md` files are installed by the scaffold. A theme imports the ones it uses in its own `Home.astro` frontmatter (for example `import '@fontsource-variable/inter';`), so other themes do not load them. No runtime requests to other hosts.

## Decision D1: the logo first

`LogoIntro.astro` provides the opening described in [decisions.md](decisions.md): on arrival a white screen with only the large animated wordmark; on scroll the sheet lifts and the logo shrinks into the top-left corner, as the wordmark or as the monogram. Props and CSS hooks are documented at the top of the component. Using it is required for theme 4 and optional for themes 1–3; a theme that does not use it must still show the logo without a white header bar across the page.

## Checking a theme before handing it back

1. `npx astro build` completes without errors or warnings from the theme.
2. In a browser, at 1440 px and at 390 px wide, in all three languages: every section, each colour set, each font pairing, and motion off / subtle / full.
3. No horizontal scrolling; no text over text; focus outlines visible; the panel never covers the primary button permanently.
4. JavaScript disabled: all content readable.
5. `learnings.md` written: techniques that worked, pitfalls, measurements (page weight, anything about performance), ideas useful for theme 4, and "Needed from the shared parts".

## As built

**`LogoIntro.astro` props:** `mark?: 'wordmark' | 'monogram'` (default `'wordmark'`), `monogramSrc?: string` (required for `monogram`), `href?: string` (default `'#top'`). CSS hooks: `--intro` (0 to 1, on `<html>`; write `var(--intro, 1)`), `html[data-intro="start|moving|done"]`, and the settable `--intro-x`, `--intro-y`, `--intro-corner-width`, `--intro-mono-width`, `--intro-sheet`, `--intro-z`. The component reserves the first screen itself; see the comment at the top of the file.

**`LogoIntro.astro` options added in the fix round** (details in the component's header comment; use these instead of styling `.li-*` classes):

| Option | Effect |
|---|---|
| `after="stay" \| "leave"` | `leave`: the docked logo scrolls away once the opening has left the screen. Keyboard focus brings it back |
| `leaveBelow="64rem"` | with `after="leave"`: leave only on narrower viewports |
| `html[data-intro-return]` | set by a theme to fade a departed logo back in |
| `--intro-away` | on `<html>`: px the departed logo has moved up |
| `--intro-backing`, `-pad`, `-radius`, `-shadow` | tile behind the docked logo |
| `--intro-start-y`, `--intro-start-width` | position and width of the large logo |
| `--intro-focus` | focus ring colour, default `#0c61c2` |
| `--intro-mono-image` | replaces the monogram image, for example per colour set |
| `html[data-intro="done"]` | means docked (also with motion off, where the logo is a static block) |
| `logointro:phase` | event on `window`, `{ phase, docked }`, when the logo arrives or leaves |

**Shared theme helpers** (`src/themes/shared/`): `scroll.ts` (`onScroll(update, still)`: one scroll listener and animation frame, rests in a hidden tab, calls only `still` with motion off; `between`, `elementProgress`, `clamp`) and `links.ts` (`keepSettings(selector)` for language links).

**Colour set and font pairing ids** (first is the default):

| Theme | `data-colors` | `data-fonts` |
|---|---|---|
| `swiss-minimal` | `a`, `b`, `c`, `d` | `1`, `2`, `3` |
| `alpine` | `four-seasons`, `one-day`, `glacier`, `granite` | `figtree`, `poster`, `journal` |
| `connected-network` | `banner-night`, `graphite`, `deep-brand-blue` | `red-hat`, `sora`, `lexend` |

**Font imports** (CSS family name is the package's, for example `'Inter Variable'`, `'IBM Plex Mono'`):

```js
import '@fontsource-variable/inter';
import '@fontsource-variable/archivo';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource-variable/figtree';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/source-sans-3';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/red-hat-display';
import '@fontsource-variable/red-hat-text';
import '@fontsource-variable/sora';
import '@fontsource-variable/lexend';
import '@fontsource-variable/atkinson-hyperlegible-next';
```

**Deviations and things to know:**

- `meta.ts` uses a default export. `registry.ts` finds themes with `import.meta.glob` and orders them by `number`, so a new theme folder needs no registry edit.
- Colour sets have an optional `swatches: string[]`, used only on the overview page.
- All themes share one route, so Astro puts every theme's CSS (including `@font-face` rules) on every theme page. Font files are still only downloaded when used. Unscoped CSS in one theme would reach the others.
- The panel lives in a shadow root, so theme CSS cannot style it.
- `LogoIntro`: do not render a second `<Logo />` on the same page (repeated SVG ids); use `src/assets/logo.svg` as an image.
