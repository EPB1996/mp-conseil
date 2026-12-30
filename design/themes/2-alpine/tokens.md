# Alpine: design tokens

**Three rules**

1. Blue means "you can click this". Season colours never appear on buttons or links.
2. Text sits only on `--sheet` (white), on `--sky` (hero only) or on `--footer-bg`. It never sits directly on a ridge.
3. `--ridge-brand` is the same in every season and every colour set.

## Colours that do not change

| Token | Value | Use |
|---|---|---|
| `--brand-blue` | `#0c61c2` | Buttons, links, last tagline line, focus ring |
| `--brand-blue-deep` | `#0a4f9e` | Hover state |
| `--ridge-brand` | `#0c61c2` | The constant ridge |
| `--brand-grey` | `#666666` | Logo, navigation |
| `--ink` | `#1c2530` | Headings and body |
| `--ink-soft` | `#46515e` | Secondary text |
| `--sheet` | `#ffffff` | Content sheets, header |
| `--rule` | `#d9e0e8` | Thin decorative lines |
| `--footer-bg` | `#12304f` | Footer |
| `--footer-link` | `#a9d3ea` | Footer links |

## The five season stops

| Token | Winter (opening) | Spring (services) | Summer (approach) | Autumn (about) | Dusk (contact) |
|---|---|---|---|---|---|
| `--sky` | `#eef4fa` | `#f0f6ee` | `#fbf6e6` | `#fbefe4` | `#e6ecf5` |
| `--ridge-far` | `#cfdff0` | `#cbdce6` | `#c9dbe8` | `#d9d5df` | `#b9c8e0` |
| `--ridge-near` | `#5c82aa` | `#7fa77f` | `#4f8a5a` | `#c77b45` | `#3a5a85` |
| `--ground` | `#f7fafd` | `#a9c58f` | `#7fae6a` | `#dba860` | `#12304f` |
| `--trees` | `#35506e` | `#3f6b4e` | `#2f5a41` | `#b5541f` | `#0b2038` |
| `--disc` | `#ffffff` | `#fbe7b0` | `#f6c95c` | `#f0a25a` | `#fdfdf8` |
| `--snow-low` (opacity) | 1 | 0.25 | 0 | 0 | 0.5 |
| `--snow-high` (opacity) | 1 | 1 | 0.6 | 0.8 | 1 |
| `--season-accent` | `#0c61c2` | `#3f7a4a` | `#8a6a12` | `#a8481f` | `#0a4f9e` |

`--season-accent` colours only the small section label and the numerals.

## Contrast (WCAG 2.1, calculated)

AA needs 4.5:1 for normal text and 3:1 for large text and focus rings.

| Text | On white sheet | Lowest on any season sky, including blends between seasons |
|---|---|---|
| `--ink` | 15.5 | 13.0 |
| `--ink-soft` | 8.1 | 6.8 |
| `--brand-grey` | 5.7 | 4.8 |
| `--brand-blue` | 6.0 | 5.1 |
| `--brand-blue-deep` | 8.0 | 6.7 |

| Other pair | Ratio |
|---|---|
| White on `--brand-blue` / on `--brand-blue-deep` | 6.0 / 8.0 |
| White / `--footer-link` on `--footer-bg` | 13.4 / 8.4 |
| Season accents on white: winter, spring, summer, autumn, dusk | 6.0, 5.1, 5.1, 5.8, 8.0 |

The sky may fade to white near the horizon, which only raises these values. It must never get darker than `--sky`.

## Typography

Default: **Figtree** (SIL OFL 1.1, variable) for everything, one font file. Its round, open shapes sit well beside the logo's soft lettering. Weights: 400 body, 600 labels and buttons, 700 headings.

| Token | Size | Line height | Weight | Use |
|---|---|---|---|---|
| `--text-display` | `clamp(2.25rem, 1.35rem + 4vw, 4.5rem)` | 1.05 | 700 | Tagline |
| `--text-h2` | `clamp(1.75rem, 1.35rem + 1.8vw, 2.75rem)` | 1.15 | 700 | Section titles |
| `--text-h3` | `1.25rem` | 1.3 | 600 | Service and point titles |
| `--text-lead` | `clamp(1.06rem, 1rem + 0.35vw, 1.25rem)` | 1.55 | 400 | Introduction |
| `--text-body` | `1.0625rem` | 1.6 | 400 | Body |
| `--text-small` | `0.875rem` | 1.45 | 600 | Labels, footer |

