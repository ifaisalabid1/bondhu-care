# Bondhu Care — VPS Deployment Runbook

Target runtime: Ubuntu 24.04+ VPS · Bun >= 1.4.0 (`@sveltejs/adapter-bun`) · PostgreSQL 18.7 · Caddy 2 · Cloudflare R2

---

## 1. System Packages & Bun Installation

1. Install **PostgreSQL 18.7** (via official PGDG apt repo), **Caddy 2**, **Git**, and **Bun >= 1.4.0** globally at `/usr/local/bin/bun` (required because `ProtectHome=true` in `deploy/bondhu-care.service` restricts `/home/*` access):

```bash
curl -fsSL https://bun.com/install | sudo BUN_INSTALL=/usr/local bash
bun --version   # verify >= 1.4.0
```

2. Create a dedicated system user and app/backup directories:

```bash
sudo useradd --system --shell /usr/sbin/nologin --home-dir /srv/bondhu-care bondhu
sudo mkdir -p /srv/bondhu-care /var/backups/bondhu-care /var/log/caddy
sudo chown -R bondhu:bondhu /srv/bondhu-care /var/backups/bondhu-care
```

---

## 2. PostgreSQL 18 Setup

Create the production database role and database:

```bash
sudo -u postgres psql <<'SQL'
CREATE USER bondhu WITH PASSWORD 'REPLACE_WITH_STRONG_PASSWORD';
CREATE DATABASE bondhu_care OWNER bondhu ENCODING 'UTF8';
SQL
```

---

## 3. Cloudflare R2 & Image Transformations Setup

1. Create two R2 buckets:
   - **`bondhu-care-media`** (Public): attach a custom subdomain on your Cloudflare zone, e.g. `https://media.bondhucare.in`.
   - **`bondhu-care-reports`** (Private): keep public access **disabled** (served exclusively via 60-second presigned URLs through `/admin/inquiries/[id]/reports/[attachmentId]`).
2. Add a CORS policy to **`bondhu-care-media`** so browser direct `PUT` uploads from `/admin` work:

```json
[
  {
    "AllowedOrigins": ["https://bondhucare.in"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["Content-Type"],
    "MaxAgeSeconds": 3600
  }
]
```

3. Enable **Cloudflare Image Transformations** on `bondhucare.in` / `media.bondhucare.in` (Transform from any origin or R2 zone) and set `PUBLIC_CF_IMAGES_ENABLED="true"` in `.env` so `mediaUrl()` outputs `/cdn-cgi/image/...` responsive formats.
4. Create an R2 API token with **Object Read & Write** scoped strictly to `bondhu-care-media` and `bondhu-care-reports`.

---

## 4. Application Build, Migrations & Seed Admin

Deploy source into `/srv/bondhu-care` and configure `/srv/bondhu-care/.env`:

```env
DATABASE_URL="postgres://bondhu:REPLACE_WITH_STRONG_PASSWORD@127.0.0.1:5432/bondhu_care"
BETTER_AUTH_SECRET="REPLACE_WITH_OPENSSL_RAND_BASE64_32"
BETTER_AUTH_URL="https://bondhucare.in"

R2_ACCOUNT_ID="..."
R2_ACCESS_KEY_ID="..."
R2_SECRET_ACCESS_KEY="..."
R2_PUBLIC_BUCKET="bondhu-care-media"
R2_PRIVATE_BUCKET="bondhu-care-reports"

SMTP_HOST="smtp.yourprovider.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="..."
SMTP_PASS="..."
MAIL_FROM="Bondhu Care <no-reply@bondhucare.in>"
INQUIRY_NOTIFY_EMAIL="care@bondhucare.in"

TURNSTILE_SECRET_KEY="..."
LOG_LEVEL="info"

PUBLIC_SITE_URL="https://bondhucare.in"
PUBLIC_MEDIA_URL="https://media.bondhucare.in"
PUBLIC_CF_IMAGES_ENABLED="true"
PUBLIC_WHATSAPP_NUMBER="919876543210"
PUBLIC_TURNSTILE_SITE_KEY="..."
```

Lock `.env` permissions, install dependencies, migrate, build, and bootstrap your initial admin user:

```bash
sudo chown bondhu:bondhu /srv/bondhu-care/.env
sudo chmod 600 /srv/bondhu-care/.env

cd /srv/bondhu-care
sudo -u bondhu bun install --frozen-lockfile
sudo -u bondhu bun run db:migrate
sudo -u bondhu bun run build
sudo -u bondhu bun run db:seed:admin
```

_(Note: if deploying via CI/CD, run `bun run build` with production `PUBLIC_*` variables set, because SvelteKit inlines `$app/env/public` at build time.)_

---

## 5. Systemd, Caddy & Automated Backups

1. Install and start the systemd unit:

```bash
sudo cp /srv/bondhu-care/deploy/bondhu-care.service /etc/systemd/system/bondhu-care.service
sudo systemctl daemon-reload
sudo systemctl enable --now bondhu-care
sudo systemctl status bondhu-care
```

2. Install the Caddy configuration and reload:

```bash
sudo cp /srv/bondhu-care/deploy/Caddyfile /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

_(If Cloudflare's orange-cloud proxy sits in front of Caddy, change `XFF_DEPTH=1` to `XFF_DEPTH=2` in `/etc/systemd/system/bondhu-care.service` so `event.getClientAddress()` extracts the real visitor IP instead of Cloudflare's edge IP.)_

3. Enable daily PostgreSQL backups (`02:30 UTC`):

```bash
sudo chmod 700 /srv/bondhu-care/deploy/backup-postgres.sh
sudo crontab -u bondhu -e
# Add:
# 30 2 * * * /srv/bondhu-care/deploy/backup-postgres.sh >> /var/log/bondhu-care-backup.log 2>&1
```

---

## 6. Post-Deploy & Graceful Shutdown Verification

1. Verify live endpoints:

```bash
curl -sS https://bondhucare.in/health        # -> {"status":"ok","db":"up"}
curl -I https://bondhucare.in/                # -> 200 OK
curl -I https://bondhucare.in/about           # -> 200 OK (prerendered)
curl -sS https://bondhucare.in/sitemap.xml | head -n 20
curl -sS https://bondhucare.in/robots.txt
curl -I https://bondhucare.in/admin/login     # -> 200 OK
```

2. Standard zero-downtime update release:

```bash
cd /srv/bondhu-care
sudo -u bondhu git pull --ff-only
sudo -u bondhu bun install --frozen-lockfile
sudo -u bondhu bun run db:migrate
sudo -u bondhu bun run build
sudo systemctl restart bondhu-care
```
