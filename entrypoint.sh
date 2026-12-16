#!/bin/sh
set -e

mkdir -p /var/run/tailscale /var/lib/tailscale

# Jalankan daemon Tailscale di background
tailscaled --state=/var/lib/tailscale/tailscaled.state --socket=/var/run/tailscale/tailscaled.sock &
sleep 2

# Autentikasi dan aktifkan fitur Tailscale SSH
if [ -n "$TS_AUTHKEY" ]; then
  tailscale up --authkey="$TS_AUTHKEY" --hostname="${TS_HOSTNAME:-takmir-digital}" --ssh
else
  tailscale up --hostname="${TS_HOSTNAME:-takmir-digital}" --ssh || true
fi

# Jalankan Next.js melalui PM2 di foreground
exec pm2-runtime start ecosystem.config.cjs
