# Assets: Connected network

## Existing repo assets

| File | Used? | How |
| --- | --- | --- |
| `src/components/Logo.astro` | Yes | Header, on white. Unchanged, animation included. |
| `src/assets/logo.svg` | Fallback | Print and legal pages, on white. |
| `src/assets/logo-monogram.jpg` (1280 x 1280, 39 KB) | Yes | About section. A soft mask fades only the empty dark background at the edges; the letters fill roughly the middle half of the image and stay untouched. Serve about 480 and 960 px wide versions. |
| `src/assets/linkedin-banner-poster.jpg` | Reference only | Source of colours, tapered beams and depth. |
| `src/assets/linkedin-banner.mp4` (1536 x 384, 5 s, 385 KB) | No | Comparing consecutive frames of the right-hand part showed no movement: only the tagline text animates. Details in `concept.md`. |
| `src/assets/linkedin-cover.jpg` | No | Too small (1128 x 191). |
| `public/favicon.png` | Yes | Unchanged. |

**Rights to check.** The banner's network artwork may come from a stock library or a design template. Its licence is not recorded in the repo. This theme does not publish it on the page, and the new network must be an original composition in the same style, not a tracing.

## External images

**None downloaded, and none needed.** A drawn network is sharper, recolours with the tokens, and weighs a few KB.

I searched for free network images. Many Unsplash results were under the paid Unsplash+ licence. The two below are listed only as a record. I did not open their licence pages, and Pixabay's licence is not among those the brief accepts.

| Status | Page | Author | Accessed | Possible use |
| --- | --- | --- | --- | --- |
| Candidate, licence unverified | https://pixabay.com/en/network-points-lines-interfaces-2496202/ | Not recorded | 2026-12-30 (search result only) | Mood reference |
| Candidate, licence unverified | https://pixabay.com/illustrations/network-lines-programming-web-9091914/ | Not recorded | 2026-12-30 (search result only) | Mood reference |

## Fonts

Packages, licences and sizes are in `tokens.md`. No font files were downloaded.

## To be created

All drawings are inline SVG, coloured with tokens, with `aria-hidden="true"`. No text inside any drawing.

### 1. Hero network

- Canvas 720 x 640, placed right; the left 25% fades out towards the text.
- 16 nodes: 5 far (radius 22 to 34, 25% opacity, soft edge made with a radial gradient), 6 middle (radius 8 to 12), 5 near (radius 4 to 7, `--accent`). One near node uses `--glow`.
- About 18 links. Far links are wide pale bands. Near links are 1.5 px lines. Four are tapered beams: long triangles, wide at the bright node and ending in a point.
- Composition: one clear path from lower left to upper right, with open space. No even mesh and no triangles filling the area.
- Leave out the banner's circuit-board traces and dotted grid; they push it towards electronics.
- Store positions, depths and links as one small data file, so the drawing and the script share them.

### 2. Hero network, small screens

- Canvas 360 x 200, 8 nodes and 8 links chosen from the same data, one tapered beam.

### 3. Services line

- Canvas 1200 x 120, stretched to the row's width. Five nodes at 1/6, 1/3, 1/2, 2/3 and 5/6 of the width, alternately 20 px above and below the middle.
- Nodes are separate HTML dots, so they stay round when the line stretches; the line keeps a constant stroke width.
- Vertical version for small screens: a plain CSS line and dots.

### 4. "Is to should" drawing

- 120 x 32. Left: hollow ring in `--line-strong`. Right: filled `--accent` dot with halo. Between them: a line with one bend, because the path is not always straight.

### 5. Cycle loop

- 560 x 240 rounded rectangle path with a node at each corner, clockwise from top left; a small arrowhead in the middle of each side, including Adapt back to Definition.
- Small screens: 300 x 220, same shape. Labels are HTML text beside the nodes.

### 6. Contact convergence

- 1200 x 200. Three lines from the left and three from the right, starting outside the picture at different heights, meeting in one `--glow` node at bottom centre.
- Small screens: two lines per side.

### 7. Social sharing image

- 1200 x 630 JPEG, under 150 KB: hero network, tagline, and the logo on a white strip.
