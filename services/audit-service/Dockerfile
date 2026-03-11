FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
COPY shared/package.json ./shared/
COPY services/audit-service/package.json ./services/audit-service/

RUN npm install --workspace=services/audit-service --workspace=shared

COPY shared/ ./shared/
COPY services/audit-service/ ./services/audit-service/

RUN npm run build --workspace=shared || true
RUN npm run build --workspace=services/audit-service

EXPOSE 4004

CMD ["node", "services/audit-service/dist/main.js"]
