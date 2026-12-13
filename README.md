<div align="center">

<img src="og.png" alt="QRDurian" width="560">

# QRDurian

**QR codes that don't look like QR codes.** A browser-based designer. Pick a look, drop a
logo, export a print-ready PNG or a clean vector SVG. Create codes locally without an account. Sharing and online publishing are optional.

[![License: MIT](https://img.shields.io/badge/license-MIT-3a1f7a.svg)](LICENSE)
&nbsp;[![Live](https://img.shields.io/badge/live-qrdurian.com-e8b300.svg)](https://qrdurian.com)
&nbsp;[![Scan test](https://github.com/enonforetsam/qrdurian/actions/workflows/test.yml/badge.svg)](https://github.com/enonforetsam/qrdurian/actions/workflows/test.yml)
&nbsp;[![No build step](https://img.shields.io/badge/build-none-2aa37a.svg)](#quick-start)

[Design one](https://qrdurian.com) ·
[Original lookbook](https://qrdurian.com/looks) ·
[Templates](https://qrdurian.com/templates.html) ·
[Share-link API](API.md)

</div>

## Quick start

```sh
git clone https://github.com/enonforetsam/qrdurian
open qrdurian/index.html
```

Keep the files together. The static editor works straight from the folder, including the PDF reader. To install it for offline use, run `npm run dev` and open [localhost](http://localhost:8090/) or serve the folder over HTTPS. Use **Tools → Offline access** to confirm readiness. Reopen on the same origin to access your local library.

Use Node 22.13 or newer for tests and the optional server. Run `npm test` with Chrome installed to check the editor, templates and server. Set `CHROME` to override the browser location.

## Using the editor

1. **Content** has 12 tools. Start with a link, Wi-Fi, WhatsApp, contact, email, phone, SMS, event, location, social profile or plain text. Pay Here restyles a payment code from your bank. Add UTM tags to HTTP or HTTPS links without leaving the editor.
2. **Scan QR** reads an image by upload, drop or paste. Camera scanning needs browser permission and a secure context such as HTTPS or localhost. Scanned content never opens automatically.
3. **Design** offers 108 templates, with 24 quick picks on the strip. Open **All looks** on desktop or **Looks** on mobile to browse illustrations, colors and occasions. Tropika, Bunga, Malam and Orchard use original vector artwork. Mix six module shapes, four ink finishes, corner shapes, hex colors, background blends, pattern strength, logos, text and stickers. Place up to three codes per artboard. Select the scan result to check each code.
4. **Export** creates PNG, JPG, SVG or single-page raster PDF artwork in ten formats. Sheets support PNG, JPG and PDF. Choose a filename, set the longest raster side up to 4096 px or download just the selected code as transparent PNG or vector SVG. Test the actual print on a phone.

Use **Theme** in the header (the color wheel on phones) to choose Durian, Lagoon, Roselle, Iris, Linen or Midnight. The editor remembers this preference in this browser. Pick **Looks** to change the QR artwork itself.

## Studio tools

Open **Tools** in the top bar. On phones, tap the small blocks icon.

- **Templates** lets you search all 108 looks and browse the six new collections. Try Batik Indigo or Kopitiam Pagi in the Malaysian collection.
- **Brand kits** extracts a logo palette locally. Pick ink, paper, background and type, save a kit or reuse recent colors, logos and fonts. These preferences stay on the device.
- **Frames & gradients** combines borders, badges or ribbons with angled and radial gradients of up to five colors. **Layers** changes the stacking order of QR cards, text, captions and stickers. Lock layers against movement, hide decorations or center movable items.
- **Mockups** shows the design on packaging, a business card or a shop window. Choose a photo to position a transparent QR on your own background. Download the result as a PNG.
- **Compare & repair** checks whether the QR contents match at three sizes and rates ink contrast. Pin a result, change the design and compare. The score is a guide. Always scan the final print.
- **Read a PDF** searches every page on this device. Choose an unlocked file up to 100 MB. It may miss tiny, damaged or densely packed codes. Select a result to use in the editor or download the list. **Document QR** publishes a downloadable file through a connected server.
- **Contact** can download a vCard or a business card PNG. **Social** supports Instagram, TikTok, YouTube and six more platforms.
- **Design assistant** suggests local templates based on keywords, colors and hex codes. **Generate with AI** sends the description to the provider configured on the optional server.

## Connected tools

Run `npm start` for a private local trial, open [the local workspace](http://127.0.0.1:8091/) and choose **Tools → Connection**. Read the [setup guide](server/README.md) before publishing. A persistent, publicly reachable HTTPS server is essential for printed dynamic codes.

Connected tools include editable destinations, countdowns and expiry dates, multi-link pages, smart app store redirects, file hosting, aggregate visit counts, and a shared library. Upload or open a shared design to opt into syncing explicit saves for the current tab. Refresh the team list to retrieve teammates’ revisions. The server rejects stale writes. All editors share one private key. Country counts require a trusted proxy, and generative AI requires a compatible provider. See the [security notes](SECURITY.md).

## Saving and privacy

The active draft autosaves in localStorage and includes incomplete fields. **Save** or **Cmd/Ctrl+S** creates a named checkpoint in IndexedDB. Use **My designs** to search, organize folders, tags and favorites, or mark a design as a reusable template. Version history keeps up to ten previous saves. Restore a version as a draft and save to keep it. Using a template preserves the active QR content. Named saves and the working draft are separate. Clearing browser data can erase both. Private browsing or low disk space can limit local storage.

For an editable backup, choose **Save → Download editable file**. Reopen a .qrdurian.json file through **My designs → Open file**. Backups carry artwork and full logos, without the undo stack. Design links omit large uploaded logos. Anyone with a design link, backup or QR image can recover the encoded data, including Wi-Fi passwords. To take a collection with you, choose **My designs → Back up**. Export all designs or the current filter as editable JSON with optional history, or a ZIP of individual PNGs. Both options are limited to 64 MB. Collection files exclude standalone brand kits, recent items, connection credentials and other browser preferences.

## Bulk creation

Choose **Bulk create** to make up to 50 single-code PNGs with your current style. Paste one value per line or import UTF-8 CSV with columns named **name** and **data**. Quote fields containing commas or line breaks. The name sets the filename and can also supply the caption. Choose a 1024 or 2048 px longest edge. Files are zipped locally. The limits are 256 KB of input and a 64 MB ZIP. Review any scan warnings before printing.

## Share links

The share format is append-only and documented in [API.md](API.md). The editor runs from a local folder or a static server. A link copied from a local file opens the public version, which may differ from your checkout.

## Contributing

Add a preset to `QUICK_LOOKS` or an illustrated design to `collection.js` and run `npm test`.
See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Design system

See [DESIGN.md](DESIGN.md) for the responsive workspace, artwork and accessibility rules.

## Architecture

The editor lives in **`index.html`** with local scripts and styles. No build step is needed. **`studio-art.js`** supplies shared frame, gradient and layer geometry. **`tools.js`** and **`connected.js`** contain the local and network tools. **`sw.js`** only caches the static application files. Update the cache release when changing the offline bundle. Marketing/SEO pages
(`about.html`, `looks.html`, `templates.html`, `404.html`) share `design-system.css` +
`design-system.js` (tokens + a Müller-Brockmann editorial grid); the per-look pages and
use-case landers are generated, self-contained HTML (see below). The editor loads qr-code-styling, Lucide, jsQR, PDF.js and Latin fonts from `vendor/`. See `vendor/LICENSES.txt` for versions and licenses. Standalone SVGs can request Google Fonts and use fallback faces in offline viewers.

Key invariants — **do not break these**:

1. **One layout function.** `sceneLayout(W,H)` is the single source of truth for where the
   QR card, caption, and outline sit. Preview, crop math, and exports all call it; preview
   and file can never disagree.
2. **Measure the actual artboard zone.** `fitPreview()` uses the editor container’s available dimensions and `designDims()` on every viewport. A ResizeObserver keeps the backing canvas in sync. Mobile sheet height is defined in `editor.css`.
3. **Responsive panel reparenting.** `isStudio()` and the studio media query both use 1100px. `placeLooks()` moves existing controls between sidebar slots and phone sheets without replacing their nodes. `openSheet()` keeps the active section consistent across both.
4. **Textures are defined twice on purpose.** `textureSVG()` (CSS tiles for the page) and
   `TEX_TILES` (canvas-native `Path2D` for exports) mirror each other — SVG images taint the
   canvas on iOS Safari and break `toBlob`. Keep the two renderers in sync. The illustrated frames use the same paths in both renderers. The illustrations in `illustrations.js` and Orchard use `frameArt` to paint on canvas or emit vector groups. The gallery uses the same scene renderer with a non-scannable sample symbol so a nearby thumbnail cannot redirect the camera.
5. **Floating dropdowns live on `<body>`.** The cards carry transforms (pop animations),
   which hijack `position: fixed` descendants — `#fmtList`/`#texList` are reparented at boot.

Render pipeline (PNG/JPG): `qr-code-styling` renders modules on transparency → `inkify()`
(jitter → blur+contrast threshold → pixel pass for rim pooling/grain, hard 45% alpha cutoff)
→ `drawScene()` composes background, texture pattern, white card, outline, ink QR, caption,
free texts, and stickers → `toBlob` download (print-sheet formats pass through
`sheetLayout()` first to tile the page). **SVG export mirrors the whole scene as clean
vector** ~ gradient/solid background, the texture as an SVG `<pattern>`, cards, outline,
caption, texts, and stickers; the ink aesthetic intentionally becomes crisp modules.
Copy and Save-to-Photos reuse the same canvas pipeline via the clipboard + Web Share APIs.

## API & AI access

Design links include the QR payload and styling. Use the editable file for a complete backup.

- **Query params** (human/AI-friendly): `qrdurian.com/?data=<content>&look=kopitiam&ink=stamp&caption=SCAN%20ME` (`theme=` kept as alias)
- **Hash format** (compact, what Copy design link produces): `qrdurian.com/#d=<base64url JSON>`
- **Embed**: append `?embed=1` for a chrome-less artboard made for iframes
- **MCP server** ([`mcp/`](mcp/)): live at `https://mcp.qrdurian.com/mcp` ~ two tools,
  `design_qr` + `list_looks`, so Claude & friends can create designs natively
- **[`llms.txt`](llms.txt)**: teaches any AI assistant to construct design links unaided

Full reference: **[API.md](API.md)**

## Repo files

| File | Purpose |
|---|---|
| `index.html` · `editor.css` | The editor engine and responsive studio chrome (no build) |
| `about.html` · `looks.html` · `templates.html` | About + FAQ · the 20-design gallery · 10 print-ready template deep links (SEO pages, on the shared grid) |
| `looks/*.html` (20) · `wifi-qr-code.html` `whatsapp-qr-code.html` `pay-here-qr-code.html` `wedding-qr-code.html` | Generated SEO pages: one per look + four use-case landers, each deep-linking the editor prefilled |
| `scripts/gen-look-pages.mjs` | Zero-dep generator: reads `LOOKS` out of `looks.html`, emits the look pages, landers, and `sitemap.xml` |
| `design-system.css` · `design-system.js` | Shared tokens + the Müller-Brockmann editorial grid for the marketing pages |
| `mcp/` · `llms.txt` · `API.md` | AI access: MCP server (stateless URL builder), AI primer, design-URL reference |
| `durian.svg` · `apple-touch-icon.png` · `icon-192.png` · `icon-512.png` | Brand mark / favicon / PWA icons |
| `manifest.json` · `sw.js` | Installable app and offline cache |
| `tools.js` · `tools.css` | Studio tools and file handling |
| `collection.js` · `studio-art.js` · `illustrations.js` | Templates and print geometry |
| `connected.js` · `connected.css` · `server/` | Connected tools and optional Node workspace |
| `og.png` / `og.html` · `apple-icon.html` | Social preview image / generator sources |
| `404.html` · `robots.txt` · `sitemap.xml` | Hosting hygiene |
| `LICENSE` | MIT |

## Deploy

- **Site:** push to `main` → GitHub → Cloudflare Pages serves **qrdurian.com**. Static files with a browser test workflow.
  A `staging` branch auto-builds a preview at `staging.qrdurian.pages.dev` — work there, then merge to `main`.
- **Local dev:** `python3 -m http.server 8400` in the repo root, open `localhost:8400`.
- **SEO pages:** after editing `LOOKS` in `looks.html`, run `node scripts/gen-look-pages.mjs`
  to regenerate `looks/`, the landers, and `sitemap.xml`.

## Contributing

Issues and PRs welcome. There's no build step — open `index.html` (or run a static server) and
edit. Please keep the [architecture invariants](#architecture) intact (one layout function,
CSS/JS height pairing, textures defined twice, etc.) and keep the app dependency-light and
no-signup. By contributing you agree your work is licensed under the project's MIT license.

## License

[MIT](LICENSE) © 2026 Danial Alias and qrdurian contributors. Free to use, modify, and
self-host.

---

Made in KL 🇲🇾 · spiky on the outside, scannable on the inside.
