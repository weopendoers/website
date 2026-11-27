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
