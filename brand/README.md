# My African Network — Brand asset kit

## Approved identity
- Exact brand name: **My African Network** (formerly Adunyaa).
- Domain target: `myafricannetwork.com` (registration not confirmed).
- Approved logo: Version 1, green-and-gold Africa silhouette with connected nodes.
- Brand palette: deep African green `#103B32`, muted gold `#C99B49`, white `#FFFFFF`, off-white `#F8F6F0`, near-black `#101010`.
- Proposed (not yet formally approved) tagline: Connect. Work. Belong.
- English and French interfaces must retain the exact English brand name.

## Use this logo, not the alternate concepts
The assets in `01_Approved_Logo` are the production-oriented assets. The other two visual concepts in `02_Concept_References` are included for historical reference only; do not use them in the application.

The SVGs are actual scalable vector paths traced from the approved concept; they contain no font dependency or embedded bitmap. The original artwork is included separately as a reference. The vector kit uses normalized brand colors and a small amount of contour smoothing: minor differences from the original are expected.

## Recommended implementation
| Placement | Asset |
|---|---|
| Main web header on light backgrounds | `01_Approved_Logo/SVG/MAN_Logo_Horizontal.svg` |
| Header on dark backgrounds | `01_Approved_Logo/SVG/MAN_Logo_Horizontal_Reverse.svg` |
| Mobile nav/compact placements | `01_Approved_Logo/SVG/MAN_Icon.svg` |
| Marketing or centered login | `01_Approved_Logo/SVG/MAN_Logo_Stacked.svg` |
| Favicon | `01_Approved_Logo/App_Icons/favicon.svg` and `favicon.ico` |
| Apple touch icon | `01_Approved_Logo/App_Icons/apple-touch-icon.png` |
| PWA/app icon | `01_Approved_Logo/App_Icons/app-icon-192.png`, `app-icon-512.png` |
| Store/app icon source | `01_Approved_Logo/App_Icons/app-icon-1024.png` |
| Email/social or system without SVG | `01_Approved_Logo/PNG/MAN_Logo_Horizontal_1200.png` |
| Printer/vector production | `01_Approved_Logo/Print/MAN_Logo_Horizontal.pdf` or `.eps` |
| Single-color applications | `MAN_Logo_Monochrome_Black.svg` / `MAN_Logo_Monochrome_White.svg` |

SVG and most PNG/WebP exports have transparent backgrounds. Explicitly named white-background, dark-background assets and JPGs have solid backgrounds. App icon PNGs have a white square background so the operating system can apply its mask. For maskable PWA icons, validate the platform-specific safe-zone before deployment. White and reverse assets must be displayed on dark backgrounds.

## Brand update prompt
Replace all user-facing instances of Adunyaa with My African Network and install the approved logo assets. Update page metadata, bilingual marketing copy, headers, footers, icons and branding. Keep existing functionality, data, routes, APIs, auth integration, and database fields intact. Do not register or configure the target domain without owner confirmation. Match brand colors through CSS variables. Preserve semantic labels/alt text. Keep logo aspect ratios and do not distort, recolor, add gradients or redesign the mark. Render SVG via normal application asset handling; use the supplied PNGs for clients without SVG support.

Primary value proposition: jobs, businesses, services, community and opportunities for Africans living abroad. Preserve the employment and economic opportunity focus, rather than turning this into a generic social network.

## Files
- SVG: fully vector, scalable, with text converted to paths.
- PNG: transparent, multiple sizes.
- JPG: white background, raster fallback for graphics.
- WebP: lossless transparent raster for web.
- PDF/EPS: scalable print versions; colors are RGB, not a certified CMYK/Pantone print specification.
- App_Icons: install icons, favicon and Apple touch icon.
- Concept_References: original AI-generated PNGs, including the approved reference.

No trademark search or registration is represented by this brand kit.