Use `hyphens: auto` on h3 and body for German. Text lines stay under about 65 characters.

## Ready-to-paste block

```css
[data-theme='alpine'] {
  /* constant */
  --brand-blue: #0c61c2;
  --brand-blue-deep: #0a4f9e;
  --ridge-brand: #0c61c2;
  --brand-grey: #666666;
  --ink: #1c2530;
  --ink-soft: #46515e;
  --sheet: #ffffff;
  --rule: #d9e0e8;
  --footer-bg: #12304f;
  --footer-link: #a9d3ea;

  /* season stops: 1 winter, 2 spring, 3 summer, 4 autumn, 5 dusk */
  --s1-sky: #eef4fa; --s1-far: #cfdff0; --s1-near: #5c82aa; --s1-ground: #f7fafd; --s1-trees: #35506e; --s1-disc: #ffffff; --s1-accent: #0c61c2;
  --s2-sky: #f0f6ee; --s2-far: #cbdce6; --s2-near: #7fa77f; --s2-ground: #a9c58f; --s2-trees: #3f6b4e; --s2-disc: #fbe7b0; --s2-accent: #3f7a4a;
  --s3-sky: #fbf6e6; --s3-far: #c9dbe8; --s3-near: #4f8a5a; --s3-ground: #7fae6a; --s3-trees: #2f5a41; --s3-disc: #f6c95c; --s3-accent: #8a6a12;
  --s4-sky: #fbefe4; --s4-far: #d9d5df; --s4-near: #c77b45; --s4-ground: #dba860; --s4-trees: #b5541f; --s4-disc: #f0a25a; --s4-accent: #a8481f;
  --s5-sky: #e6ecf5; --s5-far: #b9c8e0; --s5-near: #3a5a85; --s5-ground: #12304f; --s5-trees: #0b2038; --s5-disc: #fdfdf8; --s5-accent: #0a4f9e;
  --s1-snow-low: 1;    --s1-snow-high: 1;
  --s2-snow-low: 0.25; --s2-snow-high: 1;
  --s3-snow-low: 0;    --s3-snow-high: 0.6;
  --s4-snow-low: 0;    --s4-snow-high: 0.8;
  --s5-snow-low: 0.5;  --s5-snow-high: 1;

  /* type */
  --font-heading: 'Figtree Variable', system-ui, sans-serif;
  --font-body: 'Figtree Variable', system-ui, sans-serif;
  --text-display: clamp(2.25rem, 1.35rem + 4vw, 4.5rem);
  --text-h2: clamp(1.75rem, 1.35rem + 1.8vw, 2.75rem);
  --text-h3: 1.25rem;
  --text-lead: clamp(1.06rem, 1rem + 0.35vw, 1.25rem);
  --text-body: 1.0625rem;
  --text-small: 0.875rem;
  --leading-display: 1.05;
  --leading-heading: 1.15;
  --leading-body: 1.6;
  --tracking-display: -0.02em;

  /* space */
  --space-1: 0.25rem; --space-2: 0.5rem; --space-3: 1rem; --space-4: 1.5rem;
  --space-5: 2.5rem;  --space-6: 4rem;   --space-7: 6rem;
  --clearing: clamp(35svh, 28svh + 8vw, 60svh);  /* open gap between sheets */
  --scene-height: clamp(26svh, 20svh + 9vw, 42svh);
  --page-width: 72rem;

  /* shape */
  --radius-sheet: 4px;
  --radius-button: 4px;
  --border: 1px solid var(--rule);
  --shadow-sheet: 0 1px 2px rgb(18 48 79 / 0.06), 0 12px 32px rgb(18 48 79 / 0.08);

  /* motion */
  --motion: 1;            /* 0 = still, 1 = as designed */
  --dur-fast: 150ms;      /* hover */
  --dur-reveal: 600ms;    /* sheets */
  --dur-season: 1400ms;   /* fallback season change */
  --ease-out: cubic-bezier(0.2, 0.7, 0.2, 1);
  --rise: calc(16px * var(--motion));
  --shift-far: calc(8px * var(--motion));
  --shift-brand: calc(18px * var(--motion));
  --shift-near: calc(32px * var(--motion));
  --shift-ground: calc(48px * var(--motion));
}
@media (prefers-reduced-motion: reduce) {
  [data-theme='alpine'] { --motion: 0; }
}
```

