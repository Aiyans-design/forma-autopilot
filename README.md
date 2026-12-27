# FORMA Autopilot

Mobile-first prospect CRM and sales workspace for FORMA.

## Working features
- Add, search, filter and manage business prospects.
- Track pipeline stages, including Interested, Won and Lost.
- Generate a browser-based website concept from a prospect record.
- Generate and copy a personalized Swedish email draft.
- Discover named businesses around a chosen Swedish city using public OpenStreetMap data (Nominatim + Overpass).
- Import published website, email and phone fields when present in map data. Never invent contact details.
- Skip duplicate business names within the same city.
- Upload separate Basic and Enterprise PDF offers. PDFs are stored in this browser using IndexedDB.

## Discovery scope and limits
The discovery module searches a 12 km radius around one selected city at a time and requests up to 120 map objects. It is not a nationwide Swedish company register, does not reliably cover large corporations, and depends on OpenStreetMap completeness. No background crawler is running. Search again for each city or region. Public map data may omit email addresses and websites.

## Run locally
Open `index.html` in a browser, or serve this folder with any static file server.

## Cloudflare Pages
Connected to `Aiyans-design/forma-autopilot`. Production branch: `main`. Static deployment with automatic production deploys on pushes to `main`.

## Not implemented yet
- Shared cloud database, authentication and role-based access.
- Automated nationwide discovery or scheduled background scans.
- Website audits for mobile, SEO, speed and conversion.
- AI-powered research and hosted, unique preview websites.
- Gmail API integration, automatic reply detection or email sending.
- Follow-up scheduling, opt-out/suppression automation and analytics.

Email drafts are not sent. Do not send marketing messages unless the recipient and channel meet applicable Swedish marketing and data-protection requirements. Keep human review and suppression checks. Do not invent email addresses or claims about a business.

## Privacy and security
Prospects and PDFs are stored in the browser on this device only. Clearing browser data can remove them. PDFs are not uploaded to a server or attached automatically. Never add API keys, passwords, OAuth secrets or private credentials to this repository.

The repository is currently public. Change it to private in GitHub settings if you do not want the source code publicly visible.


## Added in the current workspace update
- Follow-up dates and an in-app reminder list for open prospects.
- CSV export and JSON backup/restore for prospect records.
- Do-not-contact blocking at prospect level; blocked prospects cannot generate outreach drafts.
- Outreach draft generation requires a verified public email, a specific observation, and an explicit contact/legal-basis confirmation.
- These reminders are browser-local; they are not push notifications and do not run when the app is closed.
