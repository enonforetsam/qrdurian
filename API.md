# QR Durian API

A design URL opens an editable QR in [QR Durian](https://qrdurian.com). Creating a URL needs no account, credential or API request. The [optional workspace API](#optional-workspace-api) manages published destinations and shared projects on a separately configured Node server.

## Query-param API (human-readable)

```text
https://qrdurian.com/?data=<content>&look=<name>&ink=<mood>&texture=<name>&caption=<text>
```

Encode each parameter with `URLSearchParams` or `encodeURIComponent`. The server receives the query string when someone opens the link. Keep private content and passwords out of it. For a compact design link, use the fragment format below.

| Parameter | Accepted values | Effect |
|---|---|---|
| `data` or `url` | Text up to 2,000 characters | QR content. Actual QR capacity depends on encoding and design settings. |
| `look` or `theme` | Look ID from the lists below | Sets the starting artwork. Other parameters override it. |
| `ink` | `sharp` `press` `stamp` `brush` | Ink rendering |
| `texture` | Texture ID from the list below | Background pattern |
| `caption` | Up to 80 characters | An empty caption hides it |
| `fg` | Six hex digits | QR ink |
| `base` | Six hex digits | Card behind the code |
| `bg` | Six hex digits | Artwork background. The editor color theme is a separate browser preference. |
| `outline` | Six hex digits | Outline color |
| `outlinew` | Integer 0–10 | Outline thickness. Zero removes the outline. |
| `capcolor` | Six hex digits | Caption color |
| `corner` | `rounded` `circle` `square` | Finder shape. Also accepts `extra-rounded` and `dot`. |
| `dot` | `rounded` `dots` `square` `extra-rounded` `classy` `classy-rounded` | Module shape |
| `font` | `urbanist` `playfair display` `caveat` `bebas neue` `space mono` | Caption font, case insensitive |
| `scenebg` | `gradient` `blend` `solid` `linear` `radial` | Background fill |
| `margin` | Integer 0–10 | Quiet zone |
| `format` | `square` `wide` `portrait` `business` `wallpaper` `poster` `story` `sheet` `tent` `counter` | Canvas or print layout. The final three export as PNG, JPG or PDF. |
| `eye` | `auto` `dot` `square` | Finder center |
| `end` | Six hex digits | Gradient end color |
| `logosize` | Integer 10–45 | Logo size |
| `cardradius` | Integer 0–24 | Card corner radius as a percentage |
| `capsize` | Integer 24–85 | Caption size in thousandths of the shorter side |
| `textureopacity` | Integer 0–100 | Pattern strength |
| `qrscale` | Number 0.35–0.8 | QR size within the available area |
| `embed` | `1` | Show only the artboard and attribution. The optional Node server disables framing. |

You may prefix a color with `#` if you URL-encode it as `%23`. A literal `#` would start the URL fragment.

### Looks and textures

- Illustrated looks include `tropika`, `bunga`, `malam` and `orchard`.
- Palette looks include `durian`, `matcha`, `midnight`, `ocean`, `berry`, `tangerine`, `mono`, `lavender`, `sky`, `sunset`, `mint` and `paper`.
- Looks with a caption include `kopitiam`, `makan`, `pay`, `wifi`, `wedding`, `music`, `receipt` and `neon`.
- For templates in [collection.js](collection.js), lowercase the label and replace each space with a hyphen. For example, **Batik Indigo** uses `look=batik-indigo` and `texture=art-batik-indigo`.
- Other textures are `none`, `tropika`, `bunga`, `malam`, `orchard`, `durians`, `topo`, `dots`, `grid`, `stripes`, `waves`, `crosses`, `spikes`, `leaves` and `hex`.

### Examples

```text
https://qrdurian.com/?data=https%3A%2F%2Fexample.com&look=matcha
https://qrdurian.com/?data=https%3A%2F%2Fexample.com%2Fmenu&look=kopitiam&caption=ORDER%20HERE
https://qrdurian.com/?data=https%3A%2F%2Fexample.com&look=batik-indigo&format=tent
https://qrdurian.com/?data=https%3A%2F%2Fexample.com&scenebg=linear&bg=FFDA4A&end=FF9E57
```

```html
<iframe title="QR design" src="https://qrdurian.com/?data=https%3A%2F%2Fexample.com&amp;look=neon&amp;embed=1"></iframe>
```

## Hash format (compact, used by Copy design link)

`https://qrdurian.com/#d=<base64url(JSON)>`

Serialize the design with `JSON.stringify`, encode it as UTF-8 and use unpadded base64url. Every field below is optional. Invalid values are ignored or reset to defaults. A valid design fragment takes priority over design query parameters and the local draft. When the editor imports a shared design, it preserves the caption across later look changes.

The browser excludes the fragment from HTTP requests. Anyone holding the link can decode it. Use an editable backup or a shared project if the design needs a larger logo.

| Key | Field | Valid values |
|---|---|---|
| `u` | QR content | String up to 2,000 characters |
| `n` | Caption | String up to 80 characters |
| `f` `b` `g` | Ink, card and background | Each `#rrggbb` |
| `o` `t` | Outline and caption color | Each `#rrggbb` |
| `w` `m` | Outline width and margin | Each 0–10 |
| `c` | Finder shape | `extra-rounded` `dot` `square`. The first two correspond to query values `rounded` and `circle`. |
| `y` | Module shape | Same values as `dot` |
| `q` | Caption font | Exact name `Urbanist`, `Playfair Display`, `Caveat`, `Bebas Neue` or `Space Mono` |
| `a` | QR size | Number 0.35–0.8, default 0.58 |
| `s` | Background fill | Same values as `scenebg` |
| `z` | Canvas | Same values as `format` |
| `x` | Texture | Same values as `texture` |
| `i` | Ink rendering | Same values as `ink` |
| `e` | Extra QR content | Up to two additional strings of up to 2,000 characters each |
| `p` | QR positions | Up to three entries, each `null` for automatic placement or `{x,y}` with relative centers from 0 to 1 |
| `v` | Text items | Up to eight `{t,x,y,s,f,c}` objects. Text up to 80 characters, relative x/y 0–1, size 0.02–0.2, font as in `q`, hex color. |
| `j` | Stickers | Up to ten `{t,k,x,y,s,c}` objects. Type `icon` with a supported sticker icon name or `emoji` with up to eight characters. Relative x/y 0–1, size 0.04–0.5 and hex tint. |
| `l` | Center logo | Base64 PNG, JPEG or WebP data URI up to 8,192 characters. Larger logos are omitted from the URL. |
| `h` | Finder center | `auto` `dot` `square` |
| `r` `d` `k` `T` | Logo size, corner radius, caption size, texture opacity | Integers in the corresponding query parameter ranges |
| `G` | Gradient end | `#rrggbb` |
| `A` | Gradient angle | Integer 0–360 degrees |
| `R` | Intermediate gradient stops | Array of up to three `#rrggbb` colors |
| `F` | Frame | `none` `double` `ticket` `arch` `badge` `ribbon` |
| `L` | Layer state | Object with `order`, `hidden` and `locked` arrays. See below. |
| `_c` | Customization flags | Boolean fields `n`, `q` and `l` for the caption, font and logo |

Layer arrays contain unique IDs drawn from `qr0`–`qr2`, `caption`, `text0`–`text7` and `sticker0`–`sticker9`. QR layers must stay visible. Each array can hold at most 22 IDs.

## Optional workspace API

Use the origin from [your self-hosted server](server/README.md). The static editor does not provide these endpoints. Every request under `/studio/v1/` requires `Authorization: Bearer <workspace-key>`. Send `Content-Type: application/json` with request bodies. Keep the key out of URLs, public client bundles and logs. The key grants full control of that workspace.

| Method and route under `/studio/v1/` | Result |
|---|---|
| `GET connect` | Public origin and whether AI is configured |
| `GET links` | Published destination records, excluding file bytes |
| `POST links` | Create a destination and return its record |
| `PUT links/{id}` | Update a destination while preserving its public address |
| `GET links/{id}/stats` | Aggregate `hits`, UTC `days`, `devices` and `countries` |
| `GET projects` | Shared design metadata |
| `GET projects/{id}` | Shared design with editable snapshot |
| `POST projects` or `PUT projects/{id}` | Create or update a shared design |
| `DELETE links/{id}` or `DELETE projects/{id}` | Remove an item. Send `{"version":1}` with its current version. |
| `POST design` | Send `{"prompt":"Midnight blue and gold"}` to a configured provider. Returns `name`, `caption`, `ink`, `paper` and `background`. |

Create requests return HTTP 201. For updates, include the current `version` with the complete record. Stale updates and deletions return 409. Errors include an `error` message.

A destination takes `name` (up to 80 characters), `kind` and optional `start` and `end` as Unix milliseconds or `null`. A destination keeps its original kind.

| Kind | Additional fields |
|---|---|
| `links` | `url` |
| `pages` | `items` with 1–12 `{name,url}` entries |
| `stores` | `ios`, `android` and fallback `url` |
| `files` | `filename` and base64 `file` without a data URI prefix. Omit both during updates to retain the current document. |

Use absolute HTTP or HTTPS destinations without embedded credentials. A published address is `{publicUrl}/q/{id}`. Anyone can open that address while active. Its visit totals include repeated requests, link previews and bots.

A shared project takes `name` (up to 64 characters) and `snapshot`. The snapshot contains `design` (the encoded value after `#d=`), `look`, export `type` (`png`, `jpg`, `svg` or `pdf`) and an optional separate raster `logo` for larger images. The server stores the submitted artwork and QR content, including any encoded passwords. See [Security](SECURITY.md) before sharing.

## MCP server (for AI assistants)

The [MCP server](mcp/) offers `design_qr` to construct an editor URL and `list_looks` to list looks supported by the MCP tool. A remote tool receives the arguments you supply.

```sh
claude mcp add --transport http qrdurian https://mcp.qrdurian.com/mcp
```

See [mcp/README.md](mcp/README.md) for setup and connection instructions.
