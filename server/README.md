# QR Durian online tools

The static editor works independently. The optional Node server adds an editable address for printed codes, hosted pages and documents, visit counts, shared editable designs and an optional AI provider.

## Try it on your own computer

Use Node 22.13 or newer. No package installation or build is needed. Run this command from the repository root.

```sh
node server/run.mjs
```

Open [the local editor](http://127.0.0.1:8091/) and choose **Tools → Connection**. The server prints the location of the generated key file. Open that file privately and paste its contents into **Connection**. The default data folder is `~/.qrdurian`. A Node warning about SQLite being experimental is expected on some versions.

By default a key is held in memory until you reload the tab. **Remember the key** stores it in that browser’s local storage in plain text. Only use this option on a trusted device. **Disconnect & forget key** clears that browser’s key.

## Before you print

Localhost codes only work on the computer running the server. Set up a stable public HTTPS origin first. Keep the origin and SQLite database for as long as the printed codes are in use.

1. Run the server as a dedicated unprivileged user on persistent storage. Keep the data directory outside your public web root. Use one process per database.
2. Set `QRD_PUBLIC_URL` to a bare HTTPS origin such as `https://qr.example.org`. Start the server with that configuration.
3. Reverse proxy that origin to `127.0.0.1:8091` with HTTPS. Allow JSON uploads up to 15 MiB for base64-encoded 10 MiB documents. Pass the Authorization header. Disable proxy caching of `/q/` and `/studio/v1/`. Set appropriate request limits, especially for uploads and paid AI calls.
4. Open the editor on that origin and connect with your private key. Publish a destination, choose **Use in QR**, and scan it on a phone before ordering prints.
5. For later changes, edit the existing destination. Its address stays fixed. Deleting it permanently breaks printed codes using that address and deletes its aggregate counts and any associated file.

The Node server serves the editor and public assets from the checkout. Never expose a generic directory server for the checkout or data directory. To run the editor on a separate website, list its exact HTTPS origin in `QRD_EDITOR_ORIGINS`. Keep the editor and host trustworthy because the key grants full access.

## Publishing and scan activity

- **Dynamic links** redirect to an HTTP or HTTPS page. **Link pages** display up to 12 labeled choices. **App stores** use the requesting browser’s device information to choose iOS, Android or a fallback website.
- **Documents** serve PDF, DOCX, PPTX, XLSX, ODT, TXT or CSV files as downloads. Maximum size is 10 MiB. Files are public to anyone with the link while active. The server checks extensions and the PDF signature. It does not scan for malware.
- Set optional start and expiry times in your local time zone. Early requests see a countdown. Expired links return HTTP 410 until the schedule is changed.
- **Scans** counts successful GET requests to an active address, including repeated visits, previews and bots. It cannot count unique people or camera scans that never open the address. The database only stores day in UTC, broad device category, optional country code and aggregate counts for visits. No raw IP addresses or user agents are written to the database. Review your reverse proxy and hosting logs separately.
- For approximate countries, set `QRD_COUNTRY_HEADER` to a trusted proxy header such as `CF-IPCountry` only if that proxy overwrites incoming values and clients cannot reach the Node server directly. Otherwise leave it unset for **Unknown**. No third-party geolocation requests are made.

## Shared designs and access

Each installation is one shared workspace. Send the origin and key privately to trusted editors. All key holders can read, update and delete all workspace data. There are no individual accounts, roles or recovery for deleted items.

Open **Shared designs** and choose **Upload a new copy** to send the editor artwork, logos and active QR content, including any encoded passwords. Private local drafts and other designs stay in the browser. On another device, connect and choose **Open**. Edit locally and use **Replace with current** to save changes back to the workspace. Alternatively, after opening or uploading a shared design, choose **Save** and enable **Also sync saves**. This opt-in follows explicit saves to that project in the current tab. Opening another design, saving as a copy or reloading ends the link. Draft autosaves stay local. A failed sync leaves the local save intact. Refresh to retrieve changes made elsewhere. Version checks reject stale writes. Save a new copy to preserve your edits before reopening another editor’s version.

The database stores uploaded content in plain text. Use access-controlled storage and backups. For a consistent offline backup, stop the process cleanly and copy the private data directory, including any SQLite sidecar files. Protect generated keys separately from shared content. To rotate access, restart with a fresh high-entropy `QRD_WORKSPACE_KEY` and redistribute it privately. Make sure future starts keep that setting. Printed codes keep working across key rotation.

## Configuration

| Environment variable | Default or purpose |
| --- | --- |
| `PORT` | 8091 |
| `QRD_BIND` | 127.0.0.1 |
| `QRD_DATA` | `~/.qrdurian`, containing `studio.sqlite` and the generated `workspace.key` |
| `QRD_PUBLIC_URL` | `http://127.0.0.1:8091` using the configured port |
| `QRD_WORKSPACE_KEY` | Override the generated key. Use 32 random bytes encoded as base64url or hex. |
| `QRD_EDITOR_ORIGINS` | Optional comma-separated list of additional exact editor origins |
| `QRD_COUNTRY_HEADER` | Optional trusted country header, disabled by default |
| `QRD_AI_URL` | Optional HTTPS chat completions endpoint, or a trusted local model endpoint |
| `QRD_AI_MODEL` | Provider’s model identifier |
| `QRD_AI_KEY` | Optional provider bearer credential, kept on the server |

AI requests are disabled without both URL and model. An explicit suggestion request sends the entered prompt with palette instructions to the configured provider. Keep private information out of that prompt. Providers may charge for usage and retain prompts. The server limits output to short text, three hex colors and an ink-to-paper contrast ratio of at least 4.5 to 1. Check the final printed code on a phone.

## Test locally

```sh
node --test server/workspace.test.mjs
```

The tests use temporary SQLite databases, local requests and a mock design provider. For an optional browser check with Playwright and Chromium available, run `node server/browser-check.mjs`. Set `CHROMIUM_PATH` if your Chromium executable is outside Playwright’s installation.
