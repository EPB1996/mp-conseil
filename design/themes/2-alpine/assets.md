# Alpine: assets

## Existing repo assets

| File | Use |
|---|---|
| `src/components/Logo.astro`, `src/assets/logo.svg` | Header, unchanged, on solid white |
| `src/assets/logo-monogram.jpg` | About section, small (up to 14rem), as a dark blue square |
| `src/assets/linkedin-banner.mp4`, its poster, `linkedin-cover.jpg` | **Not used.** The dark glowing network belongs to themes 3 and 4 |
| `src/assets/logo-original.png` | Not used |
| `src/styles/palette.css` | `--brand-blue`, `--brand-grey` and `--ink` carry over; the dark banner blues do not |

The three zigzag ridges now in the hero of `src/pages/[lang]/index.astro` are a useful placeholder, but too generic for the final drawing.

## External: downloaded (1)

| Field | Record |
|---|---|
| Local file | `assets/eiger-moench-jungfrau-wengen.jpg` (JPEG, 1920 x 1280, 578 KB) |
| Shows | Wengen from Isenfluh, with the Eiger, Mönch and Jungfrau behind |
| Page | https://commons.wikimedia.org/wiki/File:Wengen_viewed_from_Isenfluh,_in_the_background,_the_Eiger,_M%C3%B6nch,_and_Jungfrau_peaks_rise.jpg |
| Direct URL | https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Wengen_viewed_from_Isenfluh%2C_in_the_background%2C_the_Eiger%2C_M%C3%B6nch%2C_and_Jungfrau_peaks_rise.jpg/1920px-Wengen_viewed_from_Isenfluh%2C_in_the_background%2C_the_Eiger%2C_M%C3%B6nch%2C_and_Jungfrau_peaks_rise.jpg |
| Author | Parchaco (Wikimedia Commons user), photo dated 2024-11-03 |
| Licence | CC0 1.0; attribution not required, according to the Commons file data. The licence is declared by the uploader. |
| Accessed | 2026-12-30 |
| Use | **Drawing reference only; not shown on the site.** It already contains the scene's layers: snowy peaks, a darker ridge in front, wooded slopes and foreground conifers. |

## External: candidates, not downloaded

Unsplash served a browser check to the download tool, so nothing was fetched from there. The licence line was read on each photo page. The Unsplash licence allows free commercial use without required attribution.

| Photo | Author | Licence | Possible use |
|---|---|---|---|
| [Mountains silhouetted in misty layers](https://unsplash.com/photos/mountains-silhouetted-in-misty-layers-e1JXtCOsKTw) (tagged Switzerland) | Claudio Schwarz | Unsplash licence | Reference for how ridges get paler with distance |
| [A sharp mountain ridge with peaks under a clear sky](https://unsplash.com/photos/a-sharp-mountain-ridge-with-peaks-under-a-clear-sky-zAJdjqplFUE) (Switzerland) | Pascal Debrunner | Unsplash licence | Reference for a sharp, asymmetric ridge line |
| [Panorama near Mürren with the Eiger, Mönch and Jungfrau, 1896-97](https://commons.wikimedia.org/wiki/File:Panorama_van_de_Alpen_nabij_M%C3%BCrren_met_de_Eiger,_M%C3%B6nch_en_de_Jungfrau,_RP-F-F01156-CQ.jpg) | Rijksmuseum (as listed) | CC0 | Wide outline reference; possible source for a very faint paper grain |

**Recommendation:** no photograph on the final site. All of them serve as drawing references.

## To be created

### 1. The scene (`ridges.svg`, inline, target under 25 KB)

Canvas 1600 x 600, anchored bottom centre and cropped at the sides. The two main peaks must sit between x = 440 and x = 1160, the part still visible on a phone. Every layer extends at least 60 px below the canvas, so parallax never uncovers an edge.

| Layer, back to front | Height of its highest point (from the bottom) | Drawing instructions |
|---|---|---|
| `disc` | Centre at 80% | Plain circle, about 70 px radius, right of the second peak. No rays or glow. |
| `far` | 75% | Snowy range traced from the photo and simplified to about 40 points: a broad left peak, a pointed central peak, a rising shoulder at the right edge. |
| `far-snow` | Same | 6 to 10 angular patches on the right-hand faces only, as if lit from one side. |
| `brand` | 52% | **The constant blue ridge.** One long, asymmetric line: a clear summit left of centre, then a long descent to the right, as in the darker ridge in the photo. About 25 points. |
| `brand-snow` | Same | Three or four narrow streaks below the summit. |
| `near` | 34% | Wooded slope falling from both sides to a low point right of centre; softer curves. |
| `near-snow` | Same | One broad cap along the upper edge. |
| `ground` | 16% | One gentle meadow curve, higher at the left. |
| `trees` | 26% | 7 to 9 larches in two uneven groups, none in the central third. Tall narrow triangles with slightly irregular edges, 40 to 90 px high. |

Style: flat fills, no outlines, no gradients inside shapes, straight segments with a few soft corners. No ridge may be symmetrical and no two summits may share a height. Fills come from the tokens.

### 2. Smaller items

| Item | Description |
|---|---|
| Four-step line | SVG polyline, 2 px, brand blue, with four points at different heights. It follows the outline of the `brand` ridge. The labels stay HTML. |
| Fallback scene | The same SVG with the winter colours fixed, for old browsers and print |
| Social preview image | 1200 x 630: winter scene, white area with the logo |

No service icons: numerals do the job, and generic HR icons would weaken the drawing.
