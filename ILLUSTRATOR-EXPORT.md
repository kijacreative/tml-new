# Taylor Made Law — Illustrator export (1920px)

## Files

| File | Purpose |
|------|---------|
| `TML-homepage-1920.svg` | Editable vector layout (linked images in `assets/export/`) |
| `TML-homepage-1920-embedded.svg` | Same layout with images embedded (best for Illustrator) |
| `assets/export/` | Hero still, photos, avatars (video replaced by still frame) |
| `scripts/build-svg-1920.mjs` | Regenerate SVG from spec |
| `scripts/download-assets.mjs` | Re-download Unsplash assets (requires network) |

## Open in Adobe Illustrator

1. Open **`TML-homepage-1920-embedded.svg`** in Illustrator (File → Open).
2. Install fonts if prompted:
   - **DM Serif Display** (headlines)
   - **Inter** (body UI)
3. Save as **`TML-homepage-1920.ai`** (File → Save As → Illustrator AI).
4. Dashed purple rectangles are **artboard guides** — delete the `Artboard-Guides` group after splitting artboards, or use Object → Artboards → Fit to artwork.

## Brand colors (Swatches)

| Name | Hex |
|------|-----|
| Crushed Purple Deep | `#3a164d` |
| Crushed Purple | `#6a2771` |
| Mocha Mousse | `#a47864` |
| Mocha Light | `#c49b8a` |
| Soft Cream | `#f5efe2` |
| Cream Warm | `#faf8f5` |
| Cherry Red | `#993333` |
| Ink | `#1a1024` |
| Shady Character | `#4c4b50` |

## Hero video

The HTML video is represented by a **still image** (`assets/export/hero-still.jpg`) with the same purple/cherry gradient overlay as the site.

## Regenerate

```bash
cd scripts
node download-assets.mjs   # optional — refresh photos from web
node build-svg-1920.mjs
node embed-svg-images.mjs
```

## Note on fidelity

This export uses **live SVG text** and **placed images** so type and colors stay editable. Complex UI mocks (Case Exchange dashboard, referral pipeline) are simplified compared to the HTML; rebuild those modules in Illustrator using the HTML preview as reference (`index.html` at 1920px width).
