# QR Code Creator

A QR code generator that runs entirely in your browser: **<https://qrcode.ruck.io/>**

Built with SvelteKit and [Truss UI](https://truss.ruck.io), prerendered as a static site and hosted on GitHub Pages.

## Features

- **Seven content types**: text/URL, email, phone, SMS, Wi‑Fi, contact and location.
- **Pixel-perfect output**: size is set in whole pixels per module, so every square of the code is exactly the same width. The page shows the exact output size (for example `29×29 modules + 2 margin → 264×264px`).
- **Custom colours** for the foreground and background, plus an adjustable quiet-zone margin.
- **PNG download**, named by type (`qrcode-wifi.png`, `qrcode-contact.png`, …).
- **Private**: codes are generated locally. Nothing you type, including Wi‑Fi passwords, is sent anywhere, and codes contain your content directly rather than a tracking short link.
- **Mobile first**: a single column on phones; on wider screens the form sits beside a sticky preview.

## Encoding formats

Each type uses the format that phone cameras, Android and Google Lens recognise:

| Type | Format | Example |
| --- | --- | --- |
| Text / URL | The text as typed | `https://example.com` |
| Email | `mailto:` URI ([RFC 6068](https://www.rfc-editor.org/rfc/rfc6068)) | `mailto:a@b.co?subject=Hi&body=…` |
| Phone | `tel:` URI ([RFC 3966](https://www.rfc-editor.org/rfc/rfc3966)) | `tel:+15551234567` |
| SMS | `SMSTO:` | `SMSTO:+15551234567:message` |
| Wi‑Fi | `WIFI:` (ZXing) | `WIFI:T:WPA;S:MyNetwork;P:secret;;` |
| Contact | vCard 3.0 ([RFC 2426](https://www.rfc-editor.org/rfc/rfc2426)) | `BEGIN:VCARD` … `END:VCARD` |
| Location | `geo:` URI ([RFC 5870](https://www.rfc-editor.org/rfc/rfc5870)) | `geo:51.5,-0.12` |

Phone numbers are reduced to digits and a leading `+`. Special characters are escaped as each format requires: `\ ; , : "` in Wi‑Fi fields, and `\ , ;` and line breaks in vCard fields. For every type except text, the preview has an **Encoded content** section showing the exact string in the code.

The encoders are pure functions in [`src/lib/qr-payloads.ts`](src/lib/qr-payloads.ts).

## Development

Requires Node.js 22.17 or later.

```bash
npm install
npm run dev      # dev server at http://localhost:5173
npm run check    # svelte-check type and a11y checks
npm run build    # prerender the static site into build/
npm run preview  # serve the production build
```

### Project layout

```
src/lib/qr-payloads.ts   payload encoders for each QR type
src/routes/+layout.svelte  loads the Truss UI styles
src/routes/+page.svelte    the app
vite.config.js             SvelteKit 3 config (adapter-static)
```

This project uses SvelteKit 3, so the kit options live in `sveltekit({...})` in `vite.config.js` (there is no `svelte.config.js`). Library code is imported through the `#lib` subpath import defined in `package.json`, e.g. `import { buildPayload } from '#lib/qr-payloads.ts'`.

## Deployment

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which installs with `npm ci`, builds, and deploys `build/` to GitHub Pages. The site is served from the custom domain `qrcode.ruck.io` at the root path, so the build uses no base path.

To set it up on a fork, go to **Settings → Pages**, set **Source** to **GitHub Actions**, and configure your custom domain there if you use one. Without a custom domain the site is served under `/<repo>/`; set `paths: { base: '/<repo>' }` in the `sveltekit({...})` options in that case.
