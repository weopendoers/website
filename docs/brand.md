# Brand assets

The supplied sprout mark set the direction. A simple open circle emphasized accessibility but looked generic by itself. A linked-node mark suggested community but leaned on familiar technology imagery. The selected sprout within a continuous open form ties participation to practical growth and remains legible at small sizes. The website’s original line illustration extends the mark without depicting participants.

Use `horizontal.svg` on light backgrounds, `horizontal-dark.svg` on dark ones, and `horizontal-mono.svg` for one-color uses. The SVG originals are in `public/brand`. Use SVG on the site and for artwork that must scale cleanly. PNGs are rendered from those vectors at their export size.

| Asset                       |              PNG size |
| --------------------------- | --------------------: |
| Standalone sprout           |           1600 × 1100 |
| Wordmark                    |            3400 × 736 |
| Horizontal lockups          |            3400 × 720 |
| Avatar                      |           2048 × 2048 |
| Site and page sharing cards |           2400 × 1260 |
| Favicons                    | 64 × 64 and 256 × 256 |

The avatar works for GitHub and future social profiles. The 64-pixel favicon serves small browser and search contexts. Use the 256-pixel version when a larger square favicon is useful. The website uses upright DM Sans for headings and body copy and uses the color and layout tokens in `src/styles/site.css`.

Regenerate exports with `node scripts/export-brand.mjs`. Brand assets are outside the website’s MIT code license.

Regenerate the introduction’s 1600 × 900 WebP cover with
`uv run scripts/export-introduction-cover.py`. The script uses the official
sprout export.

## Visual system

- **Color** — Growth green `#176642` for primary links and actions, humanity
  ink `#172721` for text and dark surfaces, openness paper `#F4F6F1` for
  light backgrounds, and possibility green `#D5E3C3` for accents on dark
  surfaces. Campaign gold `#F5CE93` highlights labels and details against ink.
- **Type** — Use upright DM Sans and plain, sentence-case headings. Keep
  body text readable with generous line height and limit long text to a
  comfortable reading measure.
- **Photography and illustration** — Use documentary photos of real work with
  permission from identifiable participants. Use the illustrated sprout and
  connection motifs for abstract ideas. The homepage illustration can stay in
  place until there are suitable, approved photographs.
- **Layout and motion** — Pair text with a single focal image, use whitespace
  and rules to group related items, and let columns stack on small screens.
  Keep motion brief and respect reduced motion preferences.
- **Accessibility** — Check meaningful alternative text, keyboard focus,
  contrast, touch targets, and legibility at small widths and high zoom.

## The Year of Everyday AI

The campaign uses a distinct growing sprout with orbit lines and a gold seed.
The homepage uses `public/brand/everyday-ai.svg` with the campaign message
“One person. One real problem. One meaningful change.”
