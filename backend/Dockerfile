# ---------------------------------------------------------------- 1. build
# Compila TypeScript e genera il client Prisma.
# Questa fase viene usata anche dal servizio "migrate" (ha la CLI di Prisma).
FROM node:24-slim AS build
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# ---------------------------------------------------------------- 2. runtime
FROM node:24-slim
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production

# Solo le dipendenze di produzione
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Client Prisma generato e codice compilato, presi dalla fase di build
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /app/dist ./dist

# Mai come root dentro il container
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]