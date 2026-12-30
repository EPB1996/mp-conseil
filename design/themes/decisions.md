# Decisions on the theme concepts

Decisions taken after the four concepts were written. Where a decision contradicts a theme's own files, this file wins until that theme is built.

## Decided (2026-12-30, site builder)

| # | Decision | Applies to |
|---|---|---|
| D1 | **No white header bar.** The site opens with only the logo, shown large; on scroll the logo is placed somewhere on the page. | Required for theme 4. Optional for themes 1–3. |
| D2 | **Theme 4 ends in a pink dawn tone.** | Theme 4 |
| D3 | **No pause button; the background keeps drifting gently the whole time.** Taken knowingly: this does not meet WCAG 2.2.2 (movement that starts by itself and lasts more than 5 seconds should be pausable). Visitors whose device is set to reduced motion still get a still background. | Themes 3, 4. Overrides the pause button in theme 4's `build-notes.md` and the settle-after-5-seconds behaviour in theme 3. |

## Heard on the call, to confirm

These were said during the same voice call but reached me only as a rough speech transcript, so they are recorded as understood, not as fixed.

| # | As understood | Applies to | Note |
|---|---|---|---|
| C1 | A page without mountains or pictures is acceptable. | Theme 1 | |
| C3 | Peaks may be real or invented, as long as they look good. Colourfulness: no clear answer heard. | Theme 2 | |
| C4 | A dark, technology-leaning look is acceptable. | Themes 3, 4 | |
| C5 | A landscape photo at the end is acceptable. | Theme 4 | Implied by D2. |

## How D1 changes each theme

The constraint behind the old white bar still holds: the wordmark's grey lettering is too faint on dark or blue backgrounds (about 2.9:1 on navy), and the logo must not be recoloured. The logo's journey solves it without a bar.

**Theme 4, Constellation to mountains** (updated in its `concept.md`):
- Arrival: white screen, only the large wordmark, painted in.
- First scroll: the white sheet lifts and uncovers the night network; the logo shrinks into the top-left corner as the small monogram (`src/assets/monogram/`, navy variant colours).
- While scrolling: monogram in the corner, no bar; language switch as plain text in the opposite corner.
- End: the full wordmark returns, large, over the bright dawn sky above the contact buttons.

**Theme 3, Connected network** (optional, not yet written into its files):
- Same arrival and first scroll as theme 4.
- The single line that runs down the page starts at the logo: it leaves the blue "p" as the white sheet lifts.
- No light area exists at the end, so the wordmark returns on a white card in the contact section, or the monogram is used there instead.

**Theme 1, Swiss minimal** (optional, not yet written into its files):
- The page is white throughout, so the wordmark can stay a wordmark. Arrival: the logo fills the grid's full width; on scroll it scales down and locks into the top-left grid column with no bar or border.
- The thin blue line starts from the "p", as in theme 3.

**Theme 2, Alpine** (optional, not yet written into its files):
- Arrival: the large wordmark over the pale winter sky, above the ridges. On scroll it shrinks into the top-left corner over the sky, which stays light in every season except dusk; at dusk the monogram replaces it.

## Open after these decisions

- Where exactly the small mark sits on phones, and whether section links are needed at all without a bar (the page is short).
- Theme 4: contrast of the grey wordmark against the dawn sky, to be measured on the chosen photo.
- D3: keep the drift slow and low-contrast so it does not distract from reading; revisit if the site ever has to meet a formal accessibility standard.
