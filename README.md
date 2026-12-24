# washBrand

Content-driven marketing website for **Eco-Power**, a local cleaning company in Uniejów, Poland (paving stones, facades, photovoltaic panels). Built with Next.js and Tailwind CSS.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Hosted on Cloudflare](https://img.shields.io/badge/Hosted_on-Cloudflare-F38020?logo=cloudflare&logoColor=white)

<!-- TODO: tu bedzie link do działającej strony -->
**Live demo:** [your-domain.com](https://your-domain.com)

<!-- TODO: tutaj screenshoty -->
<p align="center">
  <img src="docs/desktop.png" alt="Desktop view" width="70%">
  <img src="docs/mobile.png" alt="Mobile view" width="25%">
</p>

> The website itself is in Polish, the target audience being local customers.

## Overview

A small business needs a website it can actually maintain. This project is a production site for a family member's company, designed around one constraint: **the owner is not a developer and must be able to update prices, offers, products and contact details without touching application code.**

All business content lives in a single data module, completely separated from the UI. Components only render what they receive, so the site is updated by editing one file and pushing to `main`.

## Features

- **Service offer with pricing** – per-m² prices for paving and facades, per-panel prices for photovoltaic panels
- **Product catalog** – photos, description, price and availability, managed by the owner; the page and menu item appear only when there is something to show
- **Before / after gallery** – paired photos added by the owner
- **Owner panel (`/admin`)** – a phone-first, installable panel for products, gallery, service prices and incoming inquiries, with push notifications for new inquiries and an anonymous click counter; photos are resized and stripped of metadata (including GPS) in the browser before upload
- **Service subpages** – one page per service with content from `uslugi`, switched on individually once real texts exist
- **Video section** – a YouTube embed (`youtube-nocookie.com`) loaded only after a click
- **"Why us" section, FAQ and social proof** – all rendered from data
- **Call-to-action hero** with a primary "call now" action and a secondary link to the services
- **Contact and social links** – phone, e-mail, address, Facebook and Instagram, defined once and reused across the page
- **Price calculator** – sliders per service (m² or pieces) with a live estimate, plus a shortcut to the quote form or WhatsApp
- **Quote and product inquiries** – handled by a small Cloudflare Worker that validates each lead, stores it for the owner's panel and e-mails it via Cloudflare Email Routing; input is HTML-escaped and customer data stays out of the logs
- **Privacy policy and GDPR notice** – a `/polityka-prywatnosci` page and an information clause under the form, both driven by data
- **Local SEO** – title/description and Open Graph from data, JSON-LD (`LocalBusiness` with service area, services and social profiles, plus `FAQPage`), `sitemap.xml` and `robots.txt`

## Key decisions

- **Content separated from presentation.** What changes often (products, photos, prices) is edited in the panel; the remaining texts live in `data/content.js`. Components only render them.
- **Static first, small backend.** The site is a static export, so public pages stay fast and free to host. A Worker adds current prices and products to the HTML and serves the panel, with D1 for data and KV for photos. If the database is down, visitors still get the site with default content.
- **Git-based publishing.** Every push to `main` triggers an automatic deployment, so a content change goes live within about a minute.
- **App Router.** Built on the Next.js App Router with React 19.

## Tech stack

| Area       | Technology                                  |
| ---------- | ------------------------------------------- |
| Framework  | Next.js 16 (App Router)                     |
| UI         | React 19                                    |
| Styling    | Tailwind CSS 4 (via `@tailwindcss/postcss`) |
| Data       | Cloudflare D1 (SQLite) and KV (photos)      |
| E-mail     | Cloudflare Email Routing                    |
| Linting    | ESLint 9 with `eslint-config-next`          |
| Hosting    | Cloudflare Workers (static assets + Worker) |

## Getting started

### Prerequisites

- Node.js 20.9 or newer
- npm

### Installation

```bash
git clone https://github.com/cyps0nik/washBrand.git
cd washBrand
npm install
npm run dev
```

The site is now available at [http://localhost:3000](http://localhost:3000).

### E-mail

The owner panel needs one secret, `HASLO_PANELU` (the password, at least 12 characters): copy `.dev.vars.example` to `.dev.vars` locally, or add it under the Worker's **Settings → Variables and Secrets**.

The Worker sends leads through the `EMAIL` binding (`send_email` in `wrangler.jsonc`), which requires Cloudflare Email Routing on the sender's domain and `firma.email` from `data/content.js` as a verified destination address. Leads are also stored in the database; only if both fail does the form ask the visitor to call instead. Under `npm run preview` e-mails are only simulated and saved in `.wrangler/`.

### Scripts

| Command         | Description                          |
| --------------- | ------------------------------------ |
| `npm run dev`   | Start the development server (no Worker, so the form cannot send) |
| `npm run preview` | Build and run the site with the Worker locally (http://localhost:8787) |
| `npm run build` | Create the static export in `out/`   |
| `npm run deploy` | Build and deploy with Wrangler      |
| `npm run lint`  | Run ESLint                           |
| `npm run zdjecia` | Resize photos from `zdjecia-surowe/` into `public/zdjecia/` |

## Project structure

```
.
├── app/            # Routes, layout and global styles (App Router)
│   ├── polityka-prywatnosci/, produkty/, uslugi/, wspolpraca/   # Subpages
├── components/     # Presentational components
├── data/
│   └── content.js  # Single source of truth for all site content
├── worker/         # Cloudflare Worker: forms, owner panel API, photos, live data in pages
├── migrations/     # D1 database schema
└── public/         # Static assets (images, icons)
```

## Content model

`data/content.js` exports one constant per page section:

| Export        | Purpose                                                        |
| ------------- | -------------------------------------------------------------- |
| `firma`       | Company name, phone, e-mail, address, tax ID, social links, service area, site URL |
| `widocznosc`  | On/off switches for optional subpages                          |
| `analityka`   | Cloudflare Web Analytics switch and optional token             |
| `menu`        | Navigation items                                               |
| `seo`         | Page title, description and share image                        |
| `kontakt`, `stopka` | Contact section and footer texts                         |
| `hero`        | Headline, subtitle and button labels                           |
| `uslugi`      | Services: name, description, price, icon, subpage content      |
| `produktySekcja` | Texts of the products page (products themselves come from the panel) |
| `dlaczegoMy`  | "Why us" value propositions                                    |
| `galeriaSekcja` | Texts of the before/after section (photos come from the panel) |
| `faq`         | Questions and answers                                          |
| `zaufaliNam`  | Client references                                              |
| `film`        | YouTube link and texts (empty link hides the section)          |
| `opinie`      | Customer reviews (prepared, section not shown yet)             |
| `stawki`      | Initial net rates (per m² or per panel), used until changed in the panel |
| `kalkulator`  | Calculator texts and sliders (range, step, start value)        |
| `formularz`   | Quote form labels, placeholders, messages and GDPR clause      |
| `politykaPrywatnosci` | Privacy policy sections (administrator data comes from `firma`) |

Example: adding a service means appending one object to `uslugi`. Services with a rate in `stawki` get their price from the panel; others need a `cena` text.

```js
{
  id: "kostka",
  nazwa: "Mycie kostki brukowej",
  opis: "Usuwamy mech, glony i ciężkie zabrudzenia z chodników, podjazdów i placów.",
  ikona: "🧹",
}
```

Images can be external URLs or files placed in `public/` (for example `/zdjecia/podjazd-po.jpg`).

## Deployment

The project runs on the free plan of [Cloudflare Workers](https://workers.cloudflare.com): static files from `out/` are served directly; the Worker handles the routes listed in `run_worker_first` in `wrangler.jsonc`.

1. Create the storage and paste the returned IDs into `wrangler.jsonc`, then create the tables:
   ```bash
   npx wrangler d1 create eco-power --jurisdiction eu
   npx wrangler kv namespace create ZDJECIA
   npm run baza
   ```
2. In the Cloudflare dashboard, import the repository (Workers Builds). The project name must match `name` in `wrangler.jsonc` (`eco-power`).
3. Set the build command to `npm run build` and the deploy command to `npx wrangler deploy`.
4. Add the `HASLO_PANELU` secret.
5. Enable Email Routing on the domain and verify the destination address.
6. Put the live address in `firma.adresStrony`. Every push to `main` is built and published automatically.

A custom domain can be attached under the Worker's **Settings → Domains & Routes**. Deployment from the command line is also possible with `npm run deploy`.

## Author

**Cyprian Antreou** · [GitHub](https://github.com/cyps0nik) 