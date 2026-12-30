# Theme 4: Constellation to mountains

## The idea

A living version of the LinkedIn banner's network sits behind the whole page. As the visitor scrolls, its loose dots connect, settle into a wireframe mountain range, and finally give way to a real Swiss valley at dawn, whose ridges sit exactly where the lines were. The tagline becomes the story: *Mindset shift* (loose dots), *Connecting dots* (lines), *Real transformation* (real mountains).

## Who it suits

An owner who wants one strong image people remember and mention. It says: "we start with your scattered situation, find the connections, and end with something solid."

## Scroll storyboard

Percentages are for orientation. In the build, each stage is tied to the position of its section, not to the raw page height, because German text and phones make the page longer.

| Scroll | In front | Network behind | Colour mood |
| --- | --- | --- | --- |
| Before scroll | Only the large wordmark, painted on white | Hidden | White |
| 0–12% | Opening | Scattered dots drift; only a few short lines | Night: near-black to navy, as in the banner |
| 12–38% | Services | More dots link up. Scrolling adds movement, which dies away in under a second | Navy |
| 38–62% | Approach | Dots travel to the ridges, most distant ridge first, nearest last. Loose links fade as ridge lines appear | Navy, slightly lighter towards the horizon |
| 62–80% | About | Mountain wireframe complete and almost still; a few dots remain as stars | Deep blue |
| 80–90% | **Nothing: a clear pause** of about 70% of a screen | The merge. Photo appears under the lines, then lines and dots fade | Blue hour turning to dawn |
| 90–100% | Large wordmark, contact, footer | Gone. Real mountains | Pink and gold sky (confirmed: the page ends in pink dawn), dark navy valley below |

Scrolling back up plays everything in reverse.

## Section by section

**Logo, not a header bar.** *(Changed 2026-12-30 by decision of the site builder: no white header bar.)* The page has no permanent bar. The logo's journey replaces it:

1. **Arrival:** the screen is white and shows only the wordmark logo, large and centred, painted in by the existing animation. Nothing else is on screen.
2. **First scroll:** the white sheet lifts away and uncovers the night network. As it lifts, the large logo shrinks and travels to the top-left corner, where it becomes the small monogram mark (`src/assets/monogram/monogram-gloss.svg`, with the lightened M used on navy). The monogram is used here because the wordmark's grey lettering is too faint on navy (contrast 2.9:1) and the logo itself must not be recoloured.
3. **While scrolling:** the small monogram stays in the corner with no bar behind it and links back to the top. The language switch sits in the opposite corner as plain light text. Section links are dropped from the top of the page; the page is one continuous scroll.
4. **At the end:** over the bright dawn sky the full wordmark returns, large, above the contact buttons. The pink and gold sky is light enough for the grey lettering (to be measured against the chosen photo; if a part of the sky is too dark, the wordmark sits on the lightest band near the horizon).

Scrolling back to the very top reverses the journey and shows the large wordmark on white again.

**Opening.** After the white sheet has lifted, the tagline stands left in large white type, one sentence per line; the network is densest on the right, as in the banner. The intro plays in full only on the first visit of a session; any scroll, tap or key moves on immediately.

**Services.** Five near-opaque navy panels: two columns on desktop, one on phones. Wide gaps and margins let the network show *between* panels rather than through them.

**Approach.** Three open columns with a thin blue line above each, on one wide panel. The cycle (Definition → Test → Evidence → Adapt) is drawn as four connected nodes. Behind it the dots start moving into order, which mirrors "from is to should".

**About.** One narrow panel on the left; the finished wireframe is visible on the right. The 3D monogram appears small.

**Pause and merge.** No text. Nothing competes with the key moment.

**Contact.** The heading and two buttons sit in the dark lower part of the photo, below the ridges. Text never sits on the bright sky.

**Footer.** Solid night blue.

## How text stays readable

- Panels are 86% opaque navy. Even over the brightest sky or a glowing dot, body text keeps at least 9.8:1 and secondary text 6.5:1.
- The opening has no panel but a soft dark gradient behind the text, and dots there are dimmed.

## What makes it memorable

The lines are traced from the photograph itself. When the photo appears, every wireframe peak is already on its real peak.

## How it differs

| Theme | Difference |
| --- | --- |
| 1 Swiss minimal | No imagery there; here the image is the story |
| 2 Alpine | Light, illustrated and seasonal there; dark and photographic at the end here |
| 3 Connected network | The network stays a network there; here it turns into something |

## Weaknesses and risks

- **Too fancy.** The client asked for "not too fancy but memorable". Restraint rules: one effect only, no mouse interaction, no sound, no scroll hijacking, no 3D camera, small slow dots, still when the mountains are complete.
- **Familiar motif.** Dot networks are common on technology sites. The mountain match is what justifies it; if that is cut, choose theme 3.
- **Constant movement can distract** and accessibility rules require a way to stop it, so there is a small pause button.
- **Short page.** With little content the change may feel rushed. The pause and generous spacing give it room.
- **Pink dawn sky** is a new colour beside the brand blue. An all-blue ending is available (see `tokens.md`).
- **Most work of the four themes**, and the only one needing testing on real phones.

## Simpler variant

"Lite" keeps the story with three still layers: a drawn network, a drawn wireframe, the photo. They cross-fade with scroll in plain CSS. Dots do not travel, but the wireframe still lines up with the photo, so the key moment survives at roughly a third of the work. It doubles as the reduced-motion version, so build it first.
