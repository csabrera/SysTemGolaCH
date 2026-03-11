FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
COPY shared/package.json ./shared/
COPY services/system-service/package.json ./services/system-service/

RUN npm install --workspace=services/system-service --workspace=shared

COPY shared/ ./shared/
COPY services/system-service/ ./services/system-service/

RUN npm run build --workspace=shared || true
RUN npm run build --workspace=services/system-service

EXPOSE 4003

CMD ["node", "services/system-service/dist/main.js"]
