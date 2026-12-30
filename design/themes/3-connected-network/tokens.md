# Tokens: Connected network

Contrast ratios were calculated with the WCAG 2.x formula. AA needs 4.5:1 for normal text, and 3:1 for large text and for graphics that carry meaning.

## Colours (default set: "Banner night")

All values come from `src/styles/palette.css` except the five marked *new*.

| Token | Value | Use | On `--bg` | On `--surface` | On `--surface-2` |
| --- | --- | --- | --- | --- | --- |
| `--bg` | #050c13 | Page, footer | | | |
| `--surface` | #0d1f38 | Approach, gradient middle | | | |
| `--surface-2` | #12294a *new* | Hover and raised areas | | | |
| `--text` | #f2f7fb *new* | Headings, body | 18.2 | 15.3 | 13.5 |
| `--text-muted` | #b4c6d8 *new* | Descriptions | 11.2 | 9.5 | 8.3 |
| `--accent` | #68b7d9 | Links, eyebrows, nodes, main button | 8.8 | 7.4 | 6.5 |
| `--glow` | #9cf0fc | The one bright point; hover; focus ring | 15.2 | 12.8 | 11.3 |
| `--line` | #3d6488 | Decorative lines only | 3.2 | **2.7** | **2.3** |
| `--line-strong` | #5d86ab *new* | Button outlines, loop, meaningful lines | 5.1 | 4.3 | 3.8 |
| `--brand` | #0c61c2 | Solid fills with white text; the logo | 3.3 | **2.8** | **2.4** |
| `--plate` / `--plate-text` | #ffffff / #666666 | Header bar | 5.7 (grey on white) | | |
| `--on-accent` | #050c13 *new role* | Text on the main button | 8.8 (on `--accent`) | | |
| `--on-brand` | #ffffff | Text on brand blue | 6.0 (on `--brand`) | | |

Rules that follow from the numbers:

- Brand blue is never used for text or thin lines on dark. It appears in the logo, header links on hover (6.0:1 on white), and the LinkedIn button in About.
- `--line` is for decoration only. The draft's `.btn-ghost` outline uses this colour; here it becomes `--line-strong`.
- The logo grey is 3.4:1 on `--bg` and 2.9:1 on `--surface`, hence the white header.

## Typography

Default pair: **Red Hat Display** (headings, 600 and 700) with **Red Hat Text** (body, 400, 500 and 600). They are one design family, plain enough to feel Swiss and slightly rounded like the logo. Both are SIL OFL 1.1 on Fontsource (`@fontsource-variable/red-hat-display`, `@fontsource-variable/red-hat-text`). The two Latin files total about 59 KB.

| Role | Size | Weight | Line height |
| --- | --- | --- | --- |
| h1 | clamp(2.2rem, 1.3rem + 4vw, 4rem) | 700 | 1.08 |
| h2 | clamp(1.7rem, 1.2rem + 2vw, 2.6rem) | 600 | 1.15 |
| h3 | 1.2rem | 600 | 1.3 |
| Introduction | clamp(1.05rem, 1rem + 0.4vw, 1.25rem) | 400 | 1.6 |
| Body | 1.0625rem | 400 | 1.65 |
| Small, eyebrow | 0.85rem | 600 | 1.4 |

Body text is slightly larger and looser than in a light theme, because light text on dark looks thinner and tighter. Do not use weights below 400.

## Ready to paste

