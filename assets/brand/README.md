# codegrowth brand assets

| File | Use |
| --- | --- |
| `mark.svg` | The mark on its own: a line that climbs, then drops after pruning. Readable at 16 px. Also `docs/favicon.svg`. |
| `logo-light.svg`, `logo-dark.svg` | Mark plus wordmark, for light and dark backgrounds. The README header uses these. |
| `icon-1024.png` | The mark at 1024 x 1024. Copied to `.claude-plugin/icon.png` for the plugin directory. |
| `docs/favicon-32.png`, `docs/apple-touch-icon.png` | The mark at 32 px and 180 px (square, iOS rounds the corners) for the Pages site's favicon and home-screen icon. |
| `social-preview.png` | 1280 x 640 image for GitHub's social preview (Settings > General > Social preview) and the Pages site's `og:image`. |

Colors come from the chart palette: blue `#338ced` (growth), green `#00b894` (pruned), tile `#111827`.

To re-export the PNGs, open the SVG in a browser at the target size and screenshot it, or use Playwright.
