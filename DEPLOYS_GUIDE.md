# Sirona Detergents Website — Deployment Guide

This guide explains how to run the Sirona Detergents Ltd. corporate website
(and its built-in Admin CMS) on your own machine for development, and how to
deploy it to production with a custom domain and SSL.

---

## 1. Project Overview

| Layer     | Technology                                   |
| --------- | -------------------------------------------- |
| Framework | Next.js 16 (App Router) + React 19           |
| Language  | TypeScript                                   |
| Styling   | Tailwind CSS v4 (RTL-first, Hebrew content)  |
| Database  | PostgreSQL via Drizzle ORM (node-postgres)   |
| CMS       | Built-in lightweight CMS at `/admin`         |
| Images    | Files uploaded through the CMS are stored in `public/uploads/` |

All editable site copy lives in the `site_content` table (falls back to
built-in Hebrew defaults), incoming B2B inquiries live in the `inquiries`
table, and admin accounts live in the `admins` table.

---

## 2. Prerequisites

- **Node.js 20 or newer** (recommended: the current LTS release)
- **npm** (comes with Node.js)
- **PostgreSQL 14+** — either a local installation, a Docker container, or a
  hosted database (Neon, Supabase, Railway, AWS RDS, etc.)

Quick local Postgres via Docker (optional):

```bash
docker run --name sirona-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=app_db \
  -p 5432:5432 -d postgres:16
```

---

## 3. Environment Variables

