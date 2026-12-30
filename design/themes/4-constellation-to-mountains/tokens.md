# Tokens

Contrast ratios are calculated (WCAG 2.1). AA needs 4.5:1 for text, 3:1 for large text and controls.

## Colours (default set "Dawn")

| Token | Value | Use | Contrast |
| --- | --- | --- | --- |
| `--bg-0` | `#050c13` | Page top, footer | text 17.3:1 |
| `--bg-1` | `#0d1f38` | Main background, panel base | text 14.5:1 |
| `--bg-2` | `#18365a` | Lighter horizon | text 10.8:1 |
| `--text` | `#eaf1f8` | Headings, body | see above |
| `--text-muted` | `#b7c7d8` | Secondary text | 9.6:1 on bg-1, 7.1:1 on bg-2 |
| `--accent` | `#68b7d9` | Links, eyebrows, numbers | 7.4:1 on bg-1, 5.5:1 on bg-2 |
| `--brand` | `#0c61c2` | Main button fill, column rules | white text 6.0:1 |
| `--control-border` | `#7a9bbb` | Ghost button outline | 5.7:1 on bg-1 |
| `--header-bg` | `#ffffff` | Header | logo grey 5.7:1, logo blue 6.0:1 |
| `--node` | `#9cf0fc` | Dot cores | decorative |
| `--line` | `#42a0d2` | Lines | decorative |

**Rule:** `#0c61c2` is only 2.8:1 on navy. Never use it for text or as the sole edge of a control there. It works as a button fill with white text.

### Panel over the worst background (86% opaque)

| Behind the panel | Text | Muted | Accent |
| --- | --- | --- | --- |
| Brightest dawn sky `#ffeecb` | 9.8 | 6.5 | 5.0 |
| Bright dot `#9cf0fc` | 10.0 | 6.6 | 5.1 |

At 82% the accent falls to 4.4 and fails. 86% is therefore the minimum, not a matter of taste.

## Ready to paste

```css
:root[data-theme='constellation'] {
  /* colour */
  --bg-0: #050c13;
  --bg-1: #0d1f38;
  --bg-2: #18365a;
  --text: #eaf1f8;
  --text-muted: #b7c7d8;
  --accent: #68b7d9;
  --brand: #0c61c2;
  --brand-hover: #0a52a5;
  --on-brand: #ffffff;
  --control-border: #7a9bbb;
  --header-bg: #ffffff;
  --header-text: #666666;
  --panel-alpha: 86%;            /* do not go lower */
  --panel: color-mix(in srgb, var(--bg-1) var(--panel-alpha), transparent);
  --panel-border: rgb(104 183 217 / 0.22);

  /* type */
  --font-head: 'Manrope Variable', system-ui, sans-serif;
  --font-body: 'Manrope Variable', system-ui, sans-serif;
  --weight-head: 650;
  --weight-body: 420;
  --weight-strong: 600;
  --fs-display: clamp(2.25rem, 1.3rem + 4.2vw, 4.5rem);
  --fs-h2: clamp(1.75rem, 1.3rem + 1.9vw, 2.75rem);
  --fs-h3: 1.1875rem;
  --fs-body: 1.0625rem;
  --fs-small: 0.875rem;
  --lh-display: 1.08;
  --lh-head: 1.18;
  --lh-body: 1.6;

  /* space, shape */
  --s-1: 0.5rem; --s-2: 1rem; --s-3: 1.5rem; --s-4: 2.5rem;
  --s-5: 4rem;   --s-6: 7rem; --s-7: 11rem;
  --section-gap: clamp(6rem, 16vh, 11rem);
  --merge-gap: 70vh;
  --radius: 6px;
  --radius-btn: 999px;
  --shadow: none;

  /* ordinary motion */
  --dur-fast: 150ms;
  --dur-reveal: 600ms;
  --ease: cubic-bezier(0.2, 0.7, 0.2, 1);
  --motion: 1;                   /* 0 = still, 1 = full */

  /* network: read by the canvas script */
  --node: #9cf0fc;
  --line: #42a0d2;
  --node-density: 1;             /* 0.5 to 1.5 */
  --node-size: 1;                /* multiplier */
  --line-opacity: 0.55;
  --scroll-energy: 1;            /* extra motion while scrolling */

  /* photo ending */
  --photo-x: 48%;
  --photo-y: 30%;
  --night-tint: #0d1f38;
}

@media (prefers-reduced-motion: reduce) {
  :root[data-theme='constellation'] { --motion: 0; --scroll-energy: 0; }
}
```

The type scale allows for longer German words. Use `hyphens: auto` on `h3`; check "Unternehmenstransformation" at 360 px.

## Alternative colour sets

Each set also names its closing photo, since photo and colours must agree.

| Token | Dawn (default) | All blue | First light |
| --- | --- | --- | --- |
| Mood | Navy to pink dawn | Stays blue hour throughout | Graphite night, one golden peak |
| `--bg-0` | `#050c13` | `#000a1c` | `#0b0d10` |
| `--bg-1` | `#0d1f38` | `#03163a` | `#15181d` |
| `--bg-2` | `#18365a` | `#012258` | `#2b3440` |
| `--text` | `#eaf1f8` (14.5) | `#eaf1f8` (15.6) | `#f1f0ec` (15.6) |
| `--text-muted` | `#b7c7d8` (9.6) | `#b3c4e0` (10.1) | `#b4b9c0` (9.0) |
| `--accent` | `#68b7d9` (7.4) | `#7fb0f0` (7.9) | `#f0b27a` (9.6) |
| `--node` | `#9cf0fc` | `#a9d0ff` | `#ffe3c2` |
| `--line` | `#42a0d2` | `#4a7fd0` | `#8a97a6` |
| Photo | Gadmertal | Sion silhouette | Matterhorn |

Ratios in brackets are against that set's `--bg-1`. With 86% panels, all three sets keep accent text at 5:1 or better over the bright colours tested. Brand blue buttons and the white header are the same in every set.

## Alternative font pairings

| Pairing | Headings | Body | Character |
| --- | --- | --- | --- |
| Default | Manrope 650 | Manrope 420 | Soft geometric; one file for everything |
| A | Archivo 600 | Source Sans 3, 400/600 | Firmer, closer to classic Swiss grotesque |
| B | Source Serif 4, 600 | Source Sans 3, 400/600 | Calmer, more "advisory firm" |

All four families are listed by Fontsource as variable fonts under the SIL Open Font License 1.1 (checked 2026-12-30). Confirm at build that the Latin subset renders ä ö ü é è ê ç œ «» correctly.

## What is a token, what is not

| Live-switchable token | Needs a re-layout (instant, on change) | Theme-specific code |
| --- | --- | --- |
| All colours, fonts, spacing, radius | `--node-density` | Movement script |
| `--line-opacity`, `--node-size` | `--photo-x`, `--photo-y` | Ridge data, one file per photo |
| `--motion`, `--scroll-energy` | Colour set, if it changes the photo | Logo intro, merge pause, stage order |

Roughly, the *look* is all tokens; the *story* is script. The script must read tokens at start and again when the panel fires a change event, never on every frame.
