FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
COPY shared/package.json ./shared/
COPY services/auth-service/package.json ./services/auth-service/

RUN npm install --workspace=services/auth-service --workspace=shared

COPY shared/ ./shared/
COPY services/auth-service/ ./services/auth-service/

RUN npm run build --workspace=shared || true
RUN npm run build --workspace=services/auth-service

EXPOSE 4001

CMD ["node", "services/auth-service/dist/main.js"]
