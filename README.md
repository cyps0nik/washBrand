# washBrand

Website, small product catalog and owner panel for **Eco-Power**, a local cleaning company in Uniejów, Poland (paving stones, facades, photovoltaic panels). Built with Next.js and Tailwind CSS, running on Cloudflare Workers.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)

<p align="center">
  <img src="docs/desktop.png" alt="Home page on a desktop screen" width="70%">
  <img src="docs/mobile.png" alt="Home page on a phone" width="21%">
</p>

<!-- TODO: po starcie dodać link do działającej strony -->
> **Status:** a trial version runs on Cloudflare, not launched yet. The launch waits for the domain and the owner's photos.
>
> The website itself is in Polish, the target audience being local customers.

## Overview

A small business needs a website it can actually maintain. This project is built for a family member's company around one constraint: **the owner is not a developer and must be able to update products, photos and prices from a phone, without touching code.**

What changes often is edited in a password-protected panel and shows up on the site right away. The remaining texts live in a single data file, separated from the UI. The goal of every page is the same: a phone call or a quote request.

## Features

### For customers

- **Service list with prices** – per m² for paving and facades, per panel for photovoltaics
- **Price calculator** – a slider and a number field per service with a live gross estimate, passed on to the quote form or a WhatsApp message
- **Quote form** – only the phone number is required
- **Product catalog (`/produkty`)** – a photo grid with prices and a "call" button; each product opens in a dialog with its own shareable link and an inquiry form. There is no cart by design: orders are arranged by phone
- **Categories defined by the owner** – nothing is hardcoded; the shop shows a filter only for categories that contain products, and each one has its own link
- **Latest products on the home page** – the four newest available products, swipeable on phones
- **Before / after gallery, FAQ and "why us" section**
- **Sticky call-to-action bar** on phones and tablets

The catalog, gallery, reviews and video stay hidden until there is real content to show.

### For the owner (`/admin`)

- **Phone-first panel**, installable on the home screen: products and their categories, gallery, service prices, inquiries and statistics
- **Push notifications** about new inquiries (Web Push without a payload, so no customer data passes through the push service)
- **Photo handling in the browser** – photos are resized, given a thumbnail and stripped of metadata (including GPS) before upload
- **Anonymous click counter** – daily totals only, with no cookies or IP addresses stored

### Under the hood

- **Local SEO** – metadata and Open Graph from data, JSON-LD (`LocalBusiness`, `FAQPage`, product list), `sitemap.xml` and `robots.txt`
- **Accessibility** – keyboard support, visible focus and reduced motion; the main pages are checked with axe
- **Privacy** – a privacy policy page and a GDPR notice under the form; inquiries are deleted from the database after 60 days, and the video loads from YouTube only after a click
- **Security** – Content Security Policy and HSTS, signed `HttpOnly` session cookie, rate limits on login and forms, CSRF protection in the panel, spam traps in the forms, no customer data in the logs

## Key decisions

- **Static first, small backend.** The site is a static export. A Worker puts current prices and products into the HTML and serves the panel, with D1 for data and KV for photos.
- **It degrades gracefully.** If the database is down, visitors still get the site with default prices. An inquiry is both stored and e-mailed; only if both fail does the form ask the visitor to call.
- **Ready for a large catalog.** Only `/produkty` receives the full product list. Other pages get four products without descriptions and the total count.
- **Missing pages are real 404s.** Subpages that are switched off are not built at all, and `/produkty` returns 404 until the first product is added, so search engines do not find empty pages.
- **Free to host.** Everything fits in the Cloudflare Workers free plan; the only planned cost is the domain.

## Tech stack

| Area       | Technology                                  |
| ---------- | ------------------------------------------- |
| Framework  | Next.js 16 (App Router, static export)      |
| UI         | React 19, JavaScript (JSX)                  |
| Styling    | Tailwind CSS 4 (via `@tailwindcss/postcss`) |
| Backend    | Cloudflare Workers                          |
| Data       | Cloudflare D1 (SQLite) and KV (photos)      |
| E-mail     | Cloudflare Email Routing                    |
| Linting    | ESLint 9 with `eslint-config-next`          |

## Getting started

You need Node.js 22.19 or newer and npm.

```bash
git clone https://github.com/cyps0nik/washBrand.git
cd washBrand
npm install
npm run dev
```

