# MP Conseil — website

Static site built with [Astro](https://astro.build), in German, French, Italian and English, deployed to GitHub Pages.

- `main` is the live site: `https://<account>.github.io/<repo>/`
- `dev` is the staging version: `https://<account>.github.io/<repo>/dev/` (not indexed by search engines, but public)

A push to either branch rebuilds and publishes both.

## Work locally

```bash
npm install
npm run dev
```

## Where things are

- `src/i18n/ui.ts` — all site text, one block per language
- `src/layouts/Base.astro` — shared page frame and language switcher
- `src/pages/[lang]/` — the pages, generated once per language
- `src/pages/index.astro` — root page, redirects to the visitor's language
- `.github/workflows/deploy.yml` — build and deploy to GitHub Pages

## First deployment

1. Create the repository on GitHub and push `main`.
2. In the repository: Settings → Pages → Source: **GitHub Actions**.
3. The site appears at `https://<account>.github.io/<repo>/`.

## Custom domain (www.mpconseil.ch)

1. Settings → Pages → Custom domain: `www.mpconseil.ch`, then tick **Enforce HTTPS** once the certificate is issued.
2. At Hostfactory, change only the web records — leave every mail record (MX, SPF, DKIM, DMARC) as it is:
   - `www` → `CNAME` → `<account>.github.io`
   - apex `mpconseil.ch` → `A` records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
3. Re-run the deploy workflow so the pages are rebuilt with the new address.

No code change is needed: the workflow reads the address from the Pages settings.
