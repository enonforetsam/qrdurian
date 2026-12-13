# Security

## Report a vulnerability

Email [danial.alias1@gmail.com](mailto:danial.alias1@gmail.com) privately. Include steps to reproduce with sample data, the affected version or page, and your browser or Node version. Remove real workspace keys, passwords and private QR content. Expect a reply within a week and credit in the fix if you want it. Please wait until a fix is available before filing a public issue that could put visitors at risk.

## What stays on this device

The editor generates static QR codes, scans camera frames and images, reads PDFs, matches local design suggestions and prepares exports in the browser. **Read a PDF** processes a document locally. **Document QR** publishes a document through an optional workspace.

- The draft in local storage can include incomplete fields and passwords. IndexedDB stores named designs, saved versions, brand kits and recent styling assets. Other people using this browser profile may be able to open them.
- Deleting a saved design leaves the current draft and any independent copies intact. Clearing site data can erase drafts, saved designs and offline assets. Make a private backup before clearing them.
- Anyone who receives a QR image, design link or editable backup can recover the encoded content. A backup can include full logos and previous versions. Keep these files private when they contain sensitive information.
- Opening an exported SVG in a viewer that supports web fonts may contact Google Fonts.

## Links and external services

**Copy design link** places the design in the URL fragment after `#d=`. The browser excludes that fragment from the HTTP request, but the page and anyone holding the link can read it. Base64 encoding offers no secrecy. Links built with query parameters such as `?data=` send those parameters to the website and may appear in logs or browser history. Keep secrets out of query parameters.

When you open a scanned link, the destination receives a normal web request. Check the address first. An editable QR destination can change after printing. If you use a remote MCP tool to create a design, the tool receives the arguments you supply.

## Optional connected tools

Only connect to a workspace and editor you trust. See [the hosting guide](server/README.md) for setup, key rotation, backups and proxy settings.

- **Access** — One key grants full read, edit and delete access to one workspace. The browser keeps it in memory unless you choose to remember it. Remembered keys are stored in plain text in local storage. Disconnecting forgets the key in that browser. Rotate the server key if it leaks.
- **Shared designs** — Uploading a design, replacing a shared design or enabling sync on explicit saves sends the artwork, logos and active QR payloads to the server, including any encoded passwords. The server stores this content in SQLite. Restrict access to the data directory and its backups.
- **Published links and files** — Anyone with an active public QR address can open it. Treat uploaded documents as public. The server does not scan them for malware. Expiry or deletion cannot recall downloaded copies.
- **Scan analytics** — The database records aggregate active visits by UTC day, broad device type and optionally approximate country. The server uses the user agent for device detection. It does not store raw user agents or IP addresses in the visit table. Hosting providers and reverse proxies may keep separate request logs.
- **Generate with AI** — The workspace forwards your description and design instructions to its configured model provider. The editor sends no QR content or artwork with that request unless you include it in your description. Keep sensitive details out of prompts and review your provider’s retention settings.