## Alternative colour sets (live switch)

Each replaces only the season stops. In all three, use `#0a4f9e` as the accent and keep the constant colours. Lowest contrast on their skies, blends included: ink 12.6, brand grey 4.7, brand blue 4.9, so all pass AA.

| Set | Token | Stop 1 | Stop 2 | Stop 3 | Stop 4 | Stop 5 |
|---|---|---|---|---|---|---|
| **One day** (dawn to blue hour) | sky | `#f3eff6` | `#eef5fb` | `#f7fafc` | `#fdf3e3` | `#e3eaf5` |
| | far | `#d8d3e3` | `#cfdff0` | `#d3e2ee` | `#e3d6cf` | `#b4c4de` |
| | near | `#7d83a8` | `#5f8db8` | `#4d86a8` | `#b98563` | `#36547f` |
| | ground | `#c9c6da` | `#b7d0e2` | `#a8c7b0` | `#e2b983` | `#12304f` |
| | trees | `#454a70` | `#2f5678` | `#2c5a55` | `#7a4a34` | `#0b2038` |
| **Glacier** (blues only, most sober) | sky | `#f4f8fc` | `#ecf3fa` | `#e9f1f8` | `#e4edf7` | `#dfe9f5` |
| | far | `#dbe7f3` | `#d2e1f0` | `#c9dbed` | `#c0d5ea` | `#b3cbe4` |
| | near | `#7fa5cb` | `#6f98c2` | `#5f8bb8` | `#4f7dac` | `#3a5a85` |
| | ground | `#f9fbfd` | `#e3edf6` | `#cbdcec` | `#a9c3dc` | `#12304f` |
| | trees | `#35506e` | `#304b69` | `#2a4563` | `#233d5a` | `#0b2038` |
| **Granite** (greys, one blue ridge) | sky | `#f6f7f8` | `#f1f3f5` | `#f3f2ef` | `#efeeea` | `#e8ebef` |
| | far | `#dfe2e6` | `#d7dbe0` | `#d6d5d1` | `#cfccc5` | `#c3c9d1` |
| | near | `#9aa2ab` | `#8b949e` | `#8d8c87` | `#807c74` | `#56616e` |
| | ground | `#fafafa` | `#dfe3e6` | `#d0cfca` | `#bdb9b0` | `#12304f` |
| | trees | `#4c555f` | `#444d57` | `#474641` | `#3f3b35` | `#1b2733` |

For the disc, use the Four Seasons values with *One day* and `#ffffff` with the other two.

## Alternative font pairings (live switch)

All are SIL OFL 1.1 and available through Fontsource. The Latin subset covers German and French; "œ" should still be checked in each file at build time.

| Pairing | Headings | Body | Character |
|---|---|---|---|
| **Poster** | Bricolage Grotesque 700 | Source Sans 3 400/600 | More personality, closer to an old travel poster |
| **Journal** | Newsreader 500 | Hanken Grotesk 400/600 | Serif headings: quieter, more advisory |

```css
[data-theme='alpine'][data-fonts='poster']  { --font-heading: 'Bricolage Grotesque Variable', sans-serif; --font-body: 'Source Sans 3 Variable', sans-serif; }
[data-theme='alpine'][data-fonts='journal'] { --font-heading: 'Newsreader Variable', serif; --font-body: 'Hanken Grotesk Variable', sans-serif; --tracking-display: -0.01em; }
```

## Token or structure?

| Switchable tokens | Specific to this theme |
|---|---|
| All colours and season stops, fonts, type scale, spacing, clearing size, radius, shadow, motion amount | The fixed SVG scene, the season timeline, white sheets with clearings, the list layout for services, the ridge-shaped four-step line |
