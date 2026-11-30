# Solly Website Deployment Guide

## 1. Live Production Hosting (GitHub Pages)

The official Solly product website (`website/`) is deployed automatically via GitHub Actions (`.github/workflows/deploy-website.yml`) to **GitHub Pages**:

- **Live URL:** `https://navaneedan07.github.io/solly/`
- **Build command:** `node website/build.mjs`
- **Output directory:** `website/dist/`
- **Runtime dependencies:** None (pure static HTML, CSS, vanilla JS, SVG, and MP4 assets).
- **Required secrets for the website:** None. The website contains zero API keys or backend secrets.

## 2. Optional Vercel Deployment

`website/vercel.json` is included so the same static build can also be deployed on Vercel at any time:

```bash
# 1. Authenticate Vercel CLI
vercel login

# 2. Build the static site with your Vercel domain
SITE_URL=https://your-solly-domain.vercel.app node website/build.mjs

# 3. Deploy website/dist to Vercel production
vercel --prod website/dist
```

Or connect `https://github.com/navaneedan07/solly` in the Vercel Dashboard with:
- **Root Directory:** `.`
- **Build Command:** `node website/build.mjs`
- **Output Directory:** `website/dist`

## 3. Connecting a Custom Domain

### On GitHub Pages
1. Open **Repository Settings → Pages → Custom domain** in `navaneedan07/solly`.
2. Enter your domain (e.g., `solly.yourdomain.com`) and save.
3. Add a `CNAME` DNS record at your registrar pointing `solly` to `navaneedan07.github.io` (or `A` records to GitHub Pages IPs for an apex domain).
4. Enable **Enforce HTTPS** once DNS verification succeeds.
5. Update `SITE_URL` in `.github/workflows/deploy-website.yml` to your custom domain so canonical URLs and `sitemap.xml` match.

### On Vercel
1. Open **Project Settings → Domains** in Vercel.
2. Add your custom domain and configure the DNS `A` / `CNAME` record shown by Vercel.
3. Set `SITE_URL` in Vercel Environment Variables to `https://your-custom-domain`.

## 4. Running the Solly Application (Separate from the Marketing/Docs Website)

The website is static and does **not** run the Solly coaching backend. To run the interactive Solly coaching workspace locally with Docker:

```bash
git clone https://github.com/navaneedan07/solly.git
cd solly
cp .env.example .env
docker compose up --build -d
```

See [docs/docker.md](docs/docker.md) for the complete self-hosting guide.