The site is now available at [http://localhost:3000](http://localhost:3000). This mode runs without the Worker, so the forms, the panel and the products do not work in it.

To run everything locally, including the panel and the database:

1. Copy `.dev.vars.example` to `.dev.vars` and set `HASLO_PANELU`, the panel password (at least 12 characters).
2. Run `npm run preview` and open [http://localhost:8787](http://localhost:8787). The panel is at `/admin`.

The local database starts empty, so `/produkty` returns 404 until you add a product in the panel. E-mails are only simulated and saved in `.wrangler/`.

### Scripts

| Command           | Description                                                 |
| ----------------- | ----------------------------------------------------------- |
| `npm run dev`     | Development server, without the Worker                      |
| `npm run preview` | Build and run the site with the Worker and a local database |
| `npm run build`   | Create the static export in `out/`                          |
| `npm run lint`    | Run ESLint                                                  |
| `npm run baza`    | Create or update the tables in the Cloudflare database      |
| `npm run deploy`  | Build and deploy with Wrangler                              |
| `npm run zdjecia` | Resize photos from `zdjecia-surowe/` into `public/zdjecia/` |

## Project structure

```
.
├── app/
│   ├── (strona)/   # Public pages: home, products, privacy policy, optional subpages
│   └── admin/      # Owner panel
├── components/     # UI components (panel screens in components/admin/)
├── data/
│   └── content.js  # Site texts and starting prices
├── lib/            # Shared helpers: prices, live data hooks, photo resizing
├── worker/         # Cloudflare Worker: forms, panel API, photos, notifications, live data in pages
├── migrations/     # D1 database schema
├── scripts/        # Photo preparation
├── docs/           # Launch checklist (in Polish) and screenshots
└── public/         # Static assets, security headers, service worker of the panel
```

## Content model

Products, categories, gallery photos and service prices are edited in the panel. Everything else is in `data/content.js`, one constant per page section:

| Export                | Purpose                                                        |
| --------------------- | -------------------------------------------------------------- |
| `firma`               | Company name, phone, e-mail, address, tax ID, social links, service area, site URL |
| `widocznosc`          | On/off switches for optional subpages                          |
| `analityka`           | Cloudflare Web Analytics switch and optional token             |
| `menu`, `kontakt`, `stopka`, `pasekMobilny` | Navigation, contact section, footer and the mobile bar |
| `seo`                 | Page title, description and share image                        |
| `hero`                | Headline, subtitle, button labels and key points               |
| `uslugi`              | Services: name, description and content of the optional subpage |
| `produktySekcja`      | Texts of the catalog and of the product strip on the home page |
| `galeriaSekcja`       | Texts of the before/after section                              |
| `dlaczegoMy`, `faq`   | "Why us" points, questions and answers                         |
| `opinie`              | Customer reviews (the section is hidden while the list is empty) |
| `film`                | YouTube link and texts (an empty link hides the section)       |
| `stawki`              | Starting net rates, used until they are changed in the panel   |
| `kalkulator`          | Calculator texts, sliders and VAT rate                         |
| `formularz`           | Form labels, messages and the GDPR notice                      |
| `politykaPrywatnosci` | Privacy policy sections (administrator data comes from `firma`) |

The remaining exports hold section headings, button labels and texts of pages that are switched off. The client references in `zaufaliNam` are placeholder data and are not published.

Images used in this file have to be placed in `public/`, for example `/zdjecia/film.jpg`. The Content Security Policy blocks images from other domains.

## Deployment

Static files from `out/` are served directly, and the Worker handles the routes listed in `run_worker_first` in `wrangler.jsonc`.

1. Create the storage and paste the returned IDs into `wrangler.jsonc`, then create the tables:
   ```bash
   npx wrangler d1 create eco-power --jurisdiction eu
   npx wrangler kv namespace create ZDJECIA
   npm run baza
   ```
2. In the Cloudflare dashboard, import the repository (Workers Builds). The project name must match `name` in `wrangler.jsonc` (`eco-power`).
3. Set the build command to `npm run build` and the deploy command to `npx wrangler deploy`. From then on, every push to `main` is built and published automatically.
4. Add the `HASLO_PANELU` secret under **Settings → Variables and Secrets**.
5. Attach the domain under **Settings → Domains & Routes** and put its address in `firma.adresStrony`.
6. Enable Email Routing on the domain and verify `firma.email` as a destination address. The sender address is set in `worker/mail.js`.

The full launch checklist, including the recommended security settings, is in [`docs/START.md`](docs/START.md) (in Polish).

## Author

**Cyprian Antreou** · [GitHub](https://github.com/cyps0nik)
