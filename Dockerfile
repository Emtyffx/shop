FROM oven/bun:canary-alpine AS base
WORKDIR /app
COPY package.json .

FROM base AS deps
RUN bun install 

FROM deps as development
CMD ["bun", "dev"]


FROM deps AS build
COPY . .
RUN bun run build

FROM build AS production
CMD ["bun", "run", "start"]



