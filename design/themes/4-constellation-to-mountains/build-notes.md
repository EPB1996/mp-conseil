# Build notes

## Recommendation

Canvas 2D, one small script, no library. Build the Lite version first: it proves the photo match, and it is also the reduced-motion version.

| Option | For | Against | Verdict |
| --- | --- | --- | --- |
| SVG | Simple, sharp, works without JS when static | Updating some 500 elements per frame is heavy on phones | Static fallbacks only |
| **Canvas 2D** | No dependency; fine for a few hundred dots and lines; reads tokens easily | No free glow or depth | **Use this** |
| WebGL (three.js) | Thousands of particles, true 3D | A large library and shaders for an effect needing under 200 dots | No |

GSAP ScrollTrigger is not needed: we need one number (scroll position), not pinned scenes. CSS scroll-driven animations handle the photo and colour fades. They run in Chrome and Edge 115+, Safari 26+ and, since October 2026, Firefox 159 ([InfoQ](https://infoq.com/news/2026/12/firefox-159-scroll-animations)). Older browsers get the same values from the script.

## Page structure

```
<body data-theme="constellation">
  <div class="stage" aria-hidden="true">   fixed, full screen, behind everything
    1  background gradient                  --bg-0 to --bg-2
    2  <picture> closing photo              opacity: photo
    3  night tint over the photo            opacity: 1 - dawn
    4  <canvas>                             dots and lines
  </div>
  <header>  <main>  <footer>                normal page, in front
```

| New piece | Job |
| --- | --- |
| `Stage.astro` | The four layers, plus static SVG fallbacks |
| `Intro.astro` | White sheet with the existing `Logo.astro` |
| `constellation.ts` | Dots, lines, scroll. Estimated 5–8 KB compressed |
| `ridges/gadmertal.json` | Ridge lines as fractions of the photo |

The stage must be `100lvh` tall, not `100vh` or `100dvh`. Otherwise the phone address bar resizes it mid-scroll and the mountains jump.

## Technique

### 1. Progress

Record the top of each section on load, on resize and after fonts load. Turn the scroll position into progress `p` from 0 to 1 by interpolating between these anchors (storyboard in `concept.md`). Section lengths can then differ by language and device while the story stays in step.

Smooth it slightly, independent of frame rate: `shown += (p - shown) * (1 - exp(-dt * 8))`.

### 2. Dot positions

Every dot has two homes and moves between them:

- **free**: scattered evenly (spaced, not purely random), denser at the right on desktop
- **mountain**: a point on a ridge or rock face in the photo

```
m      = smoothstep(start_i, start_i + 0.16, p)     // 0 free, 1 mountain
drift  = two slow sine waves, own phase per dot      // about 8 px
bow    = sideways curve * sin(PI * m)                // avoids straight, robotic paths
pos    = mix(free + drift, mountain, m) + bow + drift * 0.06 * m
```

`start_i` runs from 0.38 (far ridge) to about 0.46 (near ridge) plus a small random offset, so the range builds from back to front and is complete by 0.62.

Match dots to targets by sorting both from left to right. Without this, dots cross the whole screen and it looks like chaos rather than order.

Positions depend only on progress and drift time, so scrolling back reverses exactly.

### 3. Finding the ridge

| Method | Result |
| --- | --- |
| Automatic edge detection | Tried on all three photos. Reliable for Sion, mostly right for Gadmertal, unusable for the Matterhorn |
| **Tracing by hand over the photo** | Exact, needed once per photo. **Recommended** |
| Invented mountains | Cannot match the photo, so the merge loses its point |

At layout time, resample the traced lines to the available number of dots: summits first, the rest evenly along the visible length. On a phone only the part of the photo inside the crop gets dots, so none are wasted off-screen.

### 4. Lines

Two sets, cross-faded by `m`:

| Set | Rule | Looks like |
| --- | --- | --- |
| Loose | Any two dots closer than a limit; opacity falls with distance. The limit grows from about 90 to 150 px over stages 1–2 | Banner network |
| Fixed | Each ridge dot to its next neighbour; each inner dot to its 3 nearest. Computed once per layout | Low-poly mountain |

Nearest neighbours alone never give a clean ridge; fixed edges alone cannot look alive at the start. A few triangles may get a very faint fill (4–8%) at 62–80%. If the facets look untidy, Delaunay triangulation ([Delaunator](https://github.com/mapbox/delaunator), ISC licence) can be run once offline, adding nothing to the page.

### 5. Dot counts

| | Phone | Tablet | Desktop |
| --- | --- | --- | --- |
| On ridges | 48 | 75 | 105 |
| In rock faces | 14 | 25 | 40 |
| Stay as stars | 13 | 20 | 25 |
| **Total** | **75** | **120** | **170** |

Checking all pairs at 170 dots is about 14,000 cheap comparisons per frame, so no spatial index is needed. These are starting values to tune by eye.

### 6. Scroll speed adds motion

Measure scroll speed, smooth it, cap it, and let it fade over about 0.6 s. It raises drift from about 8 to 20 px and speeds the drift up to 2.5 times; near dots shift slightly more than far ones. Multiply by `1 - m`, so finished mountains stay still. Add up drift time step by step; multiplying the clock by a changing speed makes dots jump.

### 7. The merge

| Progress | Photo | Night tint | Lines and dots |
| --- | --- | --- | --- |
| 0.80 | 0 | full | full |
| 0.84 | 60% | full: looks like blue hour | full, exactly on the ridges |
| 0.88 | 100% | half | 50% |
| 0.92 | 100% | off: dawn | 0, canvas stops |

The photo must be in place *before* the lines fade. That overlap is what the eye reads as "the lines became the mountain".

### 8. Alignment at every screen size

Photo and canvas use the same formula, so they cannot drift apart. It is what CSS does for `object-fit: cover; object-position: 48% 30%`:

```
s  = max(vw / 2000, vh / 1500)
ox = (vw - 2000 * s) * 0.48
oy = (vh - 1500 * s) * 0.30
screen = (ox + x * 2000 * s,  oy + y * 1500 * s)
```

Calculated for the Gadmertal photo:

| Screen | Ridge height from top | Part of photo width visible |
| --- | --- | --- |
| 360×640 | 26–37% | 0.28–0.70 |
| 390×844 | 26–37% | 0.31–0.66 |
| 768×1024 | 26–37% | 0.21–0.77 |
| 844×390 (phone sideways) | 24–41% | all |
| 1440×900 | 25–38% | all |
| 1920×900 | 24–41% | all |
| 2560×1080 | 23–42% | all |

The skyline always lands between 23% and 42% of the screen. Contact text can safely start at about 48%, on dark rock, without per-device crops. On sideways phones the contact block is taller than the space left; there it simply scrolls over the image on its panel.

### 9. Drawing

- Glow: draw one soft dot image once and stamp it. Canvas `shadowBlur` is slow.
- Group lines into 4–5 opacity steps and draw each group in one go.
- Limit canvas resolution to 2× (1.5× on phones).
- Three depths as in the banner; only some 6 large blurred dots.

### 10. Logo intro

Pure CSS: sheet and logo animate away by themselves, so a script failure can never leave the page covered. The current logo takes about 2.8 s; shortening the per-letter delay from 0.2 to 0.12 s gives about 2.1 s. A small script skips it on scroll, tap or key, and remembers it for the visit in `sessionStorage` (not a cookie, but mention it in the privacy notice). The page text is in the HTML underneath from the start.

## Performance

| Item | Compressed size |
| --- | --- |
| HTML, CSS | about 20 KB (estimate) |
| Script and ridge data | about 10 KB (estimate) |
| One variable font, Latin | about 25–50 KB (estimate) |
| Monogram, lazy | under 40 KB |
| Photo, loaded once the visitor reaches Services | 7–60 KB (measured 7–45 KB in WebP) |
| **Total** | **about 200 KB**, well under 1 MB |

- Full frame rate while scrolling, 30 fps when only drifting.
- Stop completely when the tab is hidden, after the merge, and when paused.
- If frames take over 22 ms for one second, halve the loose lines, then the dots; if still slow, switch to Lite.

## Fallbacks

| Case | What the visitor sees |
| --- | --- |
| No JavaScript | Navy page, static network drawing in the opening, all text visible, photo with faint wireframe behind Contact. Where CSS scroll animations work, the Lite cross-fade plays |
| Reduced motion | No intro, drift or travel. The three still layers swap with short fades |
| Weak or small phone | 75 dots, lower resolution, then Lite if slow |
| Canvas fails | Script never sets the `canvas-ready` class, so the static layers stay |
| Photo fails | Wireframe does not fade; it remains as the ending |
| Print | Stage hidden, dark text on white |

## Accessibility

- **A pause button is required.** Movement that starts by itself, lasts over 5 seconds and appears beside other content needs a way to stop it; there is no exception for decoration ([WCAG 2.2.2](https://www.w3.org/WAI/WCAG21/Understanding/pause-stop-hide.html)). Put a small button at the bottom left. Its label ("Pause animation") is one new text in three languages. Without a button, the drift must stop within 5 seconds.
- The stage is hidden from screen readers and ignores clicks.
- Contrast figures are in `tokens.md`. Focus outlines: 2 px `--node` on dark, `--brand` on the white header.
- No scroll hijacking; anchors, keyboard and find-in-page work normally.

## Lite variant

Three fixed layers in photo coordinates: network SVG, wireframe SVG, photo. CSS scroll timelines fade network to wireframe during Approach, and wireframe to photo in the pause.

- **Kept:** the story, exact alignment, dawn ending, all tokens except density and energy.
- **Lost:** drift, travelling dots, reaction to scroll speed.
- No pause button needed, because nothing moves by itself.

## Effort

Assumes a Claude Code agent writes the code and a person judges the result.

| Part | Agent | Person |
| --- | --- | --- |
| Lite: layout, tokens, photo, ridge trace, still layers | 0.5–1 h | 1–2 h, mostly checking the trace |
| Full: moving dots, merge, intro, pause, slow-device handling | 0.5–1.5 h more | 2–4 h more, tuning and testing on real phones |
| **Total** | **1–2.5 h** | **3–6 h** |

Rough estimates. The tuning is the uncertain part: "calm" versus "busy" is a matter of taste and needs several rounds.

## Research: what others do

Opened and read, unless marked.

| Source | Lesson |
| --- | --- |
| [Particle constellation](https://hamza-syrage.is-a.dev/labs/particle-constellation) | Exactly our stage 1: Canvas 2D, 55 dots, line opacity `1 - distance / limit`. All-pairs checking is fine at this size; needs help only at 500+. Does not cover reduced motion |
| [Codrops: Scroll-based animations in Three.js](https://tympanus.net/codrops/2022/01/05/crafting-scroll-based-animations-in-three-js/) | Fixed canvas behind normal HTML. Transparent canvas over a page colour hides elastic overscroll. Smooth by elapsed time, not by frame |
| [Codrops: Case Study 84—24](https://tympanus.net/codrops/?p=76730) | Wireframe turns into a solid on scroll. It works because both come from the *same* geometry; our version is tracing the photo |
| [Codrops: Interactive particles](https://tympanus.net/codrops/2019/01/17/interactive-particles-with-three-js/) | Point cloud from image pixels, dropping dark ones: 57,600 candidates. Shows why we use ridge lines, not pixels: 100 well-placed dots draw a mountain |
| [Codrops: Building Ridgeline](https://tympanus.net/codrops/2026/07/22/building-ridgeline-engineering-a-real-time-3d-experience-in-webflow/) | Scroll-driven 3D mountains from elevation data. Most speed came from removing things, such as replacing an animated blur with a fade. Also: dither dark gradients against banding |
| [Whiteout, an ascent](https://www.awwwards.com/inspiration/scroll-is-altitude-whiteout-an-ascent) (description only) | "Scroll is altitude": one clear metaphor per scroll. Uses Three.js; far heavier than we need |
| [d3-Delaunay mountain](https://codepen.io/dilums/pen/JjRxvGY) (search result only, page not readable) | Ridge points from noise, then triangulated: a possible model for facets |

No example was found that combines all three steps (network, wireframe, matching photo).

## Open questions for the owner

1. Is a photograph acceptable at the end? The questionnaire says "no photos for now", which probably meant portraits.
2. Pink dawn, or blue to the end?
3. Is the 2-second logo intro welcome, or should the page start at once?
4. Is constant gentle drift wanted, with a pause button, or movement only while scrolling?
5. Full or Lite, after seeing both on her own phone?
