# Assets

## Already in the repo

| File | Use here |
| --- | --- |
| `src/components/Logo.astro` | Intro and header, unchanged. The intro uses slightly shorter delays between letters |
| `src/assets/logo.svg` | Static logo where animation is off |
| `src/assets/logo-monogram.jpg` | Small image in About; its navy background matches |
| `src/assets/linkedin-banner-poster.jpg` | Visual reference for dot size, glow, colours and depth. Not shown |
| `src/assets/linkedin-banner.mp4` | Not loaded (saves 385 KB); the canvas replaces it |
| `src/assets/linkedin-cover.jpg` | Not used on the page |

What to copy from the banner: few dots rather than many, three depths (sharp, medium, blurred), thin lines, strong size differences. Leave out the circuit-board traces and the dotted grid.

## Downloaded photographs

All three pages stated "Free to use under the Unsplash License". The licence permits commercial use without permission or attribution; it forbids selling unmodified copies and building a competing image service ([licence](https://unsplash.com/license)). All accessed 2026-12-30.

### 1. Gadmertal at dawn or dusk: recommended

| | |
| --- | --- |
| File | `assets/gadmertal-dawn-ridges.jpg`, 2000×1500, 313 KB |
| Page | https://unsplash.com/photos/a-sunset-over-a-mountain-range-SXiEYFqd7Tk |
| Direct | https://images.unsplash.com/photo-1660387782727-5c08bbda637e |
| Author | Noah Dustin von Weissenfluh |
| Place | Gadmertal, Gadmen, Switzerland |
| Use | The merge and the contact background |

Why it is best:

- The mountains are already navy (`#0b1132`, `#0a1338`), so the page background blends in with little colour correction.
- Five overlapping ridges give the wireframe real depth.
- The bright part is only the top third. The lower 60% is dark and calm: a natural place for the contact text.
- It survives a phone crop, keeping the central massif.

Where the ridge sits (fractions of width and height, from the top left):

| x | 0.01 | 0.11 | 0.21 | 0.30 | 0.34 | 0.40 | 0.50 | 0.60 | 0.66 | 0.86 | 0.92 | 0.99 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| y | .26 | .28 | .33 | .34 | .37 | .34 | .31 | .35 | .35 | .39 | .33 | .29 |

This was measured automatically on a 400 px copy; good for planning, not for the final trace. Between x 0.69 and 0.82 the automatic result jumps to the nearer right-hand slope.

Weak points: there is no single famous peak, and the photo is called a *sunset* on its page. We can present it as first light, but the site must not claim it is a sunrise. Tiny village lights are visible and should stay.

### 2. Blue-hour silhouette near Sion: for the "All blue" set

| | |
| --- | --- |
| File | `assets/sion-blue-hour-silhouette.jpg`, 2000×1333, 40 KB |
| Page | https://unsplash.com/photos/the-silhouette-of-a-mountain-against-a-dark-blue-sky-G7sDNMQn_GA |
| Direct | https://images.unsplash.com/photo-1562422313-5195a5f0198a |
| Author | Martin Adams |
| Place | Sion, Switzerland |

The cleanest ridge of the three: one line rising from about y 0.70 at the left to a summit at x 0.50, y 0.50, then down to 0.65 at the right. It can be traced automatically. But the mountain is pure black with no detail, so the ending is less of a reveal: "real transformation" would look like a flat shape.

### 3. Matterhorn, first light: for the "First light" set

| | |
| --- | --- |
| File | `assets/matterhorn-first-light.jpg`, 2000×1125, 228 KB |
| Page | https://unsplash.com/photos/a-snow-covered-mountain-with-a-sky-background-rNF59uSHMWk |
| Direct | https://images.unsplash.com/photo-1711202461568-2c11989c65fa |
| Author | Mario Häfliger |
| Place | Switzerland |

The strongest symbol: a dark scene with only the peak in gold, summit at about x 0.62, y 0.21. Problems: the Matterhorn is a cliché, the summit is off-centre and needs its own phone crop (horizontal focus about 62%), and the busy snow and trees defeated automatic ridge detection, so it needs tracing by hand.

### Seen but not downloaded

| Photo | Note |
| --- | --- |
| [Matterhorn against a clear sky](https://unsplash.com/photos/majestic-mountain-peak-against-a-clear-sky-k282UiTGCUQ), Shpëtim Ujkani | Unsplash License. Very clean outline and dark foreground; grey, less mood |
| [Dusk view of the Eiger](https://commons.wikimedia.org/wiki/File:Dusk_view_of_the_Eiger.jpg), Wikimedia Commons | **Rejected:** CC BY-SA 4.0 requires attribution |

## To be created

| Asset | Description |
| --- | --- |
| Ridge data, one per photo | Five lines for Gadmertal, back to front: distant right hills; central massif; jagged far-left ridge; near-left slope; right slope. 25–60 points each, as fractions of the photo's width and height. Trace over the full 2000 px photo in an SVG editor. Mark true summits so a dot always lands on them. About 3 KB |
| Facet points | About 40 points inside the mountain bodies, on visible spurs and gullies, so triangles look like rock faces |
| Photo versions | 900, 1600 and 2000 px wide, WebP or AVIF. A test gave 7, 21 and 45 KB in WebP at quality 55–65. Use higher quality if the smooth sky shows bands |
| Static opening network | SVG, about 30 dots and 35 lines, composed like the banner: dense right, empty left. For no JavaScript and reduced motion |
| Static wireframe | SVG generated from the ridge data, same photo coordinates |
| Cycle graphic | Four outlined circles joined by a line, first filled, in `--accent`. HTML and CSS; labels stay real text |
| Pause icon | 20 px pause and play pair, 1.5 px stroke |
