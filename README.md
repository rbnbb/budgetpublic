# Budget public de la France

A static page showing what the French public administrations spend and raise over the last ten years: State, social security and local authorities together.

## Layout

- `site/`: everything that is published, and nothing else
  - `index.html`, `css/style.css`, `js/app.js`: the page (no build step, no dependencies)
  - `data/budget.js`, `data/budget.json`: the numbers, generated (do not edit by hand)
  - `fonts/`: Fira Sans (SIL Open Font License)
  - `favicon.svg`, `apple-touch-icon.png`, `og.png` (link preview), `_headers` (Cloudflare caching and security headers)
- `scripts/`: data download and preparation, preview image
- `data/raw/`: Eurostat downloads (JSON-stat), kept so builds are reproducible
- `DESIGN.md`: the design framework and the rules every change should follow

## View it locally

```sh
python3 -m http.server 8000 -d site
# then http://localhost:8000
```

## Yearly update (March)

Spending by function (COFOG) for year N reaches Eurostat about 11 months after the end of the year and is published around late February or March of N+2. The page shows a year only when every series has it, so the yearly refresh is in March: in March 2027, 2025 comes in and 2015 drops out (the window is ten years, `WINDOW` in `scripts/build_data.py`).

```sh
python3 -I scripts/fetch_eurostat.py      # downloads data/raw/*.json
python3 -I scripts/build_data.py          # writes site/data/, checks that every total adds up; prints the years shown
node scripts/og_image.mjs site/og.png     # refreshes the link preview (needs Google Chrome)
```

If `build_data.py` still prints the previous last year, Eurostat has not published it yet: try again a few weeks later. Look at the page locally, then deploy.

Eurostat revises past years too (e.g. a new GDP base), so the figures for earlier years can change slightly at each update.

## Domain (budgetpublic.fr, registered at OVH, DNS at Cloudflare)

1. Cloudflare dashboard → Add a domain → `budgetpublic.fr` → Free plan. Cloudflare imports the existing records: delete OVH's parking records for `budgetpublic.fr` and `www` (A, AAAA, CNAME), otherwise they clash with the site.
2. OVH → Domaines → budgetpublic.fr: if DNSSEC is on, turn it off first. Then Serveurs DNS → Modifier → enter the two `*.ns.cloudflare.com` names Cloudflare gave you.
3. Wait for Cloudflare's "zone active" email (minutes to a few hours for .fr). Then re-enable DNSSEC in Cloudflare (DNS → Settings) and paste the DS record it shows into OVH → DNSSEC.
4. Turn on auto-renewal at OVH.

## Deploy (Cloudflare Pages)

The project is named `budgetpublic`. Choose the deploy mode when creating it: a Direct Upload project cannot be switched to Git later.

**From GitHub (recommended once the repo is on GitHub):** Workers & Pages → Create → Pages → Connect to Git → pick the repo; framework preset None, build command empty, output directory `site`. Every push to `main` deploys; other branches get preview URLs.

**Direct upload from this machine:**

```sh
npx wrangler login                                                   # opens the browser, once
npx wrangler pages project create budgetpublic --production-branch main
npx wrangler pages deploy site --project-name budgetpublic --branch main
```

Then Pages project → Custom domains → add `budgetpublic.fr`, and add `www.budgetpublic.fr` too (or a Redirect Rule from `www` to the bare domain).

Optional: Cloudflare Web Analytics (no cookies, so no consent banner) can be turned on in the Pages project settings; `site/_headers` already allows its script.
