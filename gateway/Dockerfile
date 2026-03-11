FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
COPY shared/package.json ./shared/
COPY gateway/package.json ./gateway/

RUN npm install --workspace=gateway --workspace=shared

COPY shared/ ./shared/
COPY gateway/ ./gateway/

RUN npm run build --workspace=shared || true
RUN npm run build --workspace=gateway

EXPOSE 4000

CMD ["node", "gateway/dist/main.js"]
