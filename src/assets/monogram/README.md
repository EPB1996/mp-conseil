# MpConseil monogram (vector)

Vector versions of the 3D monogram render `../logo-monogram.jpg`, in the colours of the wordmark `../logo.svg` (grey `#666666`, blue `#0c61c2`).

## Files

| File | What it is | M | P | C | Background |
| --- | --- | --- | --- | --- | --- |
| `monogram-flat.svg` | Flat colours, transparent, tight crop | `#666666` | `#0c61c2` | `#b5b8be` at 94 % opacity | none |
| `monogram-gloss.svg` | Gradients, bowl highlight, soft shadow, transparent, tight crop | `#7a7a7a` → `#666666` → `#575757` | `#2b80dc` → `#0c61c2` → `#094c99` | `#dcdfe4` → `#b5b8be` → `#a0a4ab`, 94 % | none |
| `monogram-on-navy.svg` | Gloss on the render's navy (closest to the original) | `#8f97a1` → `#7f8791` → `#6b737d` | as gloss | as gloss | diagonal gradient `#123257` → `#0d2d50` (25 %) → `#0a1e3a` (50 %) → `#081a34` (78 %) → `#061832`, sampled from the JPEG |
| `monogram-on-night.svg` | Gloss on the site's night gradient | `#8f97a1` → `#7f8791` → `#6b737d` | as gloss | as gloss | diagonal gradient `#18365a` → `#0d1f38` → `#050c13` |
| `monogram-on-white.svg` | Gloss on white | as gloss | as gloss | `#cfd3d9` → `#aeb2b9` → `#9a9ea6`, 95 % (slightly darker to hold on white) | `#ffffff` |
| `monogram-on-paper.svg` | Gloss on paper | as gloss | as gloss | as on white | `#f5f7fa` |
| `monogram-on-blue.svg` | Reversed for brand blue | `#e3e7ed` → `#d3d9e1` → `#c2c9d3` (light grey) | `#ffffff` → `#e9eef5` (white) | `#1a3252` → `#0d1f38` → `#0a1830` (navy), 96 % | `#0c61c2` |
| `monogram-on-grey.svg` | Reversed for brand grey | `#ffffff` → `#eceef1` (white) | `#8ccbe6` → `#68b7d9` → `#4fa3c8` (sky) | `#3a3a3a` → `#2e2e2e` → `#242424` (charcoal), 96 % | `#666666` |

Other values: bowl highlight `#9fe0ff` (white on grey, off on blue); shadow `#020814` at 45 % (60–70 % on dark, `#1a2a44` at 28 % on white and paper); a 2 px white edge at 16 % on the gloss letters.

Colour decisions:

- **C** is `#b5b8be`, a light cool grey from the same family as the brand grey. It is slightly translucent, as in the render, so the M and P show faintly through it.
- **Dark backgrounds**: `#666666` on navy has a contrast of about 2.7:1, so the M is lightened to `#7f8791` (about 4.3:1), near the render's own blue-grey.
- **On blue**: the P is white. A light C did not separate from a white P, so the C is navy `#0d1f38` and the M light grey.
- **On grey**: the M is white. Brand blue on `#666666` is about 1:1, so the P uses sky `#68b7d9`. The C is charcoal, for the same reason as on blue.

## Structure

Every file has a `viewBox` and no fixed size, no raster data and no external references. Each letter is one `<path>` with the id `p`, `m` or `c`, stacked in that order (C in front). The two transparent files use `viewBox="318 392 640 508"`; the background files use `0 0 1280 1280` with the monogram where it sits in the render.

The gradient and filter ids (`gm`, `gp`, `gc`, `gh`, `sh`, `bg`) repeat across files. That is fine with `<img>` or CSS backgrounds; if two files are inlined in one HTML page, rename the ids in one of them.

## How the shapes were made

The letters were drawn by hand as simple geometry, in the pixel space of the 1280 × 1280 render. The render was first split into per-letter masks by colour, and the edges were measured from those masks; the paths were then checked by overlaying their outlines on the JPEG.

- **M**: a 13-point polygon with straight edges.
- **P**: an open ring (outer circle centre 756, 592, radius 169; inner circle centre 749, 588, radius 93) and an upright stem. The stem is a vertical bar (x 577 to 661, about the M's stroke width) with a straight left edge down to y 865, a bottom that sweeps up to the right in a quarter circle (centre 577, 781, radius 84), and a top-left corner cut parallel to the M's diagonal, leaving a channel of about 20 px between M and P as in the render.
- **C**: a concentric arc (centre 720, 704, radii 120 and 84) open to the right by 50° either side of horizontal.

## Known differences from the 3D render

- No extrusion, bevels or side walls; depth is a gradient, one highlight and one shadow per letter.
- Corners are sharp; the render's are slightly rounded.
- The M's right leg stops at the height of the inner V, as it does in the render, where the blue stem of the P carries on below it. The M is not completed down to the baseline.
- The P's stem follows the visible silhouette of the render (edges measured from the blue mask, within about 3 px). Its right edge (x 661) is hidden under the C and was read through the C's glass. As in the render, the stem and the ring are two separate pieces whose gap sits under the C.
- The P's ring is two true circles; in the render it is slightly elliptical from perspective (up to about 4 px).
- The C is an even 6 % translucent. The render's C has a clear left half and a glassy inner wall.
- The render's long cast shadows to the lower left and its vignette are not reproduced; the navy background is a single diagonal gradient.
