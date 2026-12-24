#!/bin/sh
set -e

mkdir -p /app/logs /app/storage/uploads /app/public/uploads /var/run/tailscale /var/lib/tailscale

# Generate /app/.env otomatis dari environment Docker Compose
node -e '
const fs = require("node:fs");
const allowList = [
  "NODE_ENV",
  "PORT",
  "HOSTNAME",
  "DATABASE_URL",
  "DIRECT_URL",
  "NEXT_PUBLIC_",
  "AUTH_",
  "SESSION_",
  "AUDIT_",
  "SMTP_",
  "STORAGE_",
  "R2_",
  "CLOUDFLARE_",
  "WA_",
  "WAHA_",
  "WHATSAPP_",
  "CRON_",
  "TS_",
  "SEED_",
];
const denyList = ["TS_AUTHKEY"];

const lines = Object.keys(process.env)
  .filter((key) =>
    !denyList.includes(key) &&
    allowList.some((rule) => (rule.endsWith("_") ? key.startsWith(rule) : key === rule)),
  )
  .sort()
  .map((key) => `${key}=${JSON.stringify(process.env[key] ?? "")}`);
fs.writeFileSync("/app/.env", `${lines.join("\n")}\n`, { mode: 0o600 });
'

# Jalankan daemon Tailscale di background
tailscaled --state=/var/lib/tailscale/tailscaled.state --socket=/var/run/tailscale/tailscaled.sock &

# Tunggu socket tailscaled siap (maks 10 detik)
i=0
while [ ! -S /var/run/tailscale/tailscaled.sock ] && [ "$i" -lt 10 ]; do
  sleep 1
  i=$((i + 1))
done

# Autentikasi dan aktifkan fitur Tailscale SSH (fail-safe agar Next.js tetap berjalan)
if [ -S /var/run/tailscale/tailscaled.sock ]; then
  if [ -n "$TS_AUTHKEY" ]; then
    tailscale --socket=/var/run/tailscale/tailscaled.sock up \
      --authkey="$TS_AUTHKEY" \
      --hostname="${TS_HOSTNAME:-takmir-digital}" \
      --ssh \
      || echo "[entrypoint] Warning: tailscale up gagal, melanjutkan startup aplikasi."
  else
    tailscale --socket=/var/run/tailscale/tailscaled.sock up \
      --hostname="${TS_HOSTNAME:-takmir-digital}" \
      --ssh \
      || echo "[entrypoint] Info: TS_AUTHKEY tidak diset atau tailscale belum login, melanjutkan startup aplikasi."
  fi
else
  echo "[entrypoint] Warning: socket tailscaled tidak siap, melanjutkan startup aplikasi."
fi

# Jalankan Next.js melalui PM2 di foreground
exec pm2-runtime start ecosystem.config.cjs --env production
