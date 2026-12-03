# The Edit Suite | PB Next-Gen Technology

Source export of the PB Next-Gen Technology portfolio. It includes the animated gallery, Creative Universe, project previews, owner Studio, and quote enquiry form. No account configuration, owner hash, uploaded project media, or live database records are included.

## Run locally

Use Node.js 24 or newer.

```sh
npm test
npm run dev
```

Open http://localhost:4173. The preview uses SQLite in memory and discards data when it restarts. `npm run build` creates the Worker bundle at `dist/server/index.js`.

## Hosting

This code is not yet a standalone production deployment. The hosted application uses ChatGPT Sites sign-in with identity headers injected by the platform, D1 binding `DB`, and R2 binding `BUCKET`. The SQL migrations live in `drizzle/`. Portfolio Studio accepts MP4, WebM and MOV up to 40 MB, converting MOV on the owner’s device; the server stores media outside the code repository.

The export deliberately leaves owner access disabled by default. Do not set `OWNER_SHA256` on independent hosting with browser-supplied headers. Replace the Sites identity adapter with a server-verified authentication mechanism before enabling Studio outside ChatGPT Sites. Never commit production identifiers, credentials, user records or uploaded media. Independently hosting this app also requires database and object storage provisioning and a data migration if the live site has content.

See [video storage and hosting](HOSTING.md) for display locations and independent hosting notes.
