#!/bin/sh
set -e

mkdir -p /app/logs /app/storage/uploads /var/run/tailscale /var/lib/tailscale

# Jalankan daemon Tailscale di background
tailscaled --state=/var/lib/tailscale/tailscaled.state --socket=/var/run/tailscale/tailscaled.sock &
sleep 2

# Autentikasi dan aktifkan fitur Tailscale SSH (fail-safe agar Next.js tetap berjalan)
if [ -n "$TS_AUTHKEY" ]; then
  tailscale up --authkey="$TS_AUTHKEY" --hostname="${TS_HOSTNAME:-takmir-digital}" --ssh \
    || echo "[entrypoint] Warning: tailscale up gagal, melanjutkan startup aplikasi."
else
  tailscale up --hostname="${TS_HOSTNAME:-takmir-digital}" --ssh \
    || echo "[entrypoint] Info: TS_AUTHKEY tidak diset atau tailscale belum login, melanjutkan startup aplikasi."
fi

# Jalankan Next.js melalui PM2 di foreground
exec pm2-runtime start ecosystem.config.cjs --env production
