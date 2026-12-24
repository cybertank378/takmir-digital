ARG NODE_VERSION=26
FROM node:${NODE_VERSION}-alpine

RUN apk add --no-cache libc6-compat openssl wget curl git bash tailscale \
    && apk add --no-cache --virtual .build-deps python3 make g++ \
    && npm install -g pm2

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci \
    && apk del .build-deps

COPY . .

ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_R2_PUBLIC_URL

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
ENV PORT=4000
ENV HOSTNAME="0.0.0.0"

EXPOSE 4000

ENTRYPOINT ["/entrypoint.sh"]
