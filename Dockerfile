ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-alpine

# Pasang git, tailscale, build tools modul native (argon2), dan dependensi runtime
RUN apk add --no-cache libc6-compat openssl wget curl git bash tailscale python3 make g++ \
    && npm install -g pm2

WORKDIR /app

# Salin manifest dan pasang seluruh dependensi
COPY package.json package-lock.json ./
RUN npm ci

# Salin seluruh kode proyek beserta folder .git agar git pull siap digunakan
COPY . .

ARG NEXT_PUBLIC_APP_URL="https://takmirdigital.ltmnukotatangerang.com"
ARG NEXT_PUBLIC_R2_PUBLIC_URL=""

ENV DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy"
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL}
ENV NEXT_PUBLIC_R2_PUBLIC_URL=${NEXT_PUBLIC_R2_PUBLIC_URL}

RUN npx prisma generate
RUN npm run build

RUN mkdir -p /app/logs /app/storage/uploads /app/public/uploads /var/run/tailscale /var/lib/tailscale
COPY entrypoint.sh /entrypoint.sh
RUN sed -i 's/\r$//' /entrypoint.sh && chmod +x /entrypoint.sh

ENV NODE_ENV=production
ENV PORT=3006
ENV HOSTNAME="0.0.0.0"

EXPOSE 3006

ENTRYPOINT ["/entrypoint.sh"]
