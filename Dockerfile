FROM oven/bun:1-alpine AS dependencies

WORKDIR /app

COPY package.json bun.lock* ./

RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --no-save --frozen-lockfile

FROM oven/bun:1-alpine AS builder

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules

COPY . .

ENV NODE_ENV=production

RUN bun run build

FROM oven/bun:1-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

COPY --from=builder --chown=bun:bun /app/public ./public

RUN mkdir .next
RUN chown bun:bun .next

COPY --from=builder --chown=bun:bun /app/.next/standalone ./
COPY --from=builder --chown=bun:bun /app/.next/static ./.next/static

USER bun

EXPOSE 3000

CMD ["bun", "server.js"]

FROM oven/bun:1-alpine AS development
WORKDIR /app

ENV PATH="/app/node_modules/.bin:$PATH"


RUN mkdir -p ./.next
RUN chown bun:bun ./.next

USER bun
CMD ["bun", "dev"]

FROM oven/bun:1-alpine AS migrations
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules 
COPY package.json drizzle.config.ts ./
COPY drizzle ./drizzle

USER bun
CMD ["bun", "run", "db:migrate"]

FROM oven/bun:1-alpine AS migrations_dev

WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules 
COPY package.json drizzle.config.ts ./
COPY lib/db ./lib/db

USER bun
CMD ["sh", "-c", "bun run db:push && sleep infinity"]
