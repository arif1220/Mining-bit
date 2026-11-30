# Bitcoin Mining Pool — USA Crypto Exchange, Staking & Admin Panel

Production-ready React + TypeScript + Vite + PWA application with Binance dark-gold theme, live crypto tickers, Spot & Timed trading, Staking pools, Wallets with 20% Deposit Cashback, KYC verification, Customer Support (Telegram & Tickets), Installable Mobile/PC PWA, and full Admin Panel.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

This builds the complete static site inside `dist/` (including `manifest.webmanifest`, `sw.js`, PWA icons, and `.htaccess` for clean Hostinger SPA routing).

---

## Step 1: Push to GitHub

Run these commands inside your project folder:

```bash
git init
git add .
git commit -m "Deploy Bitcoin Mining Pool with Admin Panel & PWA"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

---

## Step 2: Deploy Live on Hostinger

### Option A — Automatic Deploy via GitHub Actions (Recommended for Shared/Cloud Hosting)
1. In Hostinger **hPanel → Files → FTP Accounts**, copy your:
   - **FTP Host / IP**
   - **FTP Username**
   - **FTP Password**
2. In your GitHub Repository → **Settings → Secrets and variables → Actions → New repository secret**, add:
   - `FTP_SERVER` = your Hostinger FTP host
   - `FTP_USERNAME` = your Hostinger FTP username
   - `FTP_PASSWORD` = your Hostinger FTP password
   - *(Optional)* `FTP_SERVER_DIR` = `./public_html/` (or `./domains/yourdomain.com/public_html/` if using an addon domain)
3. Every push to `main` automatically runs `npm run build` and uploads `dist/` (including `.htaccess` and PWA files) directly to Hostinger!

### Option B — Hostinger Node.js / GitHub Web App Integration
1. In Hostinger **hPanel → Websites → Add Website → Node.js Web App**, connect your GitHub repository (`main` branch) or upload the project archive.
2. Set build & runtime settings:
   - **Node.js Version**: `20` or `22` (recommended; Node 18 fallback via Bun is also included)
   - **Build Command**: `npm run build` (or `bun run build`)
   - **Entry File**: `server.js` (serves `dist/` via Express with PWA & SPA routing)
3. Deploy — Hostinger will build `dist/` and start `server.js` with SSL enabled.

### Option C — Manual Upload (`dist/`)
1. Run `npm run build`.
2. Open Hostinger **hPanel → File Manager → `public_html/`** (make sure "Show Hidden Files" is enabled so `.htaccess` is included).
3. Upload all contents inside `dist/` into `public_html/`.

---

## Default Credentials

- **Admin Panel**: Open **Account** tab → **ADMIN PANEL** (or visit `/admin`)
  - Username: `admin`
  - Password: `admin123` (editable inside **Admin Panel → Settings & Deploy**)
- **Demo User**:
  - Email: `mehararif630@gmail.com`
  - Password: `password123`