```css
[data-theme='network'] {
  color-scheme: dark;

  /* Colour */
  --bg: #050c13;
  --surface: #0d1f38;
  --surface-2: #12294a;
  --text: #f2f7fb;
  --text-muted: #b4c6d8;
  --accent: #68b7d9;
  --on-accent: #050c13;
  --glow: #9cf0fc;
  --line: #3d6488;
  --line-strong: #5d86ab;
  --brand: #0c61c2;
  --on-brand: #ffffff;
  --plate: #ffffff;
  --plate-text: #666666;
  --gradient-hero: linear-gradient(100deg, var(--bg) 0%, var(--surface) 55%, #18365a 100%);

  /* Type */
  --font-display: 'Red Hat Display Variable', system-ui, sans-serif;
  --font-body: 'Red Hat Text Variable', system-ui, sans-serif;
  --weight-h1: 700;
  --weight-h2: 600;
  --size-h1: clamp(2.2rem, 1.3rem + 4vw, 4rem);
  --size-h2: clamp(1.7rem, 1.2rem + 2vw, 2.6rem);
  --size-h3: 1.2rem;
  --size-lead: clamp(1.05rem, 1rem + 0.4vw, 1.25rem);
  --size-body: 1.0625rem;
  --size-small: 0.85rem;
  --leading-tight: 1.12;
  --leading-body: 1.65;
  --tracking-h1: -0.02em;

  /* Space */
  --space-1: 0.5rem;
  --space-2: 1rem;
  --space-3: 1.5rem;
  --space-4: 2.5rem;
  --space-5: 4rem;
  --space-section: clamp(4.5rem, 10vw, 8rem);
  --gutter: clamp(1rem, 4vw, 3rem);
  --content-width: 72rem;

  /* Shape */
  --radius: 0.75rem;
  --radius-button: 999px;
  --border: 1px solid var(--line);
  --shadow: none;                       /* depth comes from surface colour */
  --node-size: 0.875rem;
  --wire-width: 1.5px;
  --node-halo: 0 0 0 6px rgb(104 183 217 / 0.14);
  --node-glow: 0 0 1.5rem rgb(156 240 252 / 0.45);

  /* Motion */
  --motion-amount: 0.5;                 /* 0 = still, 1 = most */
  --dur-fast: 150ms;
  --dur-reveal: 600ms;
  --dur-pulse: 2400ms;
  --ease-out: cubic-bezier(0.2, 0.7, 0.2, 1);
  --reveal-distance: calc(1.5rem * var(--motion-amount));
}

@media (prefers-reduced-motion: reduce) {
  [data-theme='network'] {
    --motion-amount: 0;
    --dur-reveal: 0ms;
    --dur-pulse: 0ms;
  }
}
```

The reduced-motion setting must also win over the live panel. The panel should therefore not write `--motion-amount` when the visitor prefers reduced motion.

## Alternative colour sets

| Token | Banner night | Graphite | Deep brand blue |
| --- | --- | --- | --- |
| `--bg` | #050c13 | #0e1114 | #06214a |
| `--surface` | #0d1f38 | #181d22 | #0a3372 |
| `--surface-2` | #12294a | #222930 | #0d3f8b |
| `--text` | #f2f7fb | #f4f6f8 | #ffffff |
| `--text-muted` | #b4c6d8 | #bcc4cc | #cfdff2 |
| `--accent` | #68b7d9 | #6fb4f0 | #8fd0f0 |
| `--glow` | #9cf0fc | #b5dcff | #c4f4ff |
| `--line` | #3d6488 | #56616c | #4c80c4 |
| `--line-strong` | #5d86ab | #7b8894 | #7fa8dc |
| Gradient end | #18365a | #222930 | #0c61c2 |
| Text / muted text on `--surface` | 15.3 / 9.5 | 15.7 / 9.6 | 12.1 / 9.0 |
| Accent on `--surface` | 7.4 | 7.7 | 7.2 |
| Character | Matches LinkedIn | Closest to the logo's grey; most sober | Friendliest; clearly blue, least "technology" |

`--on-accent` always equals the set's `--bg` (8.5:1 or better on the accent in all three). `--brand` and the header never change. In Deep brand blue, `--brand` almost disappears on dark surfaces (1.7:1 to 2.7:1), so the LinkedIn button in About must use the outline style there. White text over the gradient end stays at 6.0:1, but muted text (4.4:1) and accent text (3.6:1) must not sit there. The monogram's own dark blue background fits Banner night best and needs checking in the other two.

## Alternative font pairings

| Pairing | Weights | Latin files | Character |
| --- | --- | --- | --- |
| **Sora** / **Source Sans 3** | 600 / 400, 600 | about 62 KB | Wider, more technical headings; very readable text |
| **Lexend** / **Atkinson Hyperlegible Next** | 600 / 400, 600 | about 75 KB | Rounder and friendlier; strongest legibility |

Both are SIL OFL 1.1 and on Fontsource. For each family, use the `latin` subset: it is expected to cover German and French, including œ and Swiss-style « ». Check this with real text in the build.

## Token or theme-specific?

| Live-switchable tokens | Theme-specific structure or script |
| --- | --- |
| All colours, fonts, sizes, spacing, radius | Hero network drawing and its drift script |
| Line width, node size, glow strength | Services line layout (above and below) |
| Motion amount and durations | Closed cycle loop, section line, contact convergence |

The drawings use `var(--accent)`, `var(--line)` and `var(--glow)` directly, so they recolour instantly.