Create a file named `.env` in the project root (or configure the same
variables in your hosting provider's dashboard):

```bash
# Required — PostgreSQL connection string
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db

# Admin CMS — initial account (used once, the first time /admin is opened)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=sirona-2025

# Secret used to sign admin session cookies.
# Generate your own, e.g. with: openssl rand -hex 32
ADMIN_SECRET=replace-with-a-long-random-string
```

> **Security note:** After the first login, immediately change the password
> inside the Admin panel (**Settings / הגדרות** tab). The `ADMIN_PASSWORD`
> environment variable is only used to *seed* the very first admin account;
> afterwards the password stored (scrypt-hashed) in the database is used.

---

## 4. Running Locally (Development)

From the project root:

```bash
# 1. Install dependencies
npm install

# 2. Create the database tables (reads drizzle.config.json / DATABASE_URL)
npx drizzle-kit push

# 3. Start the development server
npm run dev
```

Then open:

- Public website: **http://localhost:3000**
- Admin CMS: **http://localhost:3000/admin**
  (log in with `ADMIN_USERNAME` / `ADMIN_PASSWORD` from your `.env`)

To verify everything works end-to-end:

1. Submit a test inquiry via **צור קשר** (Contact page).
2. Log in to `/admin` → the inquiry appears under **פניות** (Inquiries).
3. Edit any text under **עריכת תוכן** (Content) → hard-refresh the public
   page → the new text appears immediately.

### Production-mode smoke test on localhost

```bash
npm run build
npm run start
```

The site is now served exactly as it would be in production on
http://localhost:3000.

### Useful commands

| Command                | Purpose                                   |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Development server with hot reload        |
| `npm run build`        | Production build                          |
| `npm run start`        | Serve the production build                |
| `npm run typecheck`    | TypeScript check (`tsc --noEmit`)         |
| `npm run catalog:verify` | Validate the product catalog data + images (also runs before every build) |
| `npm run catalog:images` | Re-extract catalog photos from the source PDF (see §9) |
| `npx drizzle-kit push` | Apply schema changes to the database      |

---

## 5. Deploying to Production

### Option A — Vercel (recommended, zero-config)

1. **Provision a hosted PostgreSQL database.**
   Create a database at [Neon](https://neon.tech), Supabase, Railway or any
   Postgres provider and copy its connection string
   (e.g. `postgresql://user:pass@host/dbname?sslmode=require`).

2. **Push the schema to the production database** (from your machine):

   ```bash
   DATABASE_URL="postgresql://<prod-connection-string>" npx drizzle-kit push
   ```

3. **Import the repository into Vercel**
   ([vercel.com/new](https://vercel.com/new)) — no build settings need to be
   changed; Vercel detects Next.js automatically.

4. **Add the environment variables** in
   *Project → Settings → Environment Variables*:
   `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SECRET`
   (use a fresh random secret, and expose them to Production + Preview).

5. **Deploy.** Vercel builds and publishes the site to a `*.vercel.app` URL.

6. **Bind your custom domain** (e.g. `www.sirona.co.il`):
   - In Vercel: *Project → Settings → Domains → Add* and enter the domain.
   - At your DNS registrar create:
     - `A` record for the apex domain (`sirona.co.il`) → `76.76.21.21`
     - `CNAME` record for `www` → `cname.vercel-dns.com`
   - Wait for DNS propagation (usually minutes, up to 48 hours).
   - **SSL is automatic** — Vercel issues and renews a free Let's Encrypt
     certificate for the domain.

> **Uploaded images & persistence:** Vercel's filesystem is ephemeral, so
> files uploaded via the CMS (`public/uploads/`) do not survive redeploys on
> serverless platforms. For production on Vercel, either (a) re-upload images
> after each deploy and keep originals on the admin's PC, or (b) mount a
> persistent object store (e.g. S3/Vercel Blob) by adapting
> `src/app/api/admin/upload/route.ts`. If you need zero-maintenance uploads,
> prefer Option B below (a VPS with a persistent disk).

### Option B — VPS / Dedicated server (persistent uploads)

1. Install Node.js 20+, PostgreSQL, and clone the repository.
2. Create `.env` with the production values (see §3).
3. Run:

   ```bash
   npm install
   DATABASE_URL=... npx drizzle-kit push
   npm run build
   ```

4. Run the app with a process manager:

   ```bash
   npm install -g pm2
   pm2 start "npm run start" --name sirona-web
   pm2 save && pm2 startup
   ```

5. Put Nginx (or Caddy) in front as a reverse proxy on ports 80/443 and
   obtain an SSL certificate (e.g. `certbot --nginx`).
6. Point your DNS `A` record at the server's IP address.

### Option C — Netlify / other Node hosts

Any host that supports a **Node.js runtime for Next.js** will work. The
build command is `npm run build` and the start command is `npm run start`
(or the platform's Next.js adapter). Make sure the platform provides a
persistent filesystem or use an external object store for uploaded images.

---

## 6. Post-Deployment Checklist

- [ ] `/api/health` returns `{ "ok": true }` (confirms the DB connection).
- [ ] You can log in to `/admin` with the seeded credentials.
- [ ] You changed the default admin password (Settings tab).
- [ ] A test inquiry from the Contact page appears in **פניות**.
- [ ] A text edit in **עריכת תוכן** is immediately visible on the live site.
- [ ] A logo upload in **תמונות ולוגו** is reflected in the header.
- [ ] The custom domain loads over **https://** with a valid certificate.

---

## 7. Backups

Two things are worth backing up regularly:

1. **The database** (content overrides, inquiries, admin accounts):
   `pg_dump <DATABASE_URL> > backup-$(date +%F).sql`
2. **The `public/uploads/` folder** (admin-uploaded images and logo).

Factory defaults for all text and images are baked into the codebase, so a
fresh installation always renders a complete website even with an empty
database.

---

## 8. Automatic Deployment (Git push-to-deploy)

Production is connected to the GitHub repository (`WRusher24/Sirona`). Once the
repository is imported into Vercel (§5, Option A, steps 3–4) **every push to the
`main` branch is built and published automatically** — there is nothing to
upload by hand. Pushes to any other branch (or pull requests) get their own
Preview URL and never touch production.

One-time setup checklist (already done if the site is live):

1. Vercel → *Add New → Project → Import* the `WRusher24/Sirona` repository.
2. *Settings → Git*: **Production Branch = `main`**.
3. *Settings → Environment Variables*: `DATABASE_URL`, `ADMIN_USERNAME`,
   `ADMIN_PASSWORD`, `ADMIN_SECRET` (Production + Preview).
4. Leave the build settings on their defaults (framework: Next.js, build
   command `npm run build`). The build automatically runs
   `scripts/verify-catalog.mjs` first, so a missing product image or a
   malformed catalog entry **fails the build before anything is published** and
   the previous live version stays online.

Cloudflare Pages / Netlify work the same way (connect the repo, production
branch `main`, build command `npm run build`), but they need a Node.js runtime
for Next.js server rendering and the same four environment variables.

A GitHub Actions workflow (`.github/workflows/ci.yml`) additionally runs
`typecheck`, `catalog:verify` and `build` on every push to `main` and on every
pull request, so problems are visible on GitHub even before the host builds.

### Publishing a change

```bash
git checkout main
git pull origin main
# ...edit files...
npm run typecheck && npm run build     # local safety net (see §9 for env vars)
git add -A
git commit -m "Describe the change"
git push origin main                   # Vercel builds and publishes automatically
```

Follow the deployment in *Vercel → Deployments*. When it shows **Ready**, the
change is live. To roll back, open a previous deployment and choose
*Promote to Production* (or `git revert <sha>` and push).

> The feature work for the catalog was prepared on the branch
> `claude/nifty-mccarthy-oqjslm`. To publish it, merge that branch into `main`
> (a pull request on GitHub, or `git checkout main && git merge claude/nifty-mccarthy-oqjslm && git push origin main`).

---

## 9. Product Catalog (קטלוג מוצרים)

The public catalog is split per brand: **`/catalog/glanz`**, **`/catalog/heidy`**
and **`/catalog/vix`** (nav item *קטלוג מוצרים* opens a dropdown with the three
brands). `/catalog` is a small hub that links to them; old
`/catalog?product=<slug>` links redirect to the right brand page. A brand page
lists only that brand's products (category filter + search) and its texts live in
`BRANDS` in `src/lib/catalog.ts`. It is a
B2B showcase only — there is no cart or checkout. Each product opens a detail
dialog whose main button, *צור קשר לגבי מוצר זה*, goes to
`/contact?product=<slug>` where the inquiry subject and message are pre-filled
with the product name, size and barcode. Inquiries are stored like any other
(visible under **פניות** in `/admin`).

| What                       | Where                                                       |
| -------------------------- | ----------------------------------------------------------- |
| Product data (single source of truth) | `src/data/catalog-products.json`                 |
| Types, brands, categories, helpers | `src/lib/catalog.ts`                                 |
| UI                         | `src/components/catalog/*`, `src/app/catalog/page.tsx`      |
| Product photos             | `public/catalog/<slug>.webp` (transparent, max 900 px)      |
| Original PDF (download button) | `public/catalog/sirona-glanz-product-catalog.pdf`       |
| Build-time validation      | `scripts/verify-catalog.mjs` (runs as `prebuild`)           |
| Image extraction tool      | `scripts/extract-catalog-images.py`                         |

Data, photos and the PDF are static files committed to Git, so no database
migration or extra environment variable is needed for the catalog.

### Local testing

```bash
npm install
npm run catalog:verify          # data + image integrity
npm run typecheck
# The build only needs the variable to exist; no database connection is made:
DATABASE_URL=postgresql://u:p@127.0.0.1:5432/app_db npm run build
DATABASE_URL=postgresql://u:p@127.0.0.1:5432/app_db npm run start
```

Open http://localhost:3000/catalog and check: the three brand pages, the
category filter and search, opening a product (URL becomes `/catalog/<brand>?product=<slug>`, `Esc`
closes it), and that *צור קשר לגבי מוצר זה* lands on `/contact` with the
product pre-filled. (Without a database the site falls back to its built-in
texts; submitting the form needs a real `DATABASE_URL`.)

### Adding, editing or removing a product

1. Edit `src/data/catalog-products.json` (copy an existing entry; `slug` is a
   unique lowercase-ASCII id, `brand` ∈ `glanz|heidy|vix`, `category` ∈
   `laundry|home|sanitary|hand-care|industrial`, optional `hazard` ∈
   `bleach|acid|alcohol|industrial` adds a safety note).
2. Put the photo at `public/catalog/<slug>.webp` (transparent WebP, ~900 px
   tall) — or, for photos coming from a new PDF page, set `sourcePage` and run
   the extraction tool below.
3. Run `npm run catalog:verify`, then commit and push (§8).

New brands or categories are added in `src/lib/catalog.ts` (`BRANDS`,
`CATEGORIES`) and in the allowed lists in `scripts/verify-catalog.mjs`.

### Re-generating photos from a new PDF

Needs Python 3 with Pillow and `poppler-utils` (`pdfimages`):

```bash
pip install pillow
npm run catalog:images -- path/to/new-catalog.pdf
```

Each product's `sourcePage` tells the tool which PDF page to read; it extracts
the embedded photo with its transparency mask, trims it and writes
`public/catalog/<slug>.webp`. To change the downloadable PDF, replace
`public/catalog/sirona-glanz-product-catalog.pdf` (keep the file name).

### Data notes (from the source PDF)

- Dish liquid "אולטרא 24%" is printed in the PDF as "750 ליטר"; it is shown as
  **750 מ״ל** (the printed volume is clearly a typo).
- Barcode `7290014400023` appears twice in the PDF (toilet cleaner and bath
  master); it is kept only on the toilet cleaner. Entries printed with
  `00000000000` and the Vixifoam page (no barcode) show no barcode.
- Descriptions are short factual summaries of the name, size and packaging in
  the PDF; the PDF itself contains no usage text, so the safety notes are
  general guidance plus a pointer to the product label.

